/* Divine — service worker
   Caches the shell and the catalogue so the shop opens fast on a weak connection
   and still shows the pieces offline. Bump CACHE when the site changes. */
var CACHE = "divine-v6";
var SHELL = ["./", "./index.html", "./scope.html", "./config.js", "./products.json", "./branddata.json",
             "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(SHELL.map(function(u){ return c.add(u).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url = new URL(req.url);
  if(url.origin !== location.origin) return;

  if(req.mode === "navigate"){
    e.respondWith(
      fetch(req).then(function(r){
        var copy = r.clone();
        caches.open(CACHE).then(function(c){ c.put("./index.html", copy); });
        return r;
      }).catch(function(){ return caches.match("./index.html"); })
    );
    return;
  }

  // Catalogue data and config change when the boutique edits them: always try the network
  // first, so a new pixel ID or rate reaches a returning visitor without a cache bump,
  // and fall back to the cached copy only when the connection fails.
  if(/\/(products|branddata)\.json$|config\.js$|owner\.html$|stats\.html$/.test(url.pathname)){
    e.respondWith(
      fetch(req).then(function(r){
        if(r && r.ok){ var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
        return r;
      }).catch(function(){ return caches.match(req); })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function(hit){
      if(hit) return hit;
      return fetch(req).then(function(r){
        if(r && r.ok && r.type === "basic"){
          var copy = r.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); });
        }
        return r;
      }).catch(function(){ return hit; });
    })
  );
});
