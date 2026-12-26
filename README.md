# otwarteschroniska.org.pl

> **Pierwsze otwarte API schronisk dla zwierząt w Polsce.**
> 221 czynnych schronisk (także przytuliska i organizacje) · 243 rekordy łącznie · 16 województw · CC-BY 4.0

[![Kod: MIT](https://img.shields.io/badge/kod-MIT-blue.svg)](LICENSE)
[![Dane: CC-BY 4.0](https://img.shields.io/badge/dane-CC--BY%204.0-orange.svg)](LICENSE-DATA)
[![243 rekordy](https://img.shields.io/badge/zbi%C3%B3r-243%20rekordy-green.svg)](https://otwarteschroniska.org.pl/api/v1/manifest.json)

- **Strona:** https://otwarteschroniska.org.pl
- **Dane:** [`/api/v1/shelters.json`](https://otwarteschroniska.org.pl/api/v1/shelters.json) i [pozostałe adresy](#adresy-api)
- **Licencja:** CC-BY 4.0 (dane) i MIT (kod)
- **In English:** [short summary](#english)

## Po co to API

Polskie schroniska dla zwierząt trudno znaleźć w internecie. Nie ma jednej bazy ich danych. Informacje o każdym schronisku są rozproszone po jego własnej, często trudnej do znalezienia stronie, uchwałach gmin i dokumentach wojewódzkich inspektoratów weterynarii.

Zebraliśmy je w jednym miejscu. API jest otwarte i bezpłatne, nie wymaga konta ani klucza. Pierwszą aplikacją na tych danych jest [ZatrzymajZegar.pl](https://www.zatrzymajzegar.pl/schroniska/), gdzie psy ze schronisk szukają domu.

## Szybki start

### curl
```bash
# Wymaga jq (https://jqlang.org)
curl -s https://otwarteschroniska.org.pl/api/v1/shelters.json | jq '.[] | select(.status == "active" and .miasto == "Wrocław") | {id, nazwa, adres, telefon}'
```

### JavaScript
W przeglądarce w `<script type="module">` albo w Node 20+ jako plik `.mjs`.
```js
const r = await fetch('https://otwarteschroniska.org.pl/api/v1/shelters.json');
if (!r.ok) throw new Error(`HTTP ${r.status}`);
const shelters = await r.json();
const czynne = shelters.filter((s) => s.status === 'active');
console.log(`Czynne: ${czynne.length} z ${shelters.length} rekordów`);
```

### Python
Wymaga: `pip install requests`.
```python
import requests
r = requests.get('https://otwarteschroniska.org.pl/api/v1/shelters.json', timeout=30)
r.raise_for_status()
shelters = r.json()
czynne = [s for s in shelters if s['status'] == 'active']
print(f"Czynne: {len(czynne)} z {len(shelters)} rekordów")
```

### Node.js
Node 20+, plik `.mjs`.
```js
const r = await fetch('https://otwarteschroniska.org.pl/api/v1/shelters.json');
if (!r.ok) throw new Error(`HTTP ${r.status}`);
const data = (await r.json()).filter((s) => s.status === 'active');
const byWoj = data.reduce((acc, s) => { acc[s.wojewodztwo] = (acc[s.wojewodztwo] || 0) + 1; return acc; }, {});
console.table(byWoj);
```

## Przykłady

Te same pliki są w [`src/examples/`](src/examples/).

### Schronisko dla gminy po numerze TERYT
Obsługuje wszystkie stany gminy i schronisko bez telefonu.
```js
// Node 20+, plik .mjs. TERYT gminy to 7 znaków tekstu, także z zerem na początku.
const API = 'https://otwarteschroniska.org.pl/api/v1';

async function pobierz(plik) {
  const r = await fetch(`${API}/${plik}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function schroniskoDlaGminy(teryt) {
  const { gminy } = await pobierz('gminy.json'); // obiekt, nie tablica
  const gmina = gminy.find((g) => g.teryt === teryt);
  if (!gmina) return 'Nie ma gminy o takim numerze TERYT.';

  const urzad = `Znalezione zwierzę zgłoś najpierw w urzędzie gminy (${gmina.gmina}).`
    + (gmina.uchwala_url ? ` Program gminy: ${gmina.uchwala_url}` : '');
  const nazwy = gmina.wskazane.map((w) => w.nazwa_w_programie).join('; '); // bywa kilka

  if (gmina.stan === 'brak_danych') return `Nie wiemy, które schronisko obsługuje tę gminę. ${urzad}`;
  if (gmina.stan === 'nieustalone') return `Program wskazuje: ${nazwy}. Nie ustaliliśmy, które to schronisko. ${urzad}`;
  if (gmina.stan === 'zamkniete') return `Program wskazuje: ${nazwy}. To schronisko zakończyło działalność. ${urzad}`;

  // stan "czynne": jedno id może stać w kilku wskazaniach, więc zbieramy je bez powtórzeń
  const ids = new Set(gmina.wskazane.filter((w) => w.stan === 'czynne').flatMap((w) => w.schroniska_id));
  const schroniska = (await pobierz('shelters.json')).filter((s) => ids.has(s.id));
  const lista = schroniska.map((s) => {
    const adres = [s.adres, s.miasto].filter(Boolean).join(', ');
    return `${s.nazwa}, ${adres}, ${s.telefon ? `tel. ${s.telefon}` : 'nie mamy telefonu, zapytaj w urzędzie gminy'}`;
  });
  return [`Program wskazuje: ${nazwy}. Czynne:`, ...lista, urzad].join('\n');
}

console.log(await schroniskoDlaGminy('0201011'));
```

### Mapa czynnych schronisk
```html
<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <title>Mapa schronisk</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
</head>
<body>
<div id="mapa" style="height: 90vh"></div>
<script type="module">
  const mapa = L.map('mapa').setView([52.1, 19.4], 6);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapa);

  const r = await fetch('https://otwarteschroniska.org.pl/api/v1/shelters.geojson');
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const dane = await r.json();
  mapa.attributionControl.addAttribution(`Dane: otwarteschroniska.org.pl (CC-BY 4.0). ${dane.attribution}`);

  L.geoJSON(dane, {
    filter: (f) => f.properties.status === 'active', // plik ma też zamknięte i niepotwierdzone
    onEachFeature: (f, punkt) => {
      const p = f.properties;
      const dymek = document.createElement('div');
      dymek.style.whiteSpace = 'pre-line';
      dymek.textContent = [
        p.nazwa,
        [p.adres, p.miasto].filter(Boolean).join(', '),
        p.telefon,
        p.geo_dokladnosc !== 'adres' && 'Położenie przybliżone: kieruj się adresem, nie pinezką.',
      ].filter(Boolean).join('\n');
      punkt.bindPopup(dymek);
    },
  }).addTo(mapa);
</script>
</body>
</html>
```

### Schroniska, które szukają domów tymczasowych
```js
// Przeglądarka (<script type="module">) albo Node 20+ jako plik .mjs
const r = await fetch('https://otwarteschroniska.org.pl/api/v1/shelters.json');
if (!r.ok) throw new Error(`HTTP ${r.status}`);
const shelters = await r.json();

// null nie znaczy „nie”: przy pozostałych schroniskach nie mamy tej informacji
const domy = shelters.filter((s) => s.status === 'active' && s.dom_tymczasowy === true);
for (const s of domy) {
  console.log(`${s.nazwa} (${s.miasto}): ${s.pochodzenie.dom_tymczasowy?.url ?? s.www ?? 'brak strony'}`);
}
```

## Adresy API

| Adres | Co zwraca |
|---|---|
| `/api/v1/manifest.json` | Opis zbioru: wersja, data danych, liczba rekordów, pokrycie pól, lista adresów |
| `/api/v1/shelters.json` | Wszystkie rekordy (243) jako tablica, także zamknięte, połączone i niepotwierdzone |
| `/api/v1/shelters/{wojewodztwo}.json` | Rekordy jednego województwa |
| `/api/v1/shelters/by-id/{id}.json` | Jeden rekord według stałego `id`. Działa też z dawnym `id` (pole `aliases`) |
| `/api/v1/shelters.geojson` | Rekordy ze współrzędnymi, do mapy |
| `/api/v1/shelters.csv` | Wszystkie rekordy do arkusza (UTF-8, przecinek, listy łączone znakiem `\|`, bez `pochodzenie`) |
| `/api/v1/gminy.json` | Które schronisko wskazuje program każdej z 2479 gmin. Plik jest obiektem, lista stoi w kluczu `gminy` |
| `/api/v1/schema.json` | JSON Schema jednego rekordu, opisy pól po angielsku |
| `/api/v1/types.d.ts` | Typy TypeScript, opisy po angielsku |

**Typy TypeScript:** TypeScript nie pobierze ich z adresu. Zapisz plik: `curl -o otwarteschroniska.d.ts https://otwarteschroniska.org.pl/api/v1/types.d.ts`, potem zaimportuj: `import type { Shelter } from './otwarteschroniska'`.

**Błędy:** nieznane `id` albo slug województwa zwraca HTTP 404 z odpowiedzią tekstową (`text/plain`) zamiast JSON. Dlatego przed `response.json()` sprawdzaj `response.ok`. Slug województwa piszemy małymi literami, bez polskich znaków (np. `lodzkie`).

**Statusy:** pliki zawierają też rekordy `closed`, `merged` i `unknown`. Jeśli pokazujesz tylko czynne schroniska, filtruj po `status === "active"`. Rekord `merged` wskazuje aktualny wpis w `merged_into`. Liczba czynnych (221) obejmuje też przytuliska i organizacje. `total_shelters` w manifeście liczy wszystkie rekordy (243).

**Puste pole** (`null` albo `[]`) znaczy „nie mamy tej informacji”, nigdy „nie”. Zasady adopcji i wolontariatu potwierdza schronisko.

**CSV w arkuszu:** użyj importu z pliku tekstowego i ustaw kolumny z telefonami, `krs` i `vet_id` jako tekst. Inaczej program może usunąć znak + i zera z początku. Plik nie ma miejsca na podpis współrzędnych (GUGiK i OpenStreetMap, ODbL), więc podaj go obok. Brzmienie jest w sekcji [Licencje](#licencje).

**CORS i cache:** `Access-Control-Allow-Origin: *`, `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`.

## Wersje

Adres `/api/v1/` zostaje stały. Zmianę niezgodną z poprzednią wersją zapowiadamy w historii zmian co najmniej 30 dni wcześniej. Dane aktualizujemy mniej więcej raz na kwartał; datę podaje strona główna i manifest.

Historia zmian: [na stronie](https://otwarteschroniska.org.pl/docs/changelog/) i w pliku [CHANGELOG.md](CHANGELOG.md).

## Dokumentacja

- [Dokumentacja](https://otwarteschroniska.org.pl/docs/)
- [Schemat danych](https://otwarteschroniska.org.pl/docs/schema/): opis każdego pola
- [Jakość danych](https://otwarteschroniska.org.pl/docs/quality/): jak działa skala od 0 do 1
- [Historia zmian](https://otwarteschroniska.org.pl/docs/changelog/): wersje zbioru

## Licencje

- **Kod:** [MIT](LICENSE)
- **Dane:** [CC-BY 4.0](LICENSE-DATA). Podaj źródło z linkiem do `otwarteschroniska.org.pl`
- **Współrzędne**, podpis do skopiowania: Współrzędne: Główny Urząd Geodezji i Kartografii (Państwowy Rejestr Granic, usługa UUG), przeliczone na WGS 84; część punktów: © OpenStreetMap contributors, dane na licencji ODbL, https://www.openstreetmap.org/copyright
- Licencja CC-BY 4.0 tego zbioru nie zmienia warunków licencji ODbL dla punktów z geo_zrodlo „osm”. Dotyczy to też plików `shelters.csv` i `shelters.geojson`
- **Gminy (`gminy.json`):** źródło [wetmapa.pl](https://wetmapa.pl/programy-gmin), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Nasze zmiany wymienia pole `zrodlo.zmiany`

## Korekty i kontakt

Błąd w danych albo nowe schronisko zgłoś mailem na `kontakt@otwarteschroniska.org.pl` lub [na GitHubie](https://github.com/Lechr11/otwarteschroniska/issues). Odpowiadamy w ciągu 7 dni. Prośbę o usunięcie danych (RODO) wyślij mailem. Jej zasady i termin opisuje plik [CONTRIBUTING.md](CONTRIBUTING.md).

Projekt niekomercyjny. Prowadzi: Lech Rudnicki.

## English

Open API with data on animal shelters in Poland: 243 records, 221 of them active. No account, no key.

- **Data:** [`shelters.json`](https://otwarteschroniska.org.pl/api/v1/shelters.json) (array of records), also as [CSV](https://otwarteschroniska.org.pl/api/v1/shelters.csv) and [GeoJSON](https://otwarteschroniska.org.pl/api/v1/shelters.geojson). [`manifest.json`](https://otwarteschroniska.org.pl/api/v1/manifest.json) lists every address
- **Fields:** names are in Polish. [`schema.json`](https://otwarteschroniska.org.pl/api/v1/schema.json) and [`types.d.ts`](https://otwarteschroniska.org.pl/api/v1/types.d.ts) describe each field in English
- **Status:** files include closed, merged and unconfirmed records. Filter by `status === "active"` to show operating shelters
- **Empty fields** (`null` or `[]`) mean that we do not have the information, never "no"
- **Versions:** the address `/api/v1/` stays the same. We announce incompatible changes in the [changelog](CHANGELOG.md) at least 30 days in advance
- **Licence:** data CC-BY 4.0, code MIT. Credit `otwarteschroniska.org.pl`. The CC-BY 4.0 licence of this dataset does not change the ODbL terms that apply to points with geo_zrodlo "osm"
- **Contact:** `kontakt@otwarteschroniska.org.pl`, we reply within 7 days
