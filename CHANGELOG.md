# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Security

- `npm start` listened on all network interfaces and served every file in the folder, so anyone on the same network could read the repository, `.git` included. It now listens on `127.0.0.1` (`HOST=0.0.0.0` opts in to network access) and never serves paths with a dot segment. New tests cover both.

## 1.0.2 - 2026-12-21

### Added

- Test: the examples for 101, 206, 301, 302, 303, 307, 308, 401, 405, 407, 416 and 426 must show the response header RFC 9110 requires or expects with that status (`Upgrade`, `Content-Range`, `Location`, `WWW-Authenticate`, `Allow`, `Proxy-Authenticate`), so an edit to the data cannot quietly teach an incomplete response.

### Fixed

- The offline service worker deleted every cache on the origin when it activated, including the offline copies of other projects on the same `github.io` host. It now removes only old caches of this guide.
- 419: Laravel 13 replaced `validateCsrfTokens()` with `preventRequestForgery()` and skips the token check when the browser sends `Sec-Fetch-Site: same-origin`. The card described only the older behaviour. Checked against the Laravel 13.48 source.
- 524: Cloudflare's default timeout is 125 seconds, not 100.

## 1.0.1 - 2026-12-16

### Fixed

- The README, the page, its meta tags, `package.json` and the generated CHEATSHEET.md said "every standard HTTP status code". The guide has 73 codes: the 63 in the IANA registry from 100 to 511 (all except the temporary 104) and 10 common unofficial ones. The wording now gives those numbers, and a test keeps the data description in line with the entries.
- `package.json` licence is now `(MIT AND CC-BY-4.0)`, matching LICENSE (code) and LICENSE-CONTENT (guide content).

## 1.0.0 - 2026-12-16

### Added

- 73 status codes: every code in the IANA registry from 100 to 511 (except the temporary 104 registration), plus Laravel's 419, nginx's 444 and 499, and Cloudflare's 520 to 526, marked as unofficial.
- For each code: what it means, when to use it, a raw HTTP example, REST API advice, Laravel and PHP notes, the Symfony/Laravel `Response::HTTP_*` constant and a link to the defining RFC section.
- Laravel exception-to-status mappings and middleware behaviour checked against the Laravel 13 framework source.
- Instant search by code, name or topic, class filters with live counts, copy buttons, deep links (`#429`) and shareable search URLs (`?q=redirect&cat=3xx`).
- Keyboard shortcuts: `/` to search, `Esc` to clear, `Enter` to jump to the first result.
- Dark and light themes, responsive layout, print styles and an offline cache for repeat visits.
- `CHEATSHEET.md`, a plain Markdown version with a quick reference table, built from `data/http.json`.
- `npm test` suites for the data shape, unique ids, IANA coverage, search, highlighter, Markdown sync and page SEO basics.
