#!/usr/bin/env node
/**
 * Design gate for the sample sites.
 *
 * Runs Impeccable's detector (https://impeccable.style) over each sample and
 * stops a sample from going to a prospect while it still has a readability or
 * accessibility problem.
 *
 * The detector is run against the rendered page, not the raw files: a source
 * scan cannot see what is actually behind the text (photos, gradients), so it
 * reports false contrast failures.
 *
 * Two buckets:
 *   BLOCKING  measurable problems: contrast, text too small, Arabic letter
 *             joins broken by letter-spacing, skipped heading levels, flat
 *             type hierarchy.
 *   REVIEW    style calls (kickers, eyebrow chips, cream palette, marquees,
 *             icon tiles). These never fail the gate. The ones settled as
 *             deliberate live as ignores in .impeccable/config.json; the rest
 *             are printed for a person to decide.
 *
 * Usage:
 *   node scripts/design-check.mjs                # serve this folder, scan every sample
 *   node scripts/design-check.mjs hush divine    # named folders only
 *   node scripts/design-check.mjs --url          # scan the deployed Pages pages
 *   node scripts/design-check.mjs --source       # file scan only (fast, less accurate)
 */

import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const SAMPLES = ['hush', 'recovery-house', 'divine', 'wujoh', 'xfit', 'dokkan-samak', 'portfolio'];
const SITE = 'https://mariamdady07-pixel.github.io/site-samples';
const IMPECCABLE = 'impeccable@4.13.22';

const BLOCKING = new Set([
  'low-contrast',
  'undersized-ui-text',
  'tiny-text',
  'wide-tracking',
  'skipped-heading',
  'flat-type-hierarchy',
]);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const args = process.argv.slice(2);
const useUrl = args.includes('--url');
const useSource = args.includes('--source');
const named = args.filter((a) => !a.startsWith('--'));
const targets = named.length ? named : SAMPLES;

function serve() {
  const server = createServer(async (req, res) => {
    try {
      const url = decodeURIComponent(req.url.split('?')[0]);
      let path = normalize(join(process.cwd(), url));
      if (!path.startsWith(process.cwd())) {
        res.writeHead(403).end();
        return;
      }
      try {
        if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
      } catch {
        path = join(path, 'index.html');
      }
      const body = await readFile(path);
      res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end('not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '0.0.0.0', () => resolve({ server, port: server.address().port }));
  });
}

function scan(target) {
  // Async on purpose: the local static server lives in this process, so a
  // synchronous child would block the event loop and the scan would time out.
  return new Promise((resolve, reject) => {
    execFile(
      'npx',
      ['--yes', IMPECCABLE, 'detect', '--json', target],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err && err.code !== 2) {
          reject(new Error(`scan failed for ${target}: ${(stderr || err.message).trim()}`));
          return;
        }
        try {
          resolve(JSON.parse(stdout || '[]'));
        } catch (parseErr) {
          reject(new Error(`could not read scan output for ${target}: ${parseErr.message}`));
        }
      }
    );
  });
}

let blocked = 0;
const review = [];
let local = null;

if (!useUrl && !useSource) local = await serve();

try {
  for (const sample of targets) {
    const target = useUrl ? `${SITE}/${sample}/` : useSource ? sample : `http://127.0.0.1:${local.port}/${sample}/`;
    const findings = await scan(target);
    const blocking = findings.filter((f) => f.severity !== 'advisory' && BLOCKING.has(f.antipattern));
    const notes = findings.filter((f) => f.severity !== 'advisory' && !BLOCKING.has(f.antipattern));
    const advisories = findings.filter((f) => f.severity === 'advisory');

    console.log(`\n${sample}${useUrl ? ' (live)' : ''}: ${blocking.length} blocking, ${notes.length} review, ${advisories.length} advisory`);
    for (const f of blocking) {
      const where = f.file ? `${f.file.replace(process.cwd() + '/', '')}:${f.line}` : 'rendered';
      console.log(`  BLOCK ${f.antipattern} (${where}) - ${f.snippet}`);
    }
    if (blocking.length) blocked += 1;
    for (const f of notes) review.push(`${sample}: ${f.antipattern} - ${f.snippet}`);
  }
} finally {
  if (local) local.server.close();
}

if (review.length) {
  console.log('\nReview (style calls, not blocking):');
  for (const r of review) console.log(`  - ${r}`);
}

console.log(blocked ? `\nFAIL: ${blocked} sample(s) still have blocking findings.` : '\nPASS: no blocking findings.');
process.exit(blocked ? 1 : 0);
