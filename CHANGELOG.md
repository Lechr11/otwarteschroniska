# Changelog

All notable changes to this dataset will be documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] (2026-12-24)

### Breaking
- Breaking change: all API endpoints (`shelters.json`, `shelters/{wojewodztwo}.json`, `shelters/by-id/{id}.json`) now include records with status `closed`, `merged` and `unknown`; an app that shows operating shelters must filter by `status === "active"`, and a `merged` record points to its current entry in `merged_into`.

### Added
- 234 records (`total_shelters` counts all records): 212 active (this also includes small shelters and organisations), 10 closed, 3 merged, 9 unknown
- Schema v2.0: `status` and `merged_into` are now published
- New fields: `typ` (`schronisko` / `przytulisko` / `organizacja`), `aliases`, `podmiot_prowadzacy`, `powiat`, `gmina`, `facebook`, `instagram`, `godziny_otwarcia`, `weryfikacja_data`, `confidence`, `single_source`, `manual_review_recommended`, `data_source_type`, `discovered_via`, `license`, `telefon_interwencyjny`, `vet_id`, `potwierdzenie`, `pochodzenie`, `geo_zrodlo`, `geo_dokladnosc`, `adopcje_url`, `wolontariat_url`, `wsparcie_url`, `krs`, `gminy_obslugiwane`, `strona_stan`
- The `kategorie_zwierzat` field is postponed to the next version: its values have no source
- `pochodzenie`: source label, URL (may be `null`) and date, only for fields whose source is known; missing key = source not described
- Coordinates from GUGiK (PRG register, UUG service) and partly from OpenStreetMap, with `geo_zrodlo` on every point. Attribution: "Współrzędne: Główny Urząd Geodezji i Kartografii (Państwowy Rejestr Granic, usługa UUG), przeliczone na WGS 84; część punktów: © OpenStreetMap contributors, dane na licencji ODbL, https://www.openstreetmap.org/copyright". The CC-BY 4.0 licence of this dataset does not change the ODbL terms that apply to points with geo_zrodlo "osm".

### Changed
- `data_quality_score` now means the share of filled contact and address fields (`adres`, `kod_pocztowy`, `miasto`, `telefon`, `email`, `www`), not confidence

### Upcoming
- The next version will fix 3 IDs that contain non-ASCII characters (the change will be listed here)

## [1.0.0] (2026-04-30)

### Added
- Initial release: 127 animal shelters from 16 voivodeships
- Schema v1.0 (Polish field names, EN documentation in schema.json + types.d.ts)
- 5 API endpoints: `/manifest`, `/shelters`, `/shelters/[wojewodztwo]`, `/shelters/by-id/[slug]`, `/schema`
- License: CC-BY 4.0 (data) + MIT (code)
- Hosting: Vercel hobby + GitHub public repo
- Live playground on landing page
- Docs: schema, quality, changelog

### Coverage (v1.0)
- Phone: ~99%
- Address: 100% (Phase 1 hard gate)
- Website: ~44%
- Email: ~15%
- Geo coordinates: ~17%

### Known issues (carried over from Phase 1 scraper)
- 3 IDs contain Polish diacritics or cyrillic chars (slugifier bug, fix in Phase 2.5)
- 7 WWW entries lack `https://` schema prefix (fix in Phase 2.5)
- `data_quality_score` is float 0.0-1.0 (not 1-6 integer as initially planned)

### Future
See `/docs/changelog/` roadmap section.
