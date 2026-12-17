// Runs after `vite build` and the SSR build (see package.json "build").
// Writes fully rendered HTML for every page in English and Korean
// (routes in src/routes.js, text in src/meta.js), each with its own title,
// description, canonical, hreflang, Open Graph and Twitter tags,
// plus a fresh dist/sitemap.xml.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://yoondev.com';
const LOCALES = { en: 'en_US', ko: 'ko_KR' };

const { render, META, ROUTES } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function headTags(page, lang) {
  const m = META[page][lang];
  const other = lang === 'en' ? 'ko' : 'en';
  const url = SITE + ROUTES[page][lang];
  const image = SITE + m.ogImage;
  return [
    `<meta name="description" content="${esc(m.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE}${ROUTES[page].en}" />`,
    `<link rel="alternate" hreflang="ko" href="${SITE}${ROUTES[page].ko}" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE}${ROUTES[page].en}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="CodeNomad" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.ogDescription)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${LOCALES[lang]}" />`,
    `<meta property="og:locale:alternate" content="${LOCALES[other]}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(m.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.ogDescription)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join('\n    ');
}

function replaceOnce(html, search, replacement, what) {
  const count = typeof search === 'string' ? html.split(search).length - 1 : (html.match(search) || []).length;
  if (count !== 1) throw new Error(`prerender: expected exactly one ${what} in index.html, found ${count}`);
  return html.replace(search, replacement);
}

let template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');

// Inline the (small) CSS bundle so first paint doesn't wait for another request.
const cssLink = template.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/);
if (cssLink) {
  const css = await fs.readFile(path.join(dist, cssLink[1]), 'utf8');
  template = template.replace(cssLink[0], `<style>${css}</style>`);
  console.log(`inlined ${cssLink[1]} (${(css.length / 1024).toFixed(1)} KB)`);
}

for (const page of Object.keys(ROUTES)) {
  for (const lang of ['en', 'ko']) {
    const route = ROUTES[page][lang];
    let html = template;
    html = replaceOnce(html, '<html lang="en">', `<html lang="${lang}">`, '<html lang>');
    html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(META[page][lang].title)}</title>`, '<title>');
    html = replaceOnce(html, '<!--app-head-->', headTags(page, lang), '<!--app-head--> marker');
    html = replaceOnce(html, '<div id="root"></div>', `<div id="root">${render(page, lang)}</div>`, 'empty #root');

    const file = path.join(route.replace(/^\//, ''), 'index.html');
    const out = path.join(dist, file);
    await fs.mkdir(path.dirname(out), { recursive: true });
    await fs.writeFile(out, html);
    console.log(`prerendered ${route} → dist/${file} (${(html.length / 1024).toFixed(1)} KB)`);
  }
}

const today = new Date().toISOString().slice(0, 10);
const urls = Object.values(ROUTES)
  .flatMap((r) =>
    ['en', 'ko'].map(
      (lang) => `  <url>
    <loc>${SITE}${r[lang]}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${r.en}" />
    <xhtml:link rel="alternate" hreflang="ko" href="${SITE}${r.ko}" />
  </url>`
    )
  )
  .join('\n');
await fs.writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
);
console.log(`sitemap.xml written (${Object.keys(ROUTES).length * 2} URLs, lastmod ${today})`);
