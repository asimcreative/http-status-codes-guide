import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, plain } from './helpers.js';
import { highlight } from '../js/highlight.js';
import { SEARCH_FIELDS, entryTitle, specUrl } from '../js/entry.js';
import { createIndex, search } from '../js/search.js';

const data = readJson('data/http.json');
const STATUSES = ['standard', 'deprecated', 'unused', 'obsoleted', 'unofficial'];
const LANGS = ['http', 'text', 'nginx'];
const CODE_LANGS = ['php', 'bash', 'html'];
const STRING_LISTS = ['when', 'rest', 'laravel', 'tags', 'aka'];

// Every code in the IANA registry from 100 to 511, except 104 (a temporary
// registration at the time of writing).
const IANA = [
  100, 101, 102, 103,
  200, 201, 202, 203, 204, 205, 206, 207, 208, 226,
  300, 301, 302, 303, 304, 305, 306, 307, 308,
  400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416, 417, 418,
  421, 422, 423, 424, 425, 426, 428, 429, 431, 451,
  500, 501, 502, 503, 504, 505, 506, 507, 508, 510, 511,
];

test('top level shape', () => {
  for (const key of ['title', 'description', 'sources']) assert.equal(typeof data[key], 'string', key);
  assert.ok(Array.isArray(data.categories) && data.categories.length > 0);
  assert.ok(Array.isArray(data.entries) && data.entries.length > 0);
});

test('categories have unique ids, names and at least one entry', () => {
  const ids = new Set();
  for (const category of data.categories) {
    assert.match(category.id, /^[a-z0-9]+$/, category.id);
    assert.ok(!ids.has(category.id), `duplicate category ${category.id}`);
    ids.add(category.id);
    assert.ok(category.name.trim(), `${category.id} name`);
    assert.ok(data.entries.some((e) => e.category === category.id), `${category.id} is empty`);
  }
});

test('ids and codes are unique, and the id is the code', () => {
  const ids = new Set();
  for (const e of data.entries) {
    assert.ok(Number.isInteger(e.code) && e.code >= 100 && e.code <= 599, `${e.id}: code ${e.code}`);
    assert.equal(e.id, String(e.code));
    assert.ok(!ids.has(e.id), `duplicate id ${e.id}`);
    ids.add(e.id);
  }
});

test('every registered code from 100 to 511 is covered', () => {
  const codes = new Set(data.entries.map((e) => e.code));
  for (const code of IANA) assert.ok(codes.has(code), `missing ${code}`);
  const registered = data.entries.filter((e) => e.status !== 'unofficial').map((e) => e.code);
  assert.deepEqual([...registered].sort(), [...IANA].sort(), 'non-registered code not marked unofficial');
});

test('the description states the real number of codes instead of claiming every code', () => {
  const unofficial = data.entries.filter((e) => e.status === 'unofficial').length;
  const registered = data.entries.length - unofficial;
  assert.doesNotMatch(data.description, /\bevery\b/i);
  assert.match(data.description, new RegExp(`^${data.entries.length} HTTP status codes`));
  assert.match(data.description, new RegExp(`the ${registered} in the IANA registry`));
  assert.match(data.description, new RegExp(`${unofficial} common unofficial`));
});

test('standard codes sit in their class, unofficial ones in their own section', () => {
  for (const e of data.entries) {
    if (e.status === 'unofficial') assert.equal(e.category, 'unofficial', e.id);
    else assert.equal(e.category, `${String(e.code)[0]}xx`, e.id);
  }
});

test('codes are listed in order within each section', () => {
  for (const category of data.categories) {
    const codes = data.entries.filter((e) => e.category === category.id).map((e) => e.code);
    assert.deepEqual(codes, [...codes].sort((a, b) => a - b), category.id);
  }
});

test('every entry has the required fields with the right types', () => {
  const allowed = new Set(['id', 'code', 'phrase', 'category', 'status', 'spec', 'section', 'aka', 'summary', 'when',
    'example', 'exampleLang', 'rest', 'laravel', 'laravelCode', 'laravelLang', 'symfony', 'tags']);
  for (const e of data.entries) {
    for (const key of Object.keys(e)) assert.ok(allowed.has(key), `${e.id}: unknown key ${key}`);
    for (const key of ['phrase', 'spec', 'summary', 'example']) {
      assert.equal(typeof e[key], 'string', `${e.id}.${key}`);
      assert.ok(e[key].trim(), `${e.id}.${key} is empty`);
    }
    assert.ok(STATUSES.includes(e.status), `${e.id}: status ${e.status}`);
    for (const key of ['when', 'rest', 'laravel', 'tags']) assert.ok(Array.isArray(e[key]) && e[key].length > 0, `${e.id}.${key}`);
    for (const key of STRING_LISTS) {
      for (const item of e[key] ?? []) assert.ok(typeof item === 'string' && item.trim(), `${e.id}.${key} item`);
    }
    if (e.section !== undefined) assert.match(e.section, /^\d+(\.\d+)*$/, `${e.id}.section`);
    if (e.exampleLang !== undefined) assert.ok(LANGS.includes(e.exampleLang), `${e.id}.exampleLang`);
    if (e.laravelLang !== undefined) assert.ok(CODE_LANGS.includes(e.laravelLang), `${e.id}.laravelLang`);
    if (e.laravelLang !== undefined) assert.ok(e.laravelCode, `${e.id}: laravelLang without laravelCode`);
    if (e.symfony !== undefined) assert.match(e.symfony, /^HTTP_[A-Z_]+$/, `${e.id}.symfony`);
  }
});

test('specs: RFC entries link to the RFC, vendor codes do not', () => {
  for (const e of data.entries) {
    if (e.status === 'unofficial') {
      assert.equal(specUrl(e), null, e.id);
      assert.equal(e.symfony, undefined, `${e.id}: Symfony has no constant for unofficial codes`);
    } else {
      assert.match(e.spec, /^RFC \d+$/, e.id);
      assert.ok(e.symfony, `${e.id}: missing Symfony constant`);
    }
  }
  assert.equal(specUrl(data.entries.find((e) => e.id === '404')), 'https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5');
});

test('HTTP examples use the right status line', () => {
  for (const e of data.entries) {
    if ((e.exampleLang ?? 'http') !== 'http' || !/^HTTP\/[\d.]+ \d{3}/m.test(e.example)) continue;
    const codes = [...e.example.matchAll(/^HTTP\/[\d.]+ (\d{3})/gm)].map((m) => Number(m[1]));
    assert.ok(codes.includes(e.code), `${e.id}: example never shows ${e.code}`);
  }
});

// Response headers RFC 9110 requires (MUST) or expects (SHOULD) with these
// codes. The examples teach the status, so they should show the header too.
const REQUIRED_HEADERS = {
  101: 'Upgrade',
  206: 'Content-Range',
  301: 'Location',
  302: 'Location',
  303: 'Location',
  307: 'Location',
  308: 'Location',
  401: 'WWW-Authenticate',
  405: 'Allow',
  407: 'Proxy-Authenticate',
  416: 'Content-Range',
  426: 'Upgrade',
};

test('examples include the headers the spec requires for their status', () => {
  for (const [code, header] of Object.entries(REQUIRED_HEADERS)) {
    const e = data.entries.find((entry) => entry.code === Number(code));
    assert.ok(e, `no entry for ${code}`);
    const start = e.example.search(new RegExp(`^HTTP/[\\d.]+ ${code}\\b`, 'm'));
    assert.ok(start !== -1, `${code}: example has no ${code} status line`);
    // The response head ends at the first blank line after the status line.
    const head = e.example.slice(start).split('\n\n')[0];
    assert.match(head, new RegExp(`^${header}:`, 'mi'), `${code}: example response has no ${header} header`);
  }
});

test('text is tidy: no tabs, trailing spaces or blank edges', () => {
  for (const e of data.entries) {
    for (const key of ['example', 'laravelCode', 'summary']) {
      if (e[key] === undefined) continue;
      assert.ok(!e[key].includes('\t'), `${e.id}.${key}: use spaces`);
      assert.ok(!/[ \t]+$/m.test(e[key]), `${e.id}.${key}: trailing whitespace`);
      assert.equal(e[key], e[key].trim(), `${e.id}.${key}: blank edges`);
    }
  }
});

test('highlighting round-trips every example and code sample', () => {
  for (const e of data.entries) {
    assert.equal(plain(highlight(e.example, 'http')), e.example, e.id);
    if (e.laravelCode) assert.equal(plain(highlight(e.laravelCode, 'php')), e.laravelCode, `${e.id} code`);
  }
});

test('search fields return text for every entry', () => {
  for (const e of data.entries) {
    for (const field of SEARCH_FIELDS) {
      const value = field.get(e);
      assert.ok(typeof value === 'string' || Array.isArray(value), `${e.id}.${field.name}`);
    }
  }
});

test('typing a code or a phrase finds that status first', () => {
  const index = createIndex(data.entries, SEARCH_FIELDS);
  const first = (query) => search(index, query)[0]?.entry.id;
  assert.equal(first('404'), '404');
  assert.equal(first('422'), '422');
  assert.equal(first('too many requests'), '429');
  assert.equal(first('payload too large'), '413');
  assert.equal(first('csrf'), '419');
  assert.equal(first('teapot'), '418');
  assert.equal(entryTitle(data.entries.find((e) => e.id === '201')), '201 Created');
});
