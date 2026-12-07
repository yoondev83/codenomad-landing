// Runs after `vite build` and the SSR build (see package.json "build").
// Writes fully rendered HTML for English (dist/index.html) and Korean
// (dist/ko/index.html), each with its own title, description, canonical,
// hreflang, Open Graph and Twitter tags, plus a fresh dist/sitemap.xml.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://yoondev.com';

const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

const PAGES = {
  en: {
    path: '/',
    file: 'index.html',
    locale: 'en_US',
    title: 'CodeNomad | Yoonsuk Chang — Salesforce developer',
    description:
      "CodeNomad is Salesforce developer Yoonsuk Chang's one-person business: Salesforce design and build, system integration, data migration and automation, in Korean or English.",
    ogDescription:
      'I design your Salesforce project and build it myself. Salesforce design, integration, migration and automation, in Korean or English.',
    ogImage: '/og-en.png',
    ogImageAlt: 'CodeNomad — I design your Salesforce project and build it myself.',
  },
  ko: {
    path: '/ko/',
    file: 'ko/index.html',
    locale: 'ko_KR',
    title: 'CodeNomad | 장윤석 — 세일즈포스 개발자',
    description:
      '세일즈포스 개발자 장윤석의 1인 기업 CodeNomad입니다. 세일즈포스 설계·구축, 시스템 연동, 데이터 이관, 자동화를 한국어와 영어로 진행합니다.',
    ogDescription: '세일즈포스 프로젝트, 설계부터 개발까지 직접 합니다. 설계·구축, 시스템 연동, 이관, 자동화.',
    ogImage: '/og-ko.png',
    ogImageAlt: 'CodeNomad — 세일즈포스 프로젝트, 설계부터 개발까지 직접 합니다.',
  },
};

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function headTags(lang) {
  const p = PAGES[lang];
  const other = lang === 'en' ? 'ko' : 'en';
  const url = SITE + p.path;
  const image = SITE + p.ogImage;
  return [
    `<meta name="description" content="${esc(p.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE}/" />`,
    `<link rel="alternate" hreflang="ko" href="${SITE}/ko/" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="CodeNomad" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.ogDescription)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${p.locale}" />`,
    `<meta property="og:locale:alternate" content="${PAGES[other].locale}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(p.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(p.title)}" />`,
    `<meta name="twitter:description" content="${esc(p.ogDescription)}" />`,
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

for (const lang of Object.keys(PAGES)) {
  const p = PAGES[lang];
  let html = template;
  html = replaceOnce(html, '<html lang="en">', `<html lang="${lang}">`, '<html lang>');
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(p.title)}</title>`, '<title>');
  html = replaceOnce(html, '<!--app-head-->', headTags(lang), '<!--app-head--> marker');
  html = replaceOnce(html, '<div id="root"></div>', `<div id="root">${render(lang)}</div>`, 'empty #root');

  const out = path.join(dist, p.file);
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, html);
  console.log(`prerendered ${p.path} → dist/${p.file} (${(html.length / 1024).toFixed(1)} KB)`);
}

const today = new Date().toISOString().slice(0, 10);
const urls = Object.values(PAGES)
  .map(
    (p) => `  <url>
    <loc>${SITE}${p.path}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/" />
    <xhtml:link rel="alternate" hreflang="ko" href="${SITE}/ko/" />
  </url>`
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
console.log(`sitemap.xml written (lastmod ${today})`);
