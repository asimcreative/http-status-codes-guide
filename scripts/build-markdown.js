// Build CHEATSHEET.md from data/http.json so the full text is readable
// (and searchable) on GitHub without JavaScript.
//
//   npm run build
//
// The test suite fails when CHEATSHEET.md is out of date.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { entryTitle, specText, specUrl } from '../js/entry.js';

const root = fileURLToPath(new URL('..', import.meta.url));
export const SITE_URL = 'https://asimcreative.github.io/http-status-codes-guide/';

const STATUS_NOTES = {
  deprecated: '**Deprecated.** Do not use it in new work.',
  unused: '**Unused.** The code is reserved and must not be sent.',
  obsoleted: '**Obsoleted** in the IANA registry.',
  unofficial: '**Unofficial.** Not in the IANA registry.',
};
const FENCE_LANG = { html: 'blade' };

// Heading anchors the way GitHub generates them.
export function githubSlug(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

// Escape Markdown outside `code spans`, which are kept as they are.
export function mdInline(text) {
  return String(text)
    .split(/(`[^`]+`)/g)
    .map((part) => (part.startsWith('`') && part.endsWith('`') && part.length > 2
      ? part
      : part.replace(/([\\*_[\]<>|])/g, '\\$1')))
    .join('');
}

function fence(code, lang) {
  const ticks = code.includes('```') ? '~~~~' : '```';
  return `${ticks}${FENCE_LANG[lang] ?? lang}\n${code}\n${ticks}`;
}

function bullets(title, items, lines) {
  if (!items?.length) return;
  lines.push(`**${title}**`, '');
  for (const item of items) lines.push(`- ${mdInline(item)}`);
  lines.push('');
}

function renderEntry(entry) {
  const lines = [`<a id="${entry.id}"></a>`, '', `### ${mdInline(entryTitle(entry))}`, ''];
  const url = specUrl(entry);
  const spec = url ? `[${specText(entry)}](${url})` : mdInline(specText(entry));
  lines.push(`<sub>${spec} · [permalink](${SITE_URL}#${entry.id})</sub>`, '');
  if (STATUS_NOTES[entry.status]) lines.push(STATUS_NOTES[entry.status], '');
  lines.push(mdInline(entry.summary), '');
  if (entry.aka?.length) lines.push(`Also known as: ${entry.aka.map(mdInline).join(', ')}.`, '');
  bullets('When to use', entry.when, lines);
  lines.push(fence(entry.example, entry.exampleLang ?? 'http'), '');
  bullets('REST APIs', entry.rest, lines);
  bullets('Laravel and PHP', entry.laravel, lines);
  if (entry.laravelCode) lines.push(fence(entry.laravelCode, entry.laravelLang ?? 'php'), '');
  if (entry.symfony) lines.push(`Constant: \`Response::${entry.symfony}\` (Symfony and Laravel)`, '');
  return lines.join('\n');
}

export function renderMarkdown(data) {
  const out = [];
  out.push(`# ${data.title}`, '');
  out.push(mdInline(data.description), '');
  out.push(`Searchable version with instant search, filters and copy buttons: **${SITE_URL}**`, '');
  out.push(`Sources: ${mdInline(data.sources)}`, '');
  out.push('> This file is built from `data/http.json` by `npm run build`. Edit the JSON, not this file.', '');

  out.push('## Quick reference', '');
  out.push('| Code | Name | In one line |', '| --- | --- | --- |');
  for (const category of data.categories) {
    for (const entry of data.entries.filter((e) => e.category === category.id)) {
      const flag = entry.status && entry.status !== 'standard' ? ` (${entry.status})` : '';
      out.push(`| [${entry.code}](#${entry.id}) | ${mdInline(entry.phrase)}${flag} | ${mdInline(entry.summary)} |`);
    }
  }
  out.push('');

  out.push('## Contents', '');
  for (const category of data.categories) {
    const count = data.entries.filter((e) => e.category === category.id).length;
    out.push(`- [${category.name}](#${githubSlug(category.name)}) (${count})`);
  }
  out.push('');

  for (const category of data.categories) {
    out.push(`## ${category.name}`, '');
    if (category.description) out.push(mdInline(category.description), '');
    for (const entry of data.entries.filter((e) => e.category === category.id)) {
      out.push(renderEntry(entry));
    }
  }

  out.push('---', '');
  out.push('Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev). Code: MIT. Content: CC BY 4.0.', '');
  return out.join('\n');
}

function main() {
  const data = JSON.parse(readFileSync(join(root, 'data', 'http.json'), 'utf8'));
  writeFileSync(join(root, 'CHEATSHEET.md'), renderMarkdown(data));
  console.log(`CHEATSHEET.md: ${data.entries.length} status codes in ${data.categories.length} sections.`);
}

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  main();
}
