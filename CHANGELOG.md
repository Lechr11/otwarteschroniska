# Changelog

All notable changes to this dataset will be documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

**Versioning rule:** The address `/api/v1/` stays the same. Every change that is not compatible with the previous version is announced in this changelog at least 30 days in advance. The data is updated about once a quarter; the home page and the manifest give the date.

**Zasada wersji:** Adres `/api/v1/` zostaje stały. Zapowiedź zmiany niezgodnej z poprzednią wersją pojawia się w historii zmian co najmniej 30 dni wcześniej. Dane są aktualizowane mniej więcej raz na kwartał; datę podaje strona główna i manifest.

## [2.1.0] (2026-12-26)

### Added
- 9 new records: 243 in total, 221 active (this also includes small shelters and organisations), 10 closed, 3 merged, 9 unknown
- 19 new fields: `kategorie_zwierzat`, `czip_przed_adopcja`, `kastracja`, `adopcja_kroki`, `adopcja_od_wieku`, `adopcja_oplata`, `adopcja_wirtualna`, `dom_tymczasowy`, `spacery`, `wolontariat_od_wieku`, `wizyta_po_umowieniu`, `potrzeby`, `krs_dotyczy`, `krs_cel`, `rok_zalozenia`, `telefon_adopcje`, `ankieta_url`, `regulamin_url`, `opis`. Empty = the information is missing, never "no". `kategorie_zwierzat` is published only where its source is known
- `/api/v1/gminy.json`: which shelter the animal care programme of each of 2479 municipalities names. Source: [wetmapa.pl](https://wetmapa.pl/programy-gmin) (CC BY 4.0)
- `/api/v1/shelters.geojson` (map) and `/api/v1/shelters.csv` (spreadsheet)
- `manifest.json`: new endpoints, `total_gminy` and `attribution` (coordinates with ODbL, wetmapa.pl)

### Changed
- 3 `id` values now use ASCII characters only. If you stored a former `id`, look it up in `aliases`; `/api/v1/shelters/by-id/{former id}.json` still works and returns the record with its new `id`:
  - `przemysl-arka-sybiraków-34` → `przemysl-arka-sybirakow-34`
  - `inowroclaw-torунska-165a` → `inowroclaw-torunska-165a`
  - `ostrow-mazowiecka-bakówka` → `ostrow-mazowiecka-bakowka`
- 23 `miasto` values corrected. The field held the post office town or the municipality instead of the place where the shelter is:
  - `boguszyce-male-24r`: Rawa Mazowiecka → Boguszyce Małe
  - `ciemniewo-16`: Sochocin → Ciemniewo
  - `gozd-10`: Kłoczew → Gózd
  - `ilza-bialka-47`: Iłża → Białka
  - `kosmidry-49`: Gołdap → Kośmidry
  - `kunow-janik-borowska-1`: Kunów → Janik
  - `kutno-przyjaciel-kotliska-13`: Kutno → Kotliska
  - `legionowo-jozefow-struzanska-15`: Legionowo → Józefów
  - `lubajny-2c`: Ostróda → Lubajny
  - `lubartow-nowodwor`: Lubartów → Nowodwór
  - `luzino-otoz-dabrowka-hermanowska-24`: Luzino → Dąbrówka
  - `napierki-53`: Janowiec Kościelny → Napierki
  - `nysa-konradowa-2`: Nysa → Konradowa
  - `olesnica-ligota-nowa-19`: Oleśnica → Nowa Ligota
  - `olesnica-swietokrzyskie-strzelce-108`: Oleśnica → Strzelce
  - `ostroda-olsztynska-73a`: Ostróda → Lubajny
  - `piensk-dluzyna-gorna-1f`: Pieńsk → Dłużyna Górna
  - `przylasek-18`: Platerówka → Przylasek
  - `puszcza-marianska-korabiewice-11`: Puszcza Mariańska → Korabiewice
  - `swieciechowa-henrykowo-20`: Święciechowa → Henrykowo
  - `tatary-30a`: Nidzica → Tatary
  - `tomaryny-31`: Gietrzwałd → Tomaryny
  - `zbozne-14`: Morąg → Zbożne
- 2 `adres` values corrected in the same records:
  - `kutno-przyjaciel-kotliska-13`: ul. Kotliska 13 → Kotliska 13
  - `olesnica-ligota-nowa-19`: Ligota Nowa 19 → Nowa Ligota 19
- 4 `krs` values corrected. The 3 removed numbers are not meant for the 1.5% tax donation:
  - `ketrzyn-budowlana`: 0000067241 → none
  - `legnica-ceglana-1`: 0000124337 → none
  - `mlodolino-1`: 0001017407 → none
  - `wadowice-dolne-czekadelko-166`: 0000779249 → 0000215720
- 3 `vet_id` values corrected:
  - `czartki-49b`: 10148602 → 10143403
  - `jasionka-schronisko`: 10208601 → 10203404
  - `orzechowce-37712`: 18138601 → 18133401
- 1 `nazwa` value corrected:
  - `legionowo-jozefow-struzanska-15`: Schronisko dla Zwierząt w Legionowie → Schronisko dla Bezdomnych Zwierząt w Józefowie
- 3 `geo` points moved by 4-6 km, because the former point was the centre of a locality, not the address: `kunow-janik-borowska-1` (5.9 km), `luzino-otoz-dabrowka-hermanowska-24` (4.8 km), `legionowo-jozefow-struzanska-15` (4.1 km)
- Empty fields filled in existing records (number of records): `podmiot_prowadzacy` 67, `krs` 12, `vet_id` 3, `telefon` 3, `email` 3, `www` 1, `godziny` 1 (also in `godziny_otwarcia`, which holds the same value)
- `aliases` now holds former `id` values (it was empty before)
- `types.d.ts`: fields present in every record are no longer optional, and `schema.json` requires all fields. `MasterData` is deprecated, use `SheltersResponse` (an array of records) or `ShelterResponse` (one record)
- Corrected description of `krs`: the number given for the 1.5% tax donation, which may belong to another organisation (see `krs_dotyczy` and `krs_cel`)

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

### Fixed
- Every `www` value now starts with `https://` or `http://` (7 values in 1.0.0 did not)

### Upcoming
- The next version will fix 3 IDs that contain non-ASCII characters. This fix was first announced in 1.0.0 (done in 2.1.0)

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
- Address: 100% (required for every record)
- Website: ~44%
- Email: ~15%
- Geo coordinates: ~17%

### Known issues
- 3 IDs contain Polish diacritics or cyrillic chars (fixed in 2.1.0)
- 7 WWW entries lack the `https://` prefix (fixed in 2.0.0)
- `data_quality_score` is float 0.0-1.0 (not 1-6 integer as initially planned)

### Future
See the plans at the end of [/docs/changelog/](https://otwarteschroniska.org.pl/docs/changelog/) (in Polish).
