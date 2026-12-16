import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, readText } from './helpers.js';
import { renderMarkdown, githubSlug, mdInline } from '../scripts/build-markdown.js';

const data = readJson('data/http.json');

test('CHEATSHEET.md is in sync with data/http.json (run npm run build)', () => {
  const onDisk = readText('CHEATSHEET.md').replace(/\r\n/g, '\n');
  assert.equal(onDisk, renderMarkdown(data));
});

test('every status code has an anchor, a heading and its example in the Markdown', () => {
  const md = readText('CHEATSHEET.md');
  for (const entry of data.entries) {
    assert.ok(md.includes(`<a id="${entry.id}"></a>`), entry.id);
    assert.ok(md.includes(`### ${entry.code} `), `${entry.id} heading`);
    assert.ok(md.includes(entry.example), `${entry.id} example`);
    assert.ok(md.includes(`| [${entry.code}](#${entry.id}) |`), `${entry.id} quick reference row`);
  }
});

test('githubSlug matches GitHub heading anchors', () => {
  assert.equal(githubSlug('4xx Client errors'), '4xx-client-errors');
  assert.equal(githubSlug('Unofficial codes'), 'unofficial-codes');
});

test('mdInline escapes Markdown and table pipes outside code spans only', () => {
  assert.equal(mdInline('a_b and `a_b`'), 'a\\_b and `a_b`');
  assert.equal(mdInline('a | b'), 'a \\| b');
  assert.equal(mdInline('a <b> c'), 'a \\<b\\> c');
});
