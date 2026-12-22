# HTTP Status Codes Guide: meaning, examples, REST and Laravel notes

HTTP Status Codes Guide is a free, open-source reference for web and API developers that explains which HTTP status code to send: 73 codes, each with what it means, when to use it, an example response, advice for REST APIs and notes for Laravel and PHP. It is built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Live demo: https://asimcreative.github.io/http-status-codes-guide/** · Run it locally: `git clone https://github.com/asimcreative/http-status-codes-guide.git && cd http-status-codes-guide && npm start`

[![CI](https://github.com/asimcreative/http-status-codes-guide/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/http-status-codes-guide/actions/workflows/ci.yml)

![HTTP Status Codes Guide: search box, category filters and status code cards with examples](docs/screenshot.png)

The 73 codes are the 63 registered with IANA from 100 to 511 (all except the temporary 104) plus common unofficial codes you meet in logs and error pages (Laravel's 419, nginx's 444 and 499, Cloudflare's 520 to 526), which are clearly marked. Instant search, works offline, no tracking.

Prefer plain text? The whole guide, with a one-line quick reference table, is also in [CHEATSHEET.md](CHEATSHEET.md).

## Features

- **Answers "which code should I send?"** Each card says when to use the code and when a neighbour fits better: `401` vs `403`, `400` vs `422`, `301` vs `308`, `502` vs `504`.
- **Real examples.** Every card has a raw HTTP exchange with the headers that matter (`Location`, `Retry-After`, `Allow`, `WWW-Authenticate`, `Content-Range`, `ETag`).
- **Laravel notes you can trust.** Exception-to-status mappings, middleware behaviour, messages and helper names were checked against the Laravel framework source (Laravel 13). Where Laravel does nothing special, the card says so instead of guessing. Each code also lists its Symfony/Laravel `Response::HTTP_*` constant.
- **Honest about status.** Deprecated (`102`, `305`), unused (`306`, `418`), obsoleted (`510`) and unofficial codes are badged, and each standard code links to its section of the RFC.
- **Fast to use.** Type `404`, `rate limit`, `csrf` or `timeout`; press <kbd>/</kbd> to focus search, filter by class, copy any example and link straight to a code (`#429`).
- **No build step, no dependencies.** Plain HTML, CSS and ES modules. Nothing loads from a CDN.

## Contents

| Section | Codes |
| --- | --- |
| 1xx Informational | 100, 101, 102, 103 |
| 2xx Success | 200, 201, 202, 203, 204, 205, 206, 207, 208, 226 |
| 3xx Redirection | 300, 301, 302, 303, 304, 305, 306, 307, 308 |
| 4xx Client errors | 400 to 418, 421, 422, 423, 424, 425, 426, 428, 429, 431, 451 |
| 5xx Server errors | 500, 501, 502, 503, 504, 505, 506, 507, 508, 510, 511 |
| Unofficial codes | 419 (Laravel), 444 and 499 (nginx), 520 to 526 (Cloudflare) |

That is every code in the [IANA HTTP Status Code Registry](https://www.iana.org/assignments/http-status-codes/) except `104 Upload Resumption Supported`, which was only a temporary registration while the resumable uploads draft is in progress.

## FAQ

### What is the difference between 401 and 403?

`401 Unauthorized` means the request has no valid credentials: log in or send a valid token and try again. `403 Forbidden` means the server knows who you are and still refuses, so logging in again will not help.

### Should an API return 400 or 422 for validation errors?

Return `422` when the request is well-formed but the data fails validation, such as a missing field or a bad email. Return `400` when the body cannot even be parsed, such as malformed JSON.

### What is the 419 status code in Laravel?

`419` is Laravel's own, unofficial code for a failed CSRF check: the form's token is missing or no longer matches the session. Browser requests see Laravel's "Page Expired" error page.

### Which status codes does the guide cover?

All 63 codes in the IANA registry from 100 to 511 except the temporary `104`, plus 10 common unofficial codes: `419` (Laravel), `444` and `499` (nginx) and `520` to `526` (Cloudflare).

### Is it free, and does it work offline?

Yes. The code is MIT licensed and the content is CC BY 4.0. After the first visit a service worker keeps a copy of the page and data, so it also works offline. There is no tracking and nothing loads from a CDN.

## Run locally

Requires Node.js 22+.

```bash
git clone https://github.com/asimcreative/http-status-codes-guide.git
cd http-status-codes-guide
npm start          # http://127.0.0.1:8080
```

Browsers block ES modules and `fetch()` on `file://` URLs, so open the page through `npm start` (or any static server, e.g. `php -S localhost:8080`) rather than double-clicking `index.html`.

| Command | What it does |
| --- | --- |
| `npm start` | Serve the site locally with a tiny zero-dependency Node server (`PORT` to change the port; it listens on `127.0.0.1` only, `HOST=0.0.0.0` opens it to your network) |
| `npm test` | Check the data shape, unique ids, coverage of the IANA registry, search and highlighter, and that `CHEATSHEET.md` is in sync |
| `npm run build` | Regenerate `CHEATSHEET.md` from `data/http.json` |

## Project layout

```
index.html            page shell and SEO tags
css/styles.css        dark and light themes
js/app.js             rendering, filters, copy buttons, deep links, keyboard shortcuts
js/search.js          search and text helpers (pure, unit tested)
js/highlight.js       tiny syntax highlighter for HTTP, JSON, PHP and shell
js/entry.js           how a status code is searched and rendered
data/http.json        all content: the single source of truth
CHEATSHEET.md         Markdown version, built from the JSON
scripts/              local server and Markdown builder
tests/                node:test suites
sw.js                 offline cache for repeat visits
docs/screenshot.png   preview image for the README and social cards
```

## Contributing

Corrections are very welcome, especially with a link to the spec or the framework source.

1. Edit `data/http.json`. Each entry has `id` (the code as a string), `code`, `phrase`, `category` (`1xx` to `5xx` or `unofficial`), `status` (`standard`, `deprecated`, `unused`, `obsoleted` or `unofficial`), `spec` and optional `section`, `summary`, `when`, `example`, `rest`, `laravel`, and optional `aka`, `laravelCode`, `symfony` and `tags`.
2. Keep Laravel notes to behaviour you can point to in the framework source. If Laravel does nothing special for a code, say that.
3. Run `npm run build` to refresh `CHEATSHEET.md`, then `npm test`.
4. Open a pull request explaining what changed and why.

## License

Code is released under the [MIT License](LICENSE). The guide content (`data/http.json` and `CHEATSHEET.md`) is licensed under [CC BY 4.0](LICENSE-CONTENT).

This project is not affiliated with the IETF, IANA, Laravel, Symfony, nginx or Cloudflare.

---

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
