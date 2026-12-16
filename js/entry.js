// Everything specific to the HTTP status codes guide: where the data lives,
// which fields are searched and how one status code is rendered.

export const DATA_URL = 'data/http.json';
export const THEME_KEY = 'httpcodes-theme';
export const NOUN = 'status codes';

const STATUS_LABELS = {
  deprecated: { text: 'Deprecated', title: 'Do not use in new work' },
  unused: { text: 'Unused', title: 'Reserved: must not be sent' },
  obsoleted: { text: 'Obsoleted', title: 'Marked obsoleted in the IANA registry' },
  unofficial: { text: 'Unofficial', title: 'Not in the IANA registry' },
};

const CODE_LABELS = { php: 'php', bash: 'shell', html: 'blade', nginx: 'nginx', http: 'http', text: 'text' };
// Languages the highlighter does not know are shown as plain text.
const HIGHLIGHT_AS = { nginx: 'bash', html: 'text' };

export const SEARCH_FIELDS = [
  { name: 'title', weight: 10, get: (e) => entryTitle(e) },
  { name: 'code', weight: 12, get: (e) => String(e.code) },
  { name: 'aka', weight: 8, get: (e) => e.aka ?? [] },
  { name: 'tags', weight: 6, get: (e) => e.tags ?? [] },
  { name: 'summary', weight: 3, get: (e) => e.summary },
  { name: 'when', weight: 2, get: (e) => e.when },
  { name: 'laravel', weight: 1.5, get: (e) => [...e.laravel, e.laravelCode ?? '', e.symfony ?? ''] },
  { name: 'rest', weight: 1.5, get: (e) => e.rest },
  { name: 'example', weight: 1, get: (e) => e.example },
];

export function entryTitle(entry) {
  return `${entry.code} ${entry.phrase}`;
}

/** Link to the defining RFC (and section, when known), or null for vendor codes. */
export function specUrl(entry) {
  const match = /^RFC (\d+)$/.exec(entry.spec);
  if (!match) return null;
  return `https://www.rfc-editor.org/rfc/rfc${match[1]}.html${entry.section ? `#section-${entry.section}` : ''}`;
}

export function specText(entry) {
  return entry.section ? `${entry.spec}, section ${entry.section}` : entry.spec;
}

export function entryBadges(entry) {
  const badges = [];
  const status = STATUS_LABELS[entry.status];
  if (status) badges.push({ ...status, kind: 'warn' });
  badges.push({ text: entry.spec, title: specUrl(entry) ? `Defined in ${specText(entry)}` : `Used by ${entry.spec}`, kind: 'muted' });
  return badges;
}

function list(title, items, ctx) {
  if (!items?.length) return '';
  return `<div class="detail"><h4>${title}</h4><ul>${items.map((item) => `<li>${ctx.inline(item)}</li>`).join('')}</ul></div>`;
}

export function renderBody(entry, ctx) {
  let html = `<p class="summary">${ctx.inline(entry.summary)}</p>`;
  if (entry.aka?.length) {
    html += `<p class="meta-line">Also known as: ${entry.aka.map((name) => ctx.inline(name)).join(', ')}</p>`;
  }
  html += list('When to use', entry.when, ctx);

  const exampleLang = entry.exampleLang ?? 'http';
  html += ctx.code(entry.example, { lang: HIGHLIGHT_AS[exampleLang] ?? exampleLang, label: `example (${CODE_LABELS[exampleLang] ?? exampleLang})` });

  html += list('REST APIs', entry.rest, ctx);
  html += list('Laravel and PHP', entry.laravel, ctx);
  if (entry.laravelCode) {
    const lang = entry.laravelLang ?? 'php';
    html += ctx.code(entry.laravelCode, { lang: HIGHLIGHT_AS[lang] ?? lang, label: CODE_LABELS[lang] ?? lang });
  }
  if (entry.symfony) {
    html += `<p class="meta-line">Constant: ${ctx.inline(`\`Response::${entry.symfony}\``)} (Symfony and Laravel)</p>`;
  }
  const url = specUrl(entry);
  if (url) {
    html += `<p class="meta-line">Spec: <a href="${ctx.escape(url)}" rel="noopener">${ctx.escape(specText(entry))}</a></p>`;
  }
  return html;
}
