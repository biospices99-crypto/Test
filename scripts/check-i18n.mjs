import { readFileSync } from 'node:fs';

const load = (lang) => JSON.parse(readFileSync(new URL(`../src/i18n/${lang}.json`, import.meta.url), 'utf8'));

function keys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

const en = new Set(keys(load('en')));
const ar = new Set(keys(load('ar')));
const missingInAr = [...en].filter((k) => !ar.has(k));
const missingInEn = [...ar].filter((k) => !en.has(k));

if (missingInAr.length || missingInEn.length) {
  if (missingInAr.length) console.error('Missing in ar.json:\n  ' + missingInAr.join('\n  '));
  if (missingInEn.length) console.error('Missing in en.json:\n  ' + missingInEn.join('\n  '));
  process.exit(1);
}
console.log(`i18n OK: ${en.size} keys in both languages`);
