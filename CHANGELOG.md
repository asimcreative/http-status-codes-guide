# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## 1.0.1 - 2026-12-16

### Fixed

- The README, the page, its meta tags, `package.json` and the generated
  CHEATSHEET.md said "every standard HTTP status code". The guide has 73
  codes: the 63 in the IANA registry from 100 to 511 (all except the
  temporary 104) and 10 common unofficial ones. The wording now gives those
  numbers, and a test keeps the data description in line with the entries.
- `package.json` licence is now `(MIT AND CC-BY-4.0)`, matching LICENSE (code)
  and LICENSE-CONTENT (guide content).

## 1.0.0 - 2026-12-16

### Added

- 73 status codes: every code in the IANA registry from 100 to 511 (except
  the temporary 104 registration), plus Laravel's 419, nginx's 444 and 499,
  and Cloudflare's 520 to 526, marked as unofficial.
- For each code: what it means, when to use it, a raw HTTP example, REST API
  advice, Laravel and PHP notes, the Symfony/Laravel `Response::HTTP_*`
  constant and a link to the defining RFC section.
- Laravel exception-to-status mappings and middleware behaviour checked
  against the Laravel 13 framework source.
- Instant search by code, name or topic, class filters with live counts,
  copy buttons, deep links (`#429`) and shareable search URLs
  (`?q=redirect&cat=3xx`).
- Keyboard shortcuts: `/` to search, `Esc` to clear, `Enter` to jump to the
  first result.
- Dark and light themes, responsive layout, print styles and an offline cache
  for repeat visits.
- `CHEATSHEET.md`, a plain Markdown version with a quick reference table,
  built from `data/http.json`.
- `npm test` suites for the data shape, unique ids, IANA coverage, search,
  highlighter, Markdown sync and page SEO basics.
