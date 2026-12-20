'use strict';

// Builds public/index.html (English) and public/ms/index.html (Malay) from scripts/index.template.html.
// Run after changing the template or public/js/i18n.js: node scripts/build-pages.js

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://duitnow-qr-restorer.obulou.one';

const i18nSource = fs.readFileSync(path.join(ROOT, 'public/js/i18n.js'), 'utf8');
const start = i18nSource.indexOf('const STRINGS = ') + 'const STRINGS = '.length;
const end = i18nSource.indexOf('\n  };\n', start) + 4;
const STRINGS = new Function(`return ${i18nSource.slice(start, end)}`)();

const META = {
  en: {
    desc: 'Free online tool to restore blurry DuitNow QR codes into sharp, scannable QR images. Upload or photograph your QR. It is processed privately in your browser.',
    canonical: `${SITE}/`,
    ogLocale: 'en_MY',
    ogAlt: 'ms_MY',
    out: 'public/index.html',
  },
  ms: {
    desc: 'Alat percuma untuk memulihkan DuitNow QR yang kabur menjadi imej QR yang jelas dan boleh diimbas. Muat naik atau ambil gambar. Diproses dalam pelayar anda.',
    canonical: `${SITE}/ms/`,
    ogLocale: 'ms_MY',
    ogAlt: 'en_MY',
    out: 'public/ms/index.html',
  },
};

const FAQ_KEYS = [1, 2, 3, 4, 5, 6];

function esc(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function faqHtml() {
  return FAQ_KEYS.map((n) =>
    `<h3 class="h3" data-i18n="faq${n}q"></h3>\n      <p data-i18n="faq${n}a"></p>`
  ).join('\n      ');
}

function jsonLd(lang) {
  const s = STRINGS[lang];
  const meta = META[lang];
  const graph = [
    {
      '@type': 'WebApplication',
      '@id': `${SITE}/#app`,
      name: 'DuitNow QR Restorer',
      url: meta.canonical,
      description: meta.desc,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript',
      inLanguage: ['en', 'ms'],
      image: `${SITE}/og-image.jpg`,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'MYR' },
      featureList: [1, 2, 3, 4, 5].map((n) => s[`seoWhy${n}`]),
    },
    {
      '@type': 'FAQPage',
      '@id': `${meta.canonical}#faq`,
      inLanguage: lang,
      mainEntity: FAQ_KEYS.map((n) => ({
        '@type': 'Question',
        name: s[`faq${n}q`],
        acceptedAnswer: { '@type': 'Answer', text: s[`faq${n}a`] },
      })),
    },
    {
      '@type': 'HowTo',
      name: s.seoHowTitle,
      inLanguage: lang,
      step: [1, 2, 3].map((n) => ({ '@type': 'HowToStep', text: s[`step${n}`] })),
    },
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

const template = fs.readFileSync(path.join(__dirname, 'index.template.html'), 'utf8');

for (const lang of Object.keys(META)) {
  const s = STRINGS[lang];
  const meta = META[lang];
  let html = template
    .replace('{{FAQ}}', faqHtml())
    .replace(/\{\{LANG\}\}/g, lang)
    .replace(/\{\{TITLE\}\}/g, esc(s.pageTitle))
    .replace(/\{\{DESC\}\}/g, esc(meta.desc))
    .replace(/\{\{CANONICAL\}\}/g, meta.canonical)
    .replace(/\{\{OGLOCALE\}\}/g, meta.ogLocale)
    .replace(/\{\{OGALT\}\}/g, meta.ogAlt)
    .replace('{{JSONLD}}', jsonLd(lang).replace(/</g, '\\u003c'));

  html = html.replace(/(<[^>]*\sdata-i18n="([^"]+)"[^>]*>)([^<]*)(<)/g, (m, open, key, _text, close) =>
    s[key] === undefined ? m : `${open}${esc(s[key])}${close}`
  );
  html = html.replace(/(<[^>]*\sdata-i18n-placeholder="([^"]+)"[^>]*?)(\splaceholder="[^"]*")/g, (m, pre, key) =>
    s[key] === undefined ? m : `${pre} placeholder="${esc(s[key])}"`
  );

  const out = path.join(ROOT, meta.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('wrote', meta.out);
}
