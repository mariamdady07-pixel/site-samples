# rewaq-kit

مكتبة مكوّنات واجهات صغيرة، عامة لأي بيزنس: كافيه، جيم، مطعم، عيادة، متجر.
مفيش أي لون أو فونت أو اسم براند جوّه المكوّنات — كل حاجة من `tokens.css` أو بتتبعت من برّه.

## المحتويات

| الملف | بيعمل إيه |
| --- | --- |
| `tokens.css` | **المصدر الوحيد للقيم**: كل الألوان والخطوط والمسافات والحواف والظلال والحركة. |
| `DESIGN-RULES.md` | القواعد: الألوان بالوظيفة، الخطوط، المسافات، الحواف، الظلال، التباين المقاس، وقراءة الليبلز على ٣٩٠px. نفس قيم `tokens.css`. |
| `design-intel/` | مرجع UX/بيزنس من برّه (١٤١ قاعدة UX + ١٩٤ نوع بيزنس + موشن وشارتس). **مرجع مش مصدر حكم** — قواعدنا في `DESIGN-RULES.md` هي اللي تكسب عند أي تعارض. |
| `product-hero.js` | منتج في مشهد Three.js: ميل مع الماوس، parallax مع السكرول، ظل بيتفاعل مع الميل، وهالة تحت المنتج. |
| `components/receipt.js` + `.css` | ورقة مطبوعة تطلع من شقّ، بـ٣ أشكال: `receipt` / `ticket` / `tag`. |
| `components/paper-panel.js` + `.css` | لوحة كريمي بتطلع من حامل غامق (منيو، قائمة أسعار، تفاصيل). |
| `components/buttons.css` | زرار بيتداس فعلًا (`:active` بينزل ٢px) + حالات hover/focus/disabled. |
| `vendor/` | نسخ محلية من three.js و lenis — مفيش CDN. |

## المتطلبات

- متصفح حديث (ES modules + WebGL للمنتج).
- الخطوط مش مرفقة: حمّل خطين محليين (serif + sans) وعرّفهم في `tokens.css`، أو استخدم خطوط النظام.
- مفيش أي مكتبة تانية. مفيش build step.

## التركيب

```html
<link rel="stylesheet" href="rewaq-kit/tokens.css">
<link rel="stylesheet" href="rewaq-kit/components/buttons.css">
```

كل مكوّن JS بيحمّل الـCSS بتاعه لوحده، فمحتاج بس `tokens.css`.

## ١. كافيه — منتج في الهيرو + ريسيت طلب

```js
import { createProductHero, TOKENS } from "./rewaq-kit/product-hero.js";
import { createReceipt } from "./rewaq-kit/components/receipt.js";

// المنتج
const hero = createProductHero({ THREE, rig, texture: cupTexture, aspect: 0.56, glowTexture });
hero.layout({ width: 1.3, x: 0, y: -0.5, glowScale: 1.55, shadowW: 2.4, shadowH: 0.5 });
// كل فريم:
hero.update({ smooth, time, mobile: false, reduce: false });

// الريسيت
const receipt = createReceipt({ variant: "receipt", brand: "NORA", branch: "Main St", currency: "EGP" });
receipt.open({ items: [{ name: "Latte", qty: 2, price: 97 }], showPrices: true });
```

## ٢. جيم — بطاقة اشتراك كورقة

```js
import { createPaperPanel } from "./rewaq-kit/components/paper-panel.js";
import { createReceipt } from "./rewaq-kit/components/receipt.js";

const panel = createPaperPanel({ title: "Plans" });
panel.open(`<h3>Monthly</h3><p>Unlimited classes.</p>`);

const pass = createReceipt({ variant: "ticket", brand: "IRON", thanks: "See you at 7" });
pass.open({ items: [{ name: "Monthly pass", qty: 1, price: 900 }], showPrices: true });
```

## ٣. مطعم — منيو كورقة + تاج على الأطباق المميزة

```js
import { createPaperPanel } from "./rewaq-kit/components/paper-panel.js";
import { createReceipt } from "./rewaq-kit/components/receipt.js";

const menu = createPaperPanel({ title: "Menu" });
menu.open(`<h3>Starters</h3><ul><li>Hummus · 60</li></ul>`);

const tag = createReceipt({ variant: "tag", brand: "OLIVE", thanks: "Chef's pick" });
tag.open({ items: [{ name: "Tasting menu", qty: 1, price: 450 }], showPrices: true });
```

## تغيير الشكل

كل الألوان والخطوط من `tokens.css`. غيّر ٤ متغيرات وكل المكوّنات تتبع:

```css
:root{
  --rk-bg:#14161A;
  --rk-cream:#F2EFE8;
  --rk-gold:#E0B84C;
  --rk-serif:"Your Serif",serif;
}
```

حركة المنتج (الميل، الظل، الهالة) من `TOKENS` في أول `product-hero.js` — قيمة واحدة تغيّر كل المنتجات اللي بتستخدمه.

## إمكانية الوصول

- كل المكوّنات بتحترم `prefers-reduced-motion` (بتقفل الحركة والطباعة التدريجية).
- كل النوافذ فيها `role="dialog"` و`aria-modal`، وبتتقفل بـEscape أو بالضغط برّه.
- أهداف اللمس ٤٤px أو أكتر.

---

## design-intel/ — مرجع، مش مصدر حكم

مجلد `design-intel/` جاي من مشروع مفتوح المصدر **nextlevelbuilder/ui-ux-pro-max-skill**
(نسخة 2.15.0، MIT — الإشعار كامل في `design-intel/LICENSE-ui-ux-pro-max.txt`، والمسار
والتاريخ في `design-intel/PROVENANCE.md`).

**اللي جواه:** `data/ux-guidelines.csv` (١٤١ قاعدة UX من GOV.UK وBaymard وNN/g وWAI-ARIA)،
`data/products.csv` (١٩٤ نوع بيزنس + عمود `rtl_level`)، `data/app-interface.csv`،
`data/charts.csv`، `data/motion.csv`، `data/quick-reference.md`، `data/pro-rules.md`.

**إزاي بنستخدمه:**
- بنقراه وقت الشغل كقائمة تحقّق: هل الصفحة بتجاوب أسئلة نوع البيزنس ده؟ هل فيه قاعدة UX
  بنكسرها من غير سبب؟
- **مش مصدر حكم.** أي تعارض بين أي قاعدة فيه وبين `DESIGN-RULES.md` بتاعنا → **قواعدنا تكسب**.
  الألوان والخطوط والمسافات كلها من `tokens.css`، مش من هنا.
- **`design-intel/reference-not-authority/`** (`colors.csv` / `styles.csv` / `typography.csv`)
  **ممنوع** يُستخدم في أي قرار تصميم. الباليتات والخطوط اللي فيه اتقيّمت واترفضت، ومش جزء
  من نظامنا البصري. موجود للأرشيف بس.

**الترخيص:** MIT. الملفات دي بتتوزّع مع إشعارها؛ لو الكيت اتنسخ لمشروع تاني، لازم
`LICENSE-ui-ux-pro-max.txt` و`PROVENANCE.md` يروحوا معاه.
