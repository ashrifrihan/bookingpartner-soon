// Build the SEO pages for BookingPartner.lk.
//
//   npm run build:pages
//
// Re-runnable. index.html is the design source (English). Every run:
//   1. adds or refreshes the SEO parts in index.html (head tags, FAQ, route link,
//      footer links, i18n keys, URL-per-language code). Each part sits between
//      <!--seo:name--> / /*seo:name*/ markers, so a redesign that drops them is fine:
//      just run this again.
//   2. pre-renders /si/ and /ta/ copies with the text already in the HTML
//   3. builds the Akkaraipattu–Colombo route page in all three languages
//   4. writes sitemap.xml and TRANSLATION-REVIEW.md
// Every page is written to the project root and to public/ (both are deployed).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./seo-content.mjs";
import { infoPages } from "./prelaunch-info.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const written = [];
function write(p, s, { publicCopy = true } = {}) {
  for (const base of publicCopy ? ["", "public/"] : [""]) {
    const f = path.join(ROOT, base, p);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, s);
    written.push(base + p);
  }
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const json = (o) => JSON.stringify(o, null, 1).replace(/</g, "\\u003c");
const prefix = (l) => (l === "en" ? "/" : `/${l}/`);
const homeUrl = (l) => C.SITE + prefix(l);
const today = new Date().toISOString().slice(0, 10);
// Distances are approximate road km. Never add times, fares or route numbers
// here until a bus owner confirms them (see seo-content.mjs pre-launch rule).
export const PRELAUNCH_ROUTES = [
  { slug: "akkaraipattu-to-colombo", from: "Akkaraipattu", to: "Colombo", km: "386" },
  { slug: "colombo-to-akkaraipattu", from: "Colombo", to: "Akkaraipattu", km: "386" },
  { slug: "colombo-to-kalmunai", from: "Colombo", to: "Kalmunai", km: "364" },
  { slug: "kalmunai-to-colombo", from: "Kalmunai", to: "Colombo", km: "364" },
  { slug: "colombo-to-jaffna", from: "Colombo", to: "Jaffna", km: "395" },
  { slug: "colombo-to-kandy", from: "Colombo", to: "Kandy", km: "115" },
  { slug: "colombo-to-galle", from: "Colombo", to: "Galle", km: "125" },
  { slug: "colombo-to-batticaloa", from: "Colombo", to: "Batticaloa", km: "315" },
  { slug: "batticaloa-to-colombo", from: "Batticaloa", to: "Colombo", km: "315" },
  { slug: "colombo-to-trincomalee", from: "Colombo", to: "Trincomalee", km: "265" },
  { slug: "colombo-to-badulla", from: "Colombo", to: "Badulla", km: "230" },
];
const routePath = (route) => `bus/${route.slug}/`;
const routeUrl = (l, route) => C.SITE + prefix(l) + routePath(route);
const primaryRoute = PRELAUNCH_ROUTES.find((r) => routePath(r) === C.ROUTE_SLUG) ?? PRELAUNCH_ROUTES[0];

/* ---------------- marker helpers ---------------- */
function upsert(html, name, content, insert, js = false) {
  const open = js ? `/*seo:${name}*/` : `<!--seo:${name}-->`;
  const close = js ? `/*/seo:${name}*/` : `<!--/seo:${name}-->`;
  const block = open + content + close;
  const i = html.indexOf(open);
  if (i >= 0) {
    const j = html.indexOf(close, i);
    return html.slice(0, i) + block + html.slice(j + close.length);
  }
  const out = insert(html, block);
  if (out === html) throw new Error(`build-pages: could not find where to put "${name}" in index.html (the design changed). Update the anchor in scripts/build-pages.mjs.`);
  return out;
}
const after = (re) => (h, b) => h.replace(re, (m) => m + b);
const before = (re) => (h, b) => h.replace(re, (m) => b + m);

/* ---------------- shared head ---------------- */
function headTags({ lang, title, desc, url, alt, jsonld, ogAlt, ogTitle = title, ogDescription = desc, keywords }) {
  const img = `${C.SITE}/images/og-cover.jpg`;
  return `
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ""}
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
${C.LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${alt(l)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${alt("en")}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BookingPartner.lk">
<meta property="og:locale" content="${C.OG_LOCALE[lang]}">
${C.LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${C.OG_LOCALE[l]}">`).join("\n")}
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(ogDescription)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle)}">
<meta name="twitter:description" content="${esc(ogDescription)}">
<meta name="twitter:image" content="${img}">
<script type="application/ld+json">${json(jsonld)}</script>
`;
}
const ORG = {
  "@type": "Organization",
  "@id": `${C.SITE}/#organization`,
  name: "BookingPartner",
  legalName: "BookingPartner.lk",
  alternateName: ["BookingPartner.lk", "bookingpartner", "Booking Partner Sri Lanka", "BookingPartner Bus Booking"],
  disambiguatingDescription: "BookingPartner (BookingPartner.lk) is Sri Lanka’s intercity and highway bus seat reservation platform for passengers and private/SLTB bus owners, distinct from hotel extranet portals.",
  url: C.SITE,
  logo: { "@type": "ImageObject", url: `${C.SITE}/brand/bookingpartner-app-icon-512.png`, width: 512, height: 512 },
  foundingLocation: { "@type": "Place", name: "Sri Lanka" },
  areaServed: { "@type": "Country", name: "Sri Lanka" },
  sameAs: [
    "https://www.facebook.com/bookingpartner.lk",
    "https://www.instagram.com/bookingpartner.lk",
    "https://www.linkedin.com/company/bookingpartner-lk",
    "https://nexzoa.dev",
  ],
  parentOrganization: { "@type": "Organization", name: "Nexzoa" },
  contactPoint: { "@type": "ContactPoint", telephone: C.PHONE_INTL, contactType: "sales", areaServed: "LK", availableLanguage: ["English", "Sinhala", "Tamil"] },
};
const WEBSITE = { "@type": "WebSite", "@id": C.SITE + "/#website", name: "BookingPartner.lk", url: C.SITE + "/", inLanguage: C.LANGS, publisher: { "@id": C.SITE + "/#organization" } };
const faqLd = (id, lang, list) => ({ "@type": "FAQPage", "@id": id, inLanguage: lang, mainEntity: list.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

/* ================================================================== */
/* 1. Home page: inject SEO into index.html                           */
/* ================================================================== */
let src = read("index.html");

function setHead(html, inner) {
  html = html.replace(/<!--seo:head-->[\s\S]*?<!--\/seo:head-->\n?/, "");
  html = html
    .replace(/<title>[\s\S]*?<\/title>\s*/g, "")
    .replace(/<meta name="(description|robots|twitter:[^"]+)"[^>]*>\s*/g, "")
    .replace(/<meta property="og:[^"]+"[^>]*>\s*/g, "")
    .replace(/<link rel="(canonical|alternate)"[^>]*>\s*/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "");
  const out = html.replace(/<meta name="viewport"[^>]*>\n?/, (m) => m + "<!--seo:head-->" + inner + "<!--/seo:head-->\n");
  if (out === html) throw new Error("build-pages: no <meta name=\"viewport\"> in the page head");
  return out;
}

const HOME_CSS = `
.route-index{max-width:900px;margin:clamp(40px,5vw,64px) auto 0;padding-top:clamp(28px,3vw,40px);border-top:1px solid var(--line);display:grid;gap:18px}
.ri-group{display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px 24px;align-items:start}
.ri-k{padding-top:11px;font-size:11.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
[data-lang="si"] .ri-k,[data-lang="ta"] .ri-k{letter-spacing:0;text-transform:none;font-size:13px}
.ri-links{display:flex;flex-wrap:wrap;gap:8px}
.route-link{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 16px;border-radius:999px;background:#fff;border:1px solid var(--line);font-size:14px;font-weight:600;color:var(--ink);text-decoration:none;transition:border-color .25s,color .25s,transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
.route-link i{font-style:normal;color:var(--gold)}
.route-link:hover{border-color:var(--gold);color:var(--gold-deep);transform:translateY(-2px);box-shadow:0 12px 22px -16px rgba(38,91,255,.7)}
.route-link.guide{background:var(--cream);border-color:transparent}
.route-index .also{margin:6px 0 0 174px;font-size:12.5px;line-height:1.5;color:var(--faint)}
@media (max-width:640px){.ri-group{grid-template-columns:minmax(0,1fr);gap:8px}.ri-k{padding-top:0}.route-index .also{margin-left:0}.route-link{min-height:36px;padding:0 13px;font-size:13.5px}}
.faq{max-width:880px;margin:0 auto;border-top:1px solid var(--line)}
.faq details{border-bottom:1px solid var(--line);will-change:transform,opacity}
.faq summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:22px 0;user-select:none;-webkit-user-select:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary h3{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(19px,1.7vw,23px);letter-spacing:-.01em;line-height:1.3;transition:color .25s ease,transform .25s cubic-bezier(.16,1,.3,1)}
.faq summary:hover h3{color:var(--blue);transform:translateX(4px)}
.faq summary::after{content:"+";flex:none;font-size:26px;line-height:1;color:var(--blue);display:inline-block;transition:transform .35s cubic-bezier(.16,1,.3,1)}
.faq details[open] summary::after{transform:rotate(45deg)}
.faq details.is-closing summary::after{transform:rotate(0deg)!important}
.faq summary:focus-visible{outline:2px solid var(--blue);outline-offset:4px;border-radius:6px}
.faq details p{margin:0 0 24px;max-width:46em;font-size:16px;line-height:1.6;color:var(--ink-2)}
`;

const E = C.HOME_KEYS.en;
const travelLabels = {
  en: { travelGuides: "Travel guides", cJaffna: "Jaffna", cBatticaloa: "Batticaloa", timetableGuide: "Sri Lanka bus timetable guide (English)" },
  si: { travelGuides: "ගමන් මාර්ගෝපදේශ", cJaffna: "යාපනය", cBatticaloa: "මඩකලපුව", timetableGuide: "බස් කාලසටහන් මාර්ගෝපදේශය (ඉංග්‍රීසි)" },
  ta: { travelGuides: "பயண வழிகாட்டிகள்", cJaffna: "யாழ்ப்பாணம்", cBatticaloa: "மட்டக்களப்பு", timetableGuide: "பேருந்து நேர அட்டவணை வழிகாட்டி (ஆங்கிலம்)" },
};
const timetablePath = "/guides/sri-lanka-bus-timetable/";
const launchCities = new Set(["Colombo", "Kalmunai", "Akkaraipattu"]);
function routeLinks(routes) {
  return routes.map((route) => {
    const city = (name) => `<span data-i18n="c${name}">${esc(name)}</span>`;
    return `<a class="route-link" href="/${routePath(route)}">${city(route.from)}<i aria-hidden="true">→</i>${city(route.to)}</a>`;
  }).join("");
}
const launchLinks = routeLinks(PRELAUNCH_ROUTES.filter(({ from, to }) => launchCities.has(from) && launchCities.has(to)));
const travelLinks = routeLinks(PRELAUNCH_ROUTES.filter(({ from, to }) => [from, to].some(city => city === "Batticaloa" || city === "Jaffna")));
const homeFaqItems = C.HOME_FAQ.en.map(([q, a], i) =>
  `\n          <details><summary><h3 data-i18n="q${i + 1}">${esc(q)}</h3></summary><p data-i18n="a${i + 1}">${esc(a)}</p></details>`).join("");
const HOME_FAQ_HTML = `
    <section class="sec" id="faq" aria-labelledby="faq-title" style="padding-top:0">
      <div class="wrap">
        <div class="center" style="margin-bottom:clamp(36px,5vw,64px)">
          <h2 class="h2 reveal" id="faq-title" data-i18n-html="faqTitle">${E.faqTitle}</h2>
          <p class="lede" data-i18n="faqSub">${esc(E.faqSub)}</p>
        </div>
        <div class="faq">${homeFaqItems}
        </div>
      </div>
    </section>
  `;

const i18nPatch = {};
for (const l of C.LANGS) {
  i18nPatch[l] = { ...C.HOME_KEYS[l], ...travelLabels[l] };
  C.HOME_FAQ[l].forEach(([q, a], i) => { i18nPatch[l]["q" + (i + 1)] = q; i18nPatch[l]["a" + (i + 1)] = a; });
}

src = src.replace(/<html[^>]*>/, '<html lang="en" data-page-lang="en">');
src = upsert(src, "css", HOME_CSS, before(/<\/style>/), true);
src = upsert(src, "routes",
  `\n        <nav class="route-index" aria-label="Bus route guides">` +
  `\n          <div class="ri-group"><span class="ri-k" data-i18n="jRoutes">Launching first</span><div class="ri-links">${launchLinks}</div></div>` +
  `\n          <div class="ri-group"><span class="ri-k" data-i18n="travelGuides">Travel guides</span><div class="ri-links">${travelLinks}<a class="route-link guide" href="${timetablePath}" data-i18n="timetableGuide">${travelLabels.en.timetableGuide}</a></div></div>` +
  `\n          <p class="also" data-i18n="alsoCalled">${esc(E.alsoCalled)}</p>` +
  `\n        </nav>\n        `,
  after(/<p class="routes-note"[^>]*>[\s\S]*?<\/p>/));
src = upsert(src, "faq", HOME_FAQ_HTML, before(/<\/main>/));
src = upsert(src, "foot",
  `<a href="#faq" data-i18n="navFaq">${esc(E.navFaq)}</a><a href="/${routePath(primaryRoute)}" data-i18n="routeShort">${esc(E.routeShort)}</a>`,
  (h, b) => h.replace(/(<nav aria-label="Travellers">[\s\S]*?)(<\/nav>)/, (m, a, c) => a + b + c));
src = upsert(src, "i18n",
  `\n  (function (x) { for (var l in x) for (var k in x[l]) if (T[l]) T[l][k] = x[l][k]; })(${JSON.stringify(i18nPatch, null, 0)});\n  `,
  before(/window\.BP_T = T;/), true);
src = upsert(src, "langinit", `
  // Each language has its own crawlable URL: / (English), /si/, /ta/.
  var LANG_PATH = { en: "/", si: "/si/", ta: "/ta/" };
  var pageLang = document.documentElement.getAttribute("data-page-lang") || "en";
  lang = pageLang;
  if (pageLang === "en") {
    try { var saved = localStorage.getItem("bp-lang"); if (saved && T[saved]) lang = saved; } catch (e) {}
    try { var qLang = new URLSearchParams(location.search).get("lang"); if (qLang && T[qLang]) lang = qLang; } catch (e) {}
  }
  function syncUrl(l) {
    document.querySelectorAll('a[href*="/bus/"]').forEach(function (link) {
      var href = link.getAttribute("href");
      if (/^\\/(?:si\\/|ta\\/)?bus\\//.test(href)) {
        link.setAttribute("href", LANG_PATH[l] + href.slice(href.indexOf("bus/")));
      }
    });
    try {
      if (!/^\\/((si|ta)\\/?)?(index\\.html)?$/.test(location.pathname)) return; // leave /preview, /coming-soon alone
      var p = LANG_PATH[l];
      if (location.pathname !== p || location.search) history.replaceState(null, "", p + location.hash);
    } catch (e) {}
  }
  `, (h, b) => h.replace('try { var saved = localStorage.getItem("bp-lang"); if (saved && T[saved]) lang = saved; } catch (e) {}', b), true);
src = upsert(src, "apply", ` if (t.metaTitle) document.title = t.metaTitle; syncUrl(l); `,
  after(/try \{ localStorage\.setItem\("bp-lang", l\); \} catch \(e\) \{\}/), true);

// T dictionary, evaluated from the page itself (includes the patch above)
const tStart = src.indexOf("var T = ");
const tEnd = src.indexOf("window.BP_T = T;");
const T = new Function(src.slice(tStart, tEnd) + "\nreturn T;")();

function homeHead(l) {
  const t = T[l];
  return headTags({
    lang: l, title: t.metaTitle, desc: t.metaDesc, url: homeUrl(l), alt: homeUrl,
    ogAlt: t.metaTitle,
    ogTitle: t.ogTitle || t.metaTitle,
    ogDescription: t.ogDescription || t.metaDesc,
    keywords: t.metaKeywords,
    jsonld: { "@context": "https://schema.org", "@graph": [ORG, { ...WEBSITE, alternateName: "BookingPartner" },
      { "@type": "WebPage", "@id": homeUrl(l) + "#page", url: homeUrl(l), name: t.metaTitle, description: t.metaDesc, inLanguage: l, isPartOf: { "@id": C.SITE + "/#website" } },
      faqLd(homeUrl(l) + "#faq", l, C.HOME_FAQ[l])] },
  });
}

function prerender(html, l) {
  const t = T[l];
  html = html.replace(/<html[^>]*>/, `<html lang="${l}" data-page-lang="${l}">`);
  html = html.replace(/<([a-zA-Z][\w-]*)(\s[^>]*?)?\sdata-i18n="([^"]+)"([^>]*)>([\s\S]*?)<\/\1>/g,
    (m, tag, a1 = "", key, a2) => (t[key] != null ? `<${tag}${a1} data-i18n="${key}"${a2}>${esc(t[key])}</${tag}>` : m));
  html = html.replace(/<([a-zA-Z][\w-]*)(\s[^>]*?)?\sdata-i18n-html="([^"]+)"([^>]*)>([\s\S]*?)<\/\1>/g,
    (m, tag, a1 = "", key, a2) => (t[key] != null ? `<${tag}${a1} data-i18n-html="${key}"${a2}>${t[key]}</${tag}>` : m));
  html = html.replace(/<[^>]*\sdata-i18n-ph="([^"]+)"[^>]*>/g,
    (m, key) => (t[key] != null ? m.replace(/placeholder="[^"]*"/, `placeholder="${esc(t[key])}"`) : m));
  html = html.replace(/(data-set-lang="(\w+)" aria-pressed=")(true|false)"/g, (m, p, bl) => `${p}${bl === l}"`);
  html = html.replace(/(id="site" data-lang=")\w+"/, `$1${l}"`);
  html = html.replace(/href="\/bus\//g, `href="/${l}/bus/`);
  return html;
}

src = setHead(src, homeHead("en"));
write("index.html", src);
write("preview-coming-soon.html", src, { publicCopy: false });
for (const l of ["si", "ta"]) write(`${l}/index.html`, setHead(prerender(src, l), homeHead(l)));

/* ================================================================== */
/* 2. Route page: Akkaraipattu to Colombo                             */
/* ================================================================== */
const rootVars = (src.match(/:root\{[\s\S]*?\n\}/) || [":root{}"])[0];
const satoshi = (src.match(/@font-face\{font-family:"Satoshi"[^\n]*/g) || []).join("\n");
const fontLink = (src.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/) || [""])[0];

const ROUTE_CSS = `
${satoshi}
${rootVars}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans);font-weight:500;line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:var(--gold-deep)}
:focus-visible{outline:2px solid var(--blue);outline-offset:3px;border-radius:6px}
.wrap{max-width:1120px;margin:0 auto;padding-inline:clamp(16px,4vw,48px)}
.top{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.top .wrap{height:68px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.brand img{height:24px;width:auto;display:block}
.top-r{display:flex;align-items:center;gap:10px}
.langs{display:inline-flex;padding:4px;border-radius:999px;background:var(--cream);border:1px solid var(--line)}
.langs a{min-width:36px;height:30px;padding:0 10px;border-radius:999px;display:grid;place-items:center;font:700 13px var(--sans);color:var(--ink-2);text-decoration:none}
.langs a[aria-current="page"]{background:var(--ink);color:#fff}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:999px;font:700 15px var(--sans);text-decoration:none;border:0;cursor:pointer}
.btn.pri{background:linear-gradient(135deg,var(--gold) 0%,#3B82F6 100%);color:#fff}
.btn.alt{background:#fff;color:var(--ink);border:1px solid var(--line)}
.top .btn{min-height:40px;padding:0 16px;font-size:13.5px}
.crumbs{font-size:13px;color:var(--muted);padding-top:22px}
.crumbs ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.crumbs li+li::before{content:"›";margin-right:6px;color:var(--faint)}
.crumbs a{color:var(--muted)}
.hero{padding:clamp(28px,5vw,64px) 0 clamp(36px,5vw,56px)}
.eyebrow{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold-deep);background:var(--cream);border-radius:999px;padding:7px 14px}
h1{font-family:var(--serif);font-weight:400;letter-spacing:-.03em;line-height:1.04;font-size:clamp(2.4rem,6vw,4.6rem);margin:18px 0 16px;text-wrap:balance}
.lede{font-size:clamp(16px,1.4vw,19px);color:var(--ink-2);max-width:40em;margin:0}
.facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:30px 0 26px;padding:0;list-style:none}
.facts li{background:var(--cream);border-radius:18px;padding:16px 18px}
.facts b{display:block;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
.facts span{font-family:var(--serif);font-size:clamp(17px,1.6vw,20px);line-height:1.3;overflow-wrap:anywhere}
.ctas{display:flex;flex-wrap:wrap;gap:10px}
.sec{padding:clamp(40px,6vw,72px) 0;border-top:1px solid var(--line)}
h2{font-family:var(--serif);font-weight:400;letter-spacing:-.025em;line-height:1.1;font-size:clamp(1.8rem,3.6vw,2.7rem);margin:0 0 14px;text-wrap:balance}
h3{font-family:var(--serif);font-weight:400;font-size:clamp(19px,1.8vw,23px);letter-spacing:-.01em;line-height:1.25;margin:0 0 8px}
.sec p{max-width:46em;color:var(--ink-2);margin:0 0 14px}
.ticks{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:10px;max-width:40em}
.ticks li{position:relative;padding-left:28px;color:var(--ink-2)}
.ticks li::before{content:"";position:absolute;left:0;top:.45em;width:14px;height:14px;border-radius:50%;border:2px solid var(--gold)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-top:22px}
.card{background:var(--cream);border-radius:22px;padding:22px}
.card p{margin:0}
.chips{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:10px 0 0}
.chips li{background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:14px}
.steps{counter-reset:s;list-style:none;padding:0;margin:22px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.steps li{counter-increment:s;background:var(--cream);border-radius:22px;padding:22px}
.steps li::before{content:"0" counter(s);display:block;font-size:13px;font-weight:700;color:var(--gold-deep);margin-bottom:10px}
.steps p{margin:0}
.note{font-size:15px;color:var(--muted)!important;margin-top:16px!important}
.notify{background:var(--black);color:#fff;border-radius:28px;padding:clamp(26px,5vw,52px);margin:clamp(40px,6vw,72px) 0}
.notify h2{color:#fff}.notify p{color:rgba(255,255,255,.75)}
.form{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;max-width:560px}
.field{flex:1 1 240px;display:flex;align-items:center;background:#fff;border-radius:999px;padding:0 6px 0 18px;min-height:52px}
.field span{color:var(--muted);font-weight:700;margin-right:8px}
.field input{flex:1;border:0;outline:0;font:600 17px var(--sans);color:var(--ink);background:transparent;min-width:0;height:48px}
.msg{min-height:1.5em;margin:10px 0 0!important;font-size:14.5px}
.msg.ok{color:#6EE7B7!important}.msg.err{color:#FDA4AF!important}
.fine{font-size:13px!important;color:rgba(255,255,255,.55)!important}.fine a{color:rgba(255,255,255,.8)}
.faq{border-top:1px solid var(--line);max-width:860px;margin-top:10px}
.faq details{border-bottom:1px solid var(--line);will-change:transform,opacity}
.faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:18px;padding:20px 0;user-select:none;-webkit-user-select:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary h3{margin:0;transition:color .25s ease,transform .25s cubic-bezier(.16,1,.3,1)}
.faq summary:hover h3{color:var(--blue);transform:translateX(4px)}
.faq summary::after{content:"+";flex:none;font-size:26px;line-height:1;color:var(--blue);display:inline-block;transition:transform .35s cubic-bezier(.16,1,.3,1)}
.faq details[open] summary::after{transform:rotate(45deg)}
.faq details.is-closing summary::after{transform:rotate(0deg)!important}
.faq summary:focus-visible{outline:2px solid var(--blue);outline-offset:4px;border-radius:6px}
.faq details p{margin:0 0 22px;line-height:1.6}
.also{font-size:13px;color:var(--faint)!important;margin-top:22px!important}
.more{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin:14px 0 0}
.foot{border-top:1px solid var(--line);padding:28px 0 40px;font-size:13px;color:var(--muted)}
.foot .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}
@media (max-width:760px){.facts{grid-template-columns:repeat(2,minmax(0,1fr))}.top .btn{display:none}}
@media (max-width:440px){.facts{grid-template-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}
`;

const ROUTE_COPY = {
  en: {
    title: (from, to) => `${from} to ${to} Bus Booking | BookingPartner.lk`,
    desc: (from, to) => `Planning a bus trip from ${from} to ${to}? Check what to ask about timetables and boarding points. Online seat booking is coming soon.`,
    crumbHere: (from, to) => `${from} to ${to} bus`,
    h1: (from, to) => `${from} to ${to} Bus Tickets`,
    lede: (from, to) => `Plan your ${from} to ${to} bus trip with live seat selection and e-tickets. Join the waitlist and we will notify you as soon as booking opens.`,
    facts: (route) => [["Distance", `About ${route.km} km by road`], ["Times and fares", "Shown when booking opens"], ["Direction", "Both ways"], ["Ticket", "By SMS and email"]],
    roadsP: (from, to, route) => `Bus times, fares and boarding points between ${from} and ${to} will be published after bus owners confirm them.`,
    roads: (from, to, route) => [["Distance", `About ${route.km} km by road`], ["Coverage", `${from} ↔ ${to} intercity bus in Sri Lanka.`]],
    stopsEastP: (from, to) => `We are confirming boarding availability with bus operators for ${from} and nearby pickup points.`,
    stopsCmbP: (to) => `Drop-off points in ${to} will be shown for each trip once the operator confirms them.`,
    towns: (from, to) => [from, to],
    studentsP: (from, to) => `Passengers, workers and students traveling between ${from} and ${to} can use this route page for launch notifications and service updates.`,
    campuses: (from, to) => [[`${from} departures`, `We will publish confirmed departure towns and operator-specific boarding points for ${from}.`], [`${to} arrivals`, `We will list the exact drop points, timings and operator notes for ${to} once confirmed.`]],
    studentsNote: (from, to) => `Traveling between ${from} and ${to} for exams, work or holidays? Join the waitlist for first-day booking alerts.`,
    faq: (from, to, route) => [[`When will ${from} to ${to} booking open?`, "We are getting ready to launch. Join the waitlist and we will send one SMS when booking opens."], [`How long is the ${from} to ${to} journey?`, `It is about ${route.km} km by road. Each trip will show its own departure and arrival time when booking opens.`], ["How much is the bus ticket?", "Each bus owner sets their own fare. You will see the seat price and our service fee separately before you pay, with no hidden charges. Real prices go live when booking opens."], ["Can I book both directions?", `Yes. ${from} → ${to} and ${to} → ${from} will both be listed once bus owners on this route join.`]],
    alsoCalled: (from, to) => `Also searched as: ${from}, ${to}, Sri Lanka bus booking, intercity bus tickets, BookingPartner.lk`,
  },
  si: {
    title: (from, to) => `${from} – ${to} බස් ගමන | BookingPartner.lk`,
    desc: (from, to, route) => `${from} සිට ${to} දක්වා බස් ආසන වෙන් කිරීම BookingPartner.lk හි ළඟදීම. දුර: මාර්ගයේ කි.මී. ${route.km}ක් පමණ.`,
    crumbHere: (from, to) => `${from} – ${to} බස්`,
    h1: (from, to) => `${from} – ${to} බස් ටිකට්`,
    lede: (from, to) => `${from} සිට ${to} දක්වා ගමන සඳහා සජීවී ආසන තේරීම සහ ඊ-ටිකට් ළඟදීම. වෙන් කිරීම් විවෘත වන විට දැනගැනීමට පොරොත්තු ලේඛනයට එක්වන්න.`,
    facts: (route) => [["දුර", `මාර්ගයේ කි.මී. ${route.km}ක් පමණ`], ["ගාස්තුව", "වෙන් කිරීම් ආරම්භ වන විට පෙන්වනු ඇත"], ["දිශාව", "දෙපැත්තටම"], ["ටිකට් එක", "SMS සහ email මගින්"]],
    roadsP: (from, to, route) => `${from} සහ ${to} අතර වේලාවන් සහ නැවතුම් හිමිකරුවන් තහවුරු කළ පසු පළ කරනු ලැබේ.`,
    roads: (from, to, route) => [["දුර", `මාර්ගයේ කි.මී. ${route.km}ක් පමණ`], ["සේවාව", `${from} ↔ ${to} අන්තර් නගරාන්තර බස් සේවාව`]],
    stopsEastP: (from) => `${from} සහ අවට නගින ස්ථාන පිළිබඳ තොරතුරු අපි බස් හිමියන් සමඟ තහවුරු කරමින් සිටිමු.`,
    stopsCmbP: (to) => `${to} පැත්තේ බසින ස්ථාන එක් එක් ගමන සඳහා වෙන වෙනම පෙන්වනු ලැබේ.`,
    towns: (from, to) => [from, to],
    studentsP: (from, to) => `${from} සහ ${to} අතර යන සිසුන් සහ වැඩකරුවන්ට මෙම පිටුවෙන් launch තොරතුරු ලබා ගත හැක.`,
    campuses: (from, to) => [[`${from} පිටත්වීම්`, `${from} සඳහා තහවුරු කළ පිටත්වීම් ස්ථාන අපි එකතු කරමු.`], [`${to} පැමිණීම්`, `${to} සඳහා තහවුරු කළ බසින ස්ථාන සහ වේලාවන් පෙන්වනු ඇත.`]],
    studentsNote: (from, to) => `${from} ↔ ${to} ගමන සඳහා ආසන විවෘත වූ විට දැන ගැනීමට පොරොත්තු ලේඛනයට එක්වන්න.`,
    faq: (from, to, route) => [[`${from} සිට ${to} වෙන් කිරීම කවදා විවෘත වේද?`, "දියත් කිරීම සඳහා සූදානම් වෙමින් සිටිමු. වෙන් කිරීම් විවෘත වූ විට එක් SMS පණිවිඩයක් එවන්නෙමු."], [`${from} සිට ${to} ගමනට කොපමණ වේලාවක් ද?`, `මාර්ගයේ දුර කි.මී. ${route.km}ක් පමණ වේ. වෙන් කිරීම් ආරම්භ වූ විට සෑම ගමනකම පිටත් වන සහ පැමිණෙන වේලාව පෙන්වනු ඇත.`], ["බස් ටිකට් එකක මිල කීය ද?", "සෑම බස් හිමියෙක්ම තමන්ගේ ගාස්තුව තීරණය කරයි. ගෙවීමට පෙර ආසන මිල සහ අපගේ සේවා ගාස්තුව වෙන වෙනම පෙන්වයි. සැඟවුණු ගාස්තු නැත. සැබෑ මිල ගණන් වෙන් කිරීම් ආරම්භ වන විට පෙන්වනු ඇත."], ["දෙපැත්තටම සේවාව තිබේද?", `ඔව්. ${from} → ${to} සහ ${to} → ${from} දෙපැත්තටම සේවාව සූදානම් කරමින් සිටිමු.`]],
    alsoCalled: (from, to) => `මෙසේද සොයයි: ${from}, ${to}, Sri Lanka bus booking, BookingPartner.lk`,
  },
  ta: {
    title: (from, to) => `${from} – ${to} பஸ் பயணம் | BookingPartner.lk`,
    desc: (from, to, route) => `${from} முதல் ${to} வரை பஸ் இருக்கை முன்பதிவு BookingPartner.lk இல் விரைவில். சாலை வழியாக சுமார் ${route.km} கி.மீ.`,
    crumbHere: (from, to) => `${from} – ${to} பஸ்`,
    h1: (from, to) => `${from} – ${to} பஸ் டிக்கெட்`,
    lede: (from, to) => `${from} முதல் ${to} பயணத்துக்கு நேரடி இருக்கை தேர்வு மற்றும் இ-டிக்கெட் விரைவில். முன்பதிவு திறக்கும் நாளை அறிய காத்திருப்பு பட்டியலில் சேருங்கள்.`,
    facts: (route) => [["தூரம்", `சாலை வழியாக சுமார் ${route.km} கி.மீ`], ["கட்டணம்", "முன்பதிவு தொடங்கும்போது காட்டப்படும்"], ["திசை", "இரு திசைகளிலும்"], ["டிக்கெட்", "SMS மற்றும் email மூலம்"]],
    roadsP: (from, to, route) => `${from} மற்றும் ${to} இடையிலான நேரங்கள், நிறுத்தங்கள் மற்றும் சேவை விவரங்கள் உரிமையாளர் உறுதிப்படுத்தியதும் வெளியிடப்படும்.`,
    roads: (from, to, route) => [["தூரம்", `சாலை வழியாக சுமார் ${route.km} கி.மீ`], ["சேவை", `${from} ↔ ${to} இடநகர பஸ் சேவை`]],
    stopsEastP: (from) => `${from} மற்றும் அருகிலுள்ள ஏறும் இடங்கள் பற்றிய தகவலை பஸ் உரிமையாளர்களுடன் உறுதிப்படுத்தி வருகிறோம்.`,
    stopsCmbP: (to) => `${to} பக்கத்தில் இறங்கும் இடங்கள் ஒவ்வொரு பயணத்திலும் தனித்தனியாக காட்டப்படும்.`,
    towns: (from, to) => [from, to],
    studentsP: (from, to) => `${from} மற்றும் ${to} இடையே பயணிக்கும் மாணவர்கள் மற்றும் தொழிலாளர்களுக்கு இந்தப் பக்கம் launch தகவலை வழங்கும்.`,
    campuses: (from, to) => [[`${from} புறப்பாடுகள்`, `${from} புறப்படும் உறுதிப்படுத்தப்பட்ட இடங்களை விரைவில் வெளியிடுவோம்.`], [`${to} வருகைகள்`, `${to} இறங்கும் இடங்கள் மற்றும் நேரங்கள் உறுதிப்படுத்தப்பட்டதும் வெளியிடப்படும்.`]],
    studentsNote: (from, to) => `${from} ↔ ${to} பயணத்திற்கு இருக்கைகள் திறந்ததும் அறிய காத்திருப்புப் பட்டியலில் சேருங்கள்.`,
    faq: (from, to, route) => [[`${from} முதல் ${to} முன்பதிவு எப்போது தொடங்கும்?`, "தொடக்கத்திற்கான தயாரிப்புகள் நடைபெறுகின்றன. திறந்ததும் ஒரு SMS அறிவிப்பு அனுப்பப்படும்."], [`${from} முதல் ${to} வரை எவ்வளவு நேரம் ஆகும்?`, `சாலை வழியாக சுமார் ${route.km} கி.மீ. முன்பதிவு தொடங்கியதும் ஒவ்வொரு பயணத்தின் புறப்படும், வந்தடையும் நேரம் காட்டப்படும்.`], ["பஸ் டிக்கெட் விலை எவ்வளவு?", "ஒவ்வொரு பஸ் உரிமையாளரும் தங்கள் கட்டணத்தை நிர்ணயிக்கிறார்கள். பணம் செலுத்தும் முன் இருக்கை விலையும் எங்கள் சேவைக் கட்டணமும் தனித்தனியாகக் காட்டப்படும். மறைமுகக் கட்டணம் இல்லை. உண்மையான விலைகள் முன்பதிவு தொடங்கும்போது வரும்."], ["இரு திசையிலும் சேவை உள்ளதா?", `ஆம். ${from} → ${to} மற்றும் ${to} → ${from} இரு திசைகளும் தயாராகின்றன.`]],
    alsoCalled: (from, to) => `இப்படியும் தேடுவார்கள்: ${from}, ${to}, Sri Lanka bus booking, BookingPartner.lk`,
  },
};

function routePage(l, route) {
  const base = C.ROUTE[l];
  const t = T[l];
  const home = prefix(l);
  const url = routeUrl(l, route);
  const ui = ROUTE_COPY[l];
  const timetableNotes = {
    "kalmunai-to-colombo": {
      en: "When asking about a night bus, give the operator the date you will board in Kalmunai. Confirm the pickup point, arrival day in Colombo and total fare before arranging your return trip.",
      si: "රාත්‍රී බසයක් ගැන විමසන විට කල්මුණෙන් බසයට නගින දිනය කියන්න. ආපසු ගමන සැලසුම් කිරීමට පෙර නගින ස්ථානය, කොළඹට පැමිණෙන දිනය සහ මුළු ගාස්තුව තහවුරු කරගන්න.",
      ta: "இரவுப் பேருந்து பற்றி விசாரிக்கும்போது கல்முனையில் ஏறும் தேதியைக் குறிப்பிடுங்கள். திரும்பும் பயணத்தைத் திட்டமிடும் முன் ஏறும் இடம், கொழும்பை அடையும் நாள், மொத்தக் கட்டணம் ஆகியவற்றை உறுதிப்படுத்துங்கள்.",
    },
    "colombo-to-kalmunai": {
      en: "For tomorrow’s Colombo to Kalmunai bus, ask for the departure time at your particular stop in Colombo. Check the drop-off point in Kalmunai before telling someone when to meet you.",
      si: "හෙට කොළඹ සිට කල්මුණේ යන බසය ගැන විමසන විට ඔබ නගින නැවතුමට බසය එන වේලාව අසන්න. ඔබව රැගෙන යාමට එන අයට වේලාව දැනුම් දීමට පෙර කල්මුණේ බසින තැන විමසන්න.",
      ta: "நாளை கொழும்பிலிருந்து கல்முனை செல்லும் பேருந்து நீங்கள் ஏறும் நிறுத்தத்துக்கு எப்போது வரும் என்று கேளுங்கள். உங்களை அழைத்துச் செல்ல வருபவரிடம் நேரத்தைச் சொல்லும் முன் கல்முனையில் இறங்கும் இடத்தை உறுதிப்படுத்துங்கள்.",
    },
    "colombo-to-jaffna": {
      en: "For a night bus to Jaffna, ask for the date and time you board in Colombo and the date you arrive in Jaffna. A departure just after midnight belongs to the next calendar day.",
      si: "යාපනයට රාත්‍රී බසයක යන විට කොළඹින් පිටත් වන දිනය හා වේලාවත් යාපනයට ළඟා වන දිනයත් විමසන්න. මධ්‍යම රාත්‍රිය පසු වූ පසු පිටත් වන බසය අයත් වන්නේ ඊළඟ දිනයටයි.",
      ta: "யாழ்ப்பாணத்துக்கு இரவுப் பேருந்தில் செல்லும்போது கொழும்பில் ஏறும் தேதியையும் நேரத்தையும், யாழ்ப்பாணத்தை அடையும் தேதியையும் கேளுங்கள். நள்ளிரவுக்குப் பிறகு புறப்படும் பேருந்து அடுத்த நாளுக்குரியது.",
    },
    "colombo-to-batticaloa": {
      en: "Ask the operator where to board in Colombo and where to meet your pickup in Batticaloa. Confirm the stop name before sharing the arrival time with the person meeting you.",
      si: "කොළඹින් බසයට නගින තැනත් මඩකලපුවෙන් බසින තැනත් බස් සේවයෙන් විමසන්න. ඔබව රැගෙන යාමට එන අයට වේලාව දැනුම් දීමට පෙර නැවතුමේ නම තහවුරු කරගන්න.",
      ta: "கொழும்பில் எங்கு ஏற வேண்டும், மட்டக்களப்பில் எங்கு இறங்க வேண்டும் என்பதைப் பேருந்து இயக்குநரிடம் கேளுங்கள். உங்களை அழைத்துச் செல்ல வருபவரிடம் நேரத்தைச் சொல்லும் முன் நிறுத்தத்தின் பெயரை உறுதிப்படுத்துங்கள்.",
    },
    "batticaloa-to-colombo": {
      en: "For the return to Colombo, ask the operator for the departure from Batticaloa on your return date. Check the Colombo drop-off point before planning an onward journey.",
      si: "කොළඹට ආපසු යන දිනයේ මඩකලපුවෙන් බසය පිටත් වන වේලාව විමසන්න. ඊළඟ ගමන සැලසුම් කිරීමට පෙර කොළඹින් බසින ස්ථානය තහවුරු කරගන්න.",
      ta: "கொழும்புக்குத் திரும்பும் தேதியில் மட்டக்களப்பிலிருந்து பேருந்து எப்போது புறப்படும் என்று கேளுங்கள். அடுத்த பயணத்தைத் திட்டமிடும் முன் கொழும்பில் இறங்கும் இடத்தை உறுதிப்படுத்துங்கள்.",
    },
  };
  const r = {
    ...base,
    title: ui.title(route.from, route.to),
    desc: ui.desc(route.from, route.to, route),
    crumbHere: ui.crumbHere(route.from, route.to),
    h1: ui.h1(route.from, route.to),
    lede: ui.lede(route.from, route.to),
    facts: ui.facts(route),
    // The "via Batticaloa or via Kandy?" heading only fits the East coast routes.
    roadsH: /akkaraipattu|kalmunai/.test(route.slug) ? base.roadsH : base.roadsH.split(/[:：]/)[0] + "?",
    roadsP: ui.roadsP(route.from, route.to, route),
    roads: ui.roads(route.from, route.to, route),
    stopsEastP: ui.stopsEastP(route.from, route.to, route),
    stopsCmbP: ui.stopsCmbP(route.to),
    stopsEastT: t["c" + route.from] || route.from,
    stopsCmbT: t["c" + route.to] || route.to,
    towns: ui.towns(route.from, route.to),
    studentsP: ui.studentsP(route.from, route.to, route),
    campuses: ui.campuses(route.from, route.to, route),
    studentsNote: ui.studentsNote(route.from, route.to, route),
    faq: ui.faq(route.from, route.to, route),
    alsoCalled: ui.alsoCalled(route.from, route.to),
  };
  const reverse = PRELAUNCH_ROUTES.find(({ from, to }) => from === route.to && to === route.from);
  const list = (a) => a.map((x) => `<li>${esc(x)}</li>`).join("");
  const cards = (a) => a.map(([h, p]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("\n          ");
  const strings = { lang: l, errPhone: t.errPhone, busy: t.busy, ok: t.ok, errRate: t.errRate, errSave: t.errSave };
  const jsonld = { "@context": "https://schema.org", "@graph": [ORG, WEBSITE,
    { "@type": "WebPage", "@id": url + "#page", url, name: r.title, description: r.desc, inLanguage: l, isPartOf: { "@id": C.SITE + "/#website" }, breadcrumb: { "@id": url + "#crumbs" } },
    { "@type": "BreadcrumbList", "@id": url + "#crumbs", itemListElement: [
      { "@type": "ListItem", position: 1, name: r.crumbHome, item: homeUrl(l) },
      { "@type": "ListItem", position: 2, name: r.crumbHere, item: url }] },
    faqLd(url + "#faq", l, r.faq)] };

  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!--seo:head-->${headTags({ lang: l, title: r.title, desc: r.desc, url, alt: (x) => routeUrl(x, route), jsonld, ogAlt: r.h1 })}<!--/seo:head-->
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" type="image/png" sizes="192x192" href="/brand/bookingpartner-app-icon-192.png">
<link rel="apple-touch-icon" href="/brand/bookingpartner-app-icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fontLink}
<style>${ROUTE_CSS}</style>
</head>
<body>
<!-- Generated by scripts/build-pages.mjs from scripts/seo-content.mjs. Edit those, not this file. -->
<header class="top">
  <div class="wrap">
    <a class="brand" href="${home}"><img src="/brand/bookingpartner-logo-on-light.svg" alt="BookingPartner.lk" width="1972" height="260"></a>
    <div class="top-r">
      <nav class="langs" aria-label="Language">
        ${C.LANGS.map((x) => `<a href="${prefix(x)}${routePath(route)}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="page"' : ""}>${C.LANG_SHORT[x]}</a>`).join("")}
      </nav>
      <a class="btn pri" href="#notify">${esc(t.navNotify)}</a>
    </div>
  </div>
</header>

<main class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${home}">${esc(r.crumbHome)}</a></li><li aria-current="page">${esc(r.crumbHere)}</li></ol></nav>

  <section class="hero">
    <span class="eyebrow">${esc(r.eyebrow)}</span>
    <h1>${esc(r.h1)}</h1>
    <p class="lede">${esc(r.lede)}</p>
    <ul class="facts">
      ${r.facts.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join("\n      ")}
    </ul>
    <div class="ctas">
      <a class="btn pri" href="#notify">${esc(t.navNotify)}</a>
      <a class="btn alt" href="tel:${C.PHONE_INTL}">${esc(r.ctaOwner)}</a>
    </div>
  </section>

  <section class="sec" id="times">
    <h2>${esc(r.timesH)}</h2>
    <p>${esc(r.timesP)}</p>
    <ul class="ticks">${list(r.timesList)}</ul>
${timetableNotes[route.slug] ? `    <p>${esc(timetableNotes[route.slug][l])}</p>` : ""}
    <p><a href="${timetablePath}" hreflang="en">${esc(travelLabels[l].timetableGuide)}</a></p>
  </section>

  <section class="sec" id="roads">
    <h2>${esc(r.roadsH)}</h2>
    <p>${esc(r.roadsP)}</p>
    <div class="grid">
          ${cards(r.roads)}
    </div>
  </section>

  <section class="sec" id="stops">
    <h2>${esc(r.stopsH)}</h2>
    <div class="grid">
      <article class="card"><h3>${esc(r.stopsEastT)}</h3><p>${esc(r.stopsEastP)}</p><ul class="chips">${list(r.towns)}</ul></article>
      <article class="card"><h3>${esc(r.stopsCmbT)}</h3><p>${esc(r.stopsCmbP)}</p></article>
    </div>
  </section>

  <section class="sec" id="students">
    <h2>${esc(r.studentsH)}</h2>
    <p>${esc(r.studentsP)}</p>
    <div class="grid">
          ${cards(r.campuses)}
    </div>
    <p class="note">${esc(r.studentsNote)}</p>
  </section>

  <section class="sec" id="how">
    <h2>${esc(r.howH)}</h2>
    <ol class="steps">${r.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>
    <p class="note">${esc(r.howNote)}</p>
  </section>

  <section class="sec" id="fees">
    <h2>${esc(r.feesH)}</h2>
    ${r.feesP.map((p) => `<p>${esc(p)}</p>`).join("\n    ")}
  </section>

  <section class="notify" id="notify">
    <h2>${esc(r.notifyH)}</h2>
    <p>${esc(t.aBody)}</p>
    <form class="form" id="nform" novalidate>
      <label class="field" for="nphone"><span>+94</span><input id="nphone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="077 123 4567" maxlength="12" aria-label="${esc(t.eaLabel)}"></label>
      <button class="btn pri" type="submit" id="nsubmit">${esc(t.eaButton)}</button>
    </form>
    <p class="msg" id="nmsg" role="status" aria-live="polite"></p>
    <p class="fine">${esc(t.aFine)} <a href="/privacy-policy/" target="_blank" rel="noopener">${esc(t.privacy)}</a></p>
  </section>

  <section class="sec" id="faq">
    <h2>${esc(r.faqH)}</h2>
    <div class="faq">
      ${r.faq.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join("\n      ")}
    </div>
    <p class="also">${esc(r.alsoCalled)}</p>
  </section>

  <section class="sec">
    <h2>${esc(r.moreH)}</h2>
    <ul class="more">${r.links.map(([txt, hash]) => `<li><a class="btn alt" href="${home}${hash}">${esc(txt)}</a></li>`).join("")}</ul>
  </section>
</main>

<footer class="foot"><div class="wrap"><span>${esc(t.fCopy)}</span>${reverse ? `<a href="${prefix(l)}${routePath(reverse)}">${esc(t["c" + reverse.from] || reverse.from)} → ${esc(t["c" + reverse.to] || reverse.to)}</a>` : ""}<span>bookingpartner.lk</span></div></footer>

<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script type="application/json" id="nstr">${json(strings)}</script>
<script>
(function () {
  var f = document.getElementById("nform"), i = document.getElementById("nphone"), m = document.getElementById("nmsg"), b = document.getElementById("nsubmit");
  var S = JSON.parse(document.getElementById("nstr").textContent);
  i.addEventListener("input", function () { i.value = i.value.replace(/[^\\d ]/g, "").slice(0, 12); if (m.className.indexOf("err") > -1) { m.textContent = ""; m.className = "msg"; } });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = i.value.replace(/\\D/g, "");
    if (/^7\\d{8}$/.test(d)) d = "0" + d;
    if (!/^07\\d{8}$/.test(d)) { m.textContent = S.errPhone; m.className = "msg err"; i.focus(); return; }
    b.disabled = true; m.className = "msg"; m.textContent = S.busy;
    var masked = d.slice(0, 3) + " ••• ••" + d.slice(-2);
    fetch("/api/launch-waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: d, language: S.lang, consent: true }) })
      .then(function (r) {
        b.disabled = false;
        if (r.status === 429) { m.className = "msg err"; m.textContent = S.errRate; return; }
        if (!r.ok) throw new Error(r.status);
        i.value = ""; m.className = "msg ok"; m.textContent = S.ok.replace("{n}", masked);
      })
      .catch(function () { b.disabled = false; m.className = "msg err"; m.textContent = S.errSave; });
  });

  // Smooth FAQ accordion open / close animation
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof gsap !== "undefined";

  document.querySelectorAll(".faq details").forEach(function (detail) {
    var summary = detail.querySelector("summary");
    var p = detail.querySelector("p");
    if (!summary || !p) return;

    var isClosing = false;
    var isExpanding = false;

    summary.addEventListener("click", function (e) {
      e.preventDefault();
      if (!hasGsap || reduce) {
        detail.open = !detail.open;
        return;
      }

      if (isClosing || !detail.open) {
        if (isClosing) {
          gsap.killTweensOf(p);
          isClosing = false;
          detail.classList.remove("is-closing");
        }
        detail.open = true;
        isExpanding = true;
        var fullHeight = p.scrollHeight;
        gsap.fromTo(p,
          { height: 0, opacity: 0, overflow: "hidden" },
          {
            height: fullHeight,
            opacity: 1,
            duration: 0.38,
            ease: "power2.out",
            onComplete: function () {
              gsap.set(p, { clearProps: "height,overflow" });
              isExpanding = false;
              if (window.ScrollTrigger) ScrollTrigger.refresh();
            }
          }
        );
      } else if (isExpanding || detail.open) {
        if (isExpanding) {
          gsap.killTweensOf(p);
          isExpanding = false;
        }
        isClosing = true;
        detail.classList.add("is-closing");
        var startHeight = p.offsetHeight;
        gsap.fromTo(p,
          { height: startHeight, opacity: 1, overflow: "hidden" },
          {
            height: 0,
            opacity: 0,
            duration: 0.3,
            ease: "power2.inOut",
            onComplete: function () {
              detail.open = false;
              detail.classList.remove("is-closing");
              gsap.set(p, { clearProps: "all" });
              isClosing = false;
              if (window.ScrollTrigger) ScrollTrigger.refresh();
            }
          }
        );
      }
    });
  });

  if (hasGsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from("#faq h2", {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: "#faq", start: "top 88%" }
    });
    gsap.from("#faq .faq details", {
      y: 32,
      opacity: 0,
      duration: 0.85,
      stagger: 0.07,
      ease: "power3.out",
      scrollTrigger: { trigger: "#faq .faq", start: "top 88%" }
    });
    gsap.from("#faq .also", {
      y: 18,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: "#faq .also", start: "top 95%" }
    });
  }
})();
</script>
</body>
</html>
`;
}
for (const route of PRELAUNCH_ROUTES) {
  for (const l of C.LANGS) write(`${l === "en" ? "" : l + "/"}${routePath(route)}index.html`, routePage(l, route));
}

/* ================================================================== */
/* 3. sitemap.xml                                                      */
/* ================================================================== */
const INFO_CSS = `
.hero{max-width:820px}
.doc{border-top:1px solid var(--line)}
.doc-row{display:grid;grid-template-columns:56px minmax(0,300px) minmax(0,1fr);gap:8px 32px;padding:clamp(24px,3vw,36px) 0;border-bottom:1px solid var(--line)}
.doc-n{font-size:13px;font-weight:700;color:var(--gold-deep);padding-top:6px;font-variant-numeric:tabular-nums}
.doc-row h2{font-size:clamp(1.35rem,2.2vw,1.75rem);margin:0}
.doc-row p{margin:0;max-width:40em;color:var(--ink-2);font-size:16.5px;line-height:1.7}
.doc-row a{color:var(--gold-deep);text-underline-offset:3px}
.notify .ctas{margin-top:22px}
.foot-links{display:flex;flex-wrap:wrap;gap:6px 18px}
.foot-links a{color:var(--muted);text-decoration:none}
.foot-links a:hover{color:var(--ink)}
@media (max-width:860px){.doc-row{grid-template-columns:40px minmax(0,1fr)}.doc-row p{grid-column:2}}
@media (max-width:440px){.doc-row{grid-template-columns:minmax(0,1fr)}.doc-row p{grid-column:auto}.doc-n{padding-top:0}}
`;
for (const page of infoPages) {
  const title =page.title.includes("BookingPartner.lk") ? page.title : page.title + " | BookingPartner.lk";
  write(`${page.slug}/index.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${C.SITE}/${page.slug}/">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" type="image/png" sizes="192x192" href="/brand/bookingpartner-app-icon-192.png">
<link rel="apple-touch-icon" href="/brand/bookingpartner-app-icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fontLink}
<style>${ROUTE_CSS}${INFO_CSS}</style>
</head><body>
<!-- Generated by scripts/build-pages.mjs from scripts/prelaunch-info.mjs. Edit those, not this file. -->
<header class="top"><div class="wrap">
  <a class="brand" href="/"><img src="/brand/bookingpartner-logo-on-light.svg" alt="BookingPartner.lk" width="1972" height="260"></a>
  <div class="top-r"><a class="btn pri" href="/#early">${esc(T.en.navNotify)}</a></div>
</div></header>
<main class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">${esc(page.title)}</li></ol></nav>
  <section class="hero">
    <span class="eyebrow">${page.slug.startsWith("guides/") ? "Travel guide" : "BookingPartner.lk"}</span>
    <h1>${esc(page.title)}</h1>
    <p class="lede">${esc(page.description)}</p>
  </section>
  <div class="doc">
${page.sections.map(([heading, body], i) => `    <section class="doc-row"><span class="doc-n">${String(i + 1).padStart(2, "0")}</span><h2>${esc(heading)}</h2><p>${body}</p></section>`).join("\n")}
  </div>
  <section class="notify">
    <h2>Booking opens soon.</h2>
    <p>Leave your number on the home page and we'll send one SMS the day seats go on sale. No sign-up or password needed.</p>
    <div class="ctas"><a class="btn pri" href="/#early">${esc(T.en.navNotify)}</a><a class="btn alt" href="/#routes">See the first routes</a></div>
  </section>
</main>
<footer class="foot"><div class="wrap">
  <span>${esc(T.en.fCopy)}</span>
  <nav class="foot-links" aria-label="More pages"><a href="/">Home</a>${infoPages.filter((p) => p !== page).map((p) => `<a href="/${p.slug}/">${esc(p.title)}</a>`).join("")}</nav>
</div></footer>
</body></html>
`);
}
const group = (fn) => C.LANGS.map((l) => `  <url>
    <loc>${fn(l)}</loc>
${C.LANGS.map((x) => `    <xhtml:link rel="alternate" hreflang="${x}" href="${fn(x)}"/>`).join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${fn("en")}"/>
  </url>`).join("\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${group(homeUrl)}
${infoPages.map((page) => `  <url><loc>${C.SITE}/${page.slug}/</loc></url>`).join("\n")}
${PRELAUNCH_ROUTES.map((route) => group((l) => routeUrl(l, route))).join("\n")}
</urlset>
`);

/* ================================================================== */
/* 4. TRANSLATION-REVIEW.md (for the native-speaker check)            */
/* ================================================================== */
const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const rows = [];
const add = (area, key, get) => rows.push(`| ${area} | ${key} | ${C.LANGS.map((l) => cell(get(l))).join(" | ")} |`);
for (const key of Object.keys(T.en)) add("Home page", key, (l) => T[l][key]);
for (const key of Object.keys(C.ROUTE.en)) {
  const v = C.ROUTE.en[key];
  if (typeof v === "string") add("Route page", key, (l) => C.ROUTE[l][key]);
  else v.forEach((item, i) => {
    if (Array.isArray(item)) item.forEach((_, j) => add("Route page", `${key}[${i + 1}].${j === 0 ? "title" : "text"}`, (l) => C.ROUTE[l][key][i][j]));
    else add("Route page", `${key}[${i + 1}]`, (l) => C.ROUTE[l][key][i]);
  });
}
fs.writeFileSync(path.join(ROOT, "TRANSLATION-REVIEW.md"), `# Translation review: Sinhala and Tamil

Generated by \`npm run build:pages\` on ${today}. Every Sinhala and Tamil string on the site, next to the English.

**For the reviewer:** read each row. If the Sinhala or Tamil is wrong, unnatural, or not how people in the
Eastern Province would say it, write the better wording in the last column. Keep place names in the spelling
locals use. Search-friendly wording (how people actually type) matters more than formal grammar.

**After review:** home-page FAQ and route-page text live in \`scripts/seo-content.mjs\`; the rest of the home page
lives in the \`T\` dictionary inside \`index.html\`. Edit there, then run \`npm run build:pages\`.

| Area | Key | English | Sinhala | Tamil | Reviewer fix |
|---|---|---|---|---|---|
${rows.map((r) => r + "  |").join("\n")}
`);

console.log("Wrote:\n  " + written.join("\n  ") + "\n  TRANSLATION-REVIEW.md");
