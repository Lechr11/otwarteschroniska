// Dataset v2.1: nowe pola, gminy, CSV, GeoJSON, dawne id, manifest, opisy i przykłady z dokumentacji.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { MasterDataSchema, ShelterSchema } from '../../src/schemas/shelter';
import { GminaSchema, WskazanieSchema, gminyFileSchema } from '../../src/schemas/gminy';
import { getShelter, loadGminy, loadShelters } from '../../src/lib/data';
import { toCsv } from '../../src/lib/csv';
import { GET as schemaGet } from '../../src/pages/api/v1/schema.json.ts';
import { GET as manifestGet } from '../../src/pages/api/v1/manifest.json.ts';
import { GET as gminyGet } from '../../src/pages/api/v1/gminy.json.ts';
import { GET as csvGet } from '../../src/pages/api/v1/shelters.csv.ts';
import { GET as geojsonGet } from '../../src/pages/api/v1/shelters.geojson.ts';
import { GET as byIdGet, getStaticPaths as byIdPaths } from '../../src/pages/api/v1/shelters/by-id/[slug].json.ts';
import data from '../../src/data/master.json';
import gminyData from '../../src/data/gminy.json';
import wersja20 from '../fixtures/miasto-adres-v2.0.json';

const raw = data as any;
const rawGminy = gminyData as any;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const plik = (sciezka: string) => readFileSync(new URL(`../../${sciezka}`, import.meta.url), 'utf8');

const NOWE_POLA = [
  'kategorie_zwierzat', 'czip_przed_adopcja', 'kastracja', 'adopcja_kroki', 'adopcja_od_wieku', 'adopcja_oplata',
  'adopcja_wirtualna', 'dom_tymczasowy', 'spacery', 'wolontariat_od_wieku', 'wizyta_po_umowieniu', 'potrzeby',
  'krs_dotyczy', 'krs_cel', 'rok_zalozenia', 'telefon_adopcje', 'ankieta_url', 'regulamin_url', 'opis',
];
const DAWNE_ID = [
  ['przemysl-arka-sybiraków-34', 'przemysl-arka-sybirakow-34'],
  ['inowroclaw-torунska-165a', 'inowroclaw-torunska-165a'],
  ['ostrow-mazowiecka-bakówka', 'ostrow-mazowiecka-bakowka'],
];
// Zmiany między 2.0 a 2.1, wpisane ręcznie po porównaniu obu plików danych. Kolejność: alfabetycznie po id.
const ZMIANY_MIASTA = [
  ['boguszyce-male-24r', 'Rawa Mazowiecka', 'Boguszyce Małe'],
  ['ciemniewo-16', 'Sochocin', 'Ciemniewo'],
  ['gozd-10', 'Kłoczew', 'Gózd'],
  ['ilza-bialka-47', 'Iłża', 'Białka'],
  ['kosmidry-49', 'Gołdap', 'Kośmidry'],
  ['kunow-janik-borowska-1', 'Kunów', 'Janik'],
  ['kutno-przyjaciel-kotliska-13', 'Kutno', 'Kotliska'],
  ['legionowo-jozefow-struzanska-15', 'Legionowo', 'Józefów'],
  ['lubajny-2c', 'Ostróda', 'Lubajny'],
  ['lubartow-nowodwor', 'Lubartów', 'Nowodwór'],
  ['luzino-otoz-dabrowka-hermanowska-24', 'Luzino', 'Dąbrówka'],
  ['napierki-53', 'Janowiec Kościelny', 'Napierki'],
  ['nysa-konradowa-2', 'Nysa', 'Konradowa'],
  ['olesnica-ligota-nowa-19', 'Oleśnica', 'Nowa Ligota'],
  ['olesnica-swietokrzyskie-strzelce-108', 'Oleśnica', 'Strzelce'],
  ['ostroda-olsztynska-73a', 'Ostróda', 'Lubajny'],
  ['piensk-dluzyna-gorna-1f', 'Pieńsk', 'Dłużyna Górna'],
  ['przylasek-18', 'Platerówka', 'Przylasek'],
  ['puszcza-marianska-korabiewice-11', 'Puszcza Mariańska', 'Korabiewice'],
  ['swieciechowa-henrykowo-20', 'Święciechowa', 'Henrykowo'],
  ['tatary-30a', 'Nidzica', 'Tatary'],
  ['tomaryny-31', 'Gietrzwałd', 'Tomaryny'],
  ['zbozne-14', 'Morąg', 'Zbożne'],
];
const ZMIANY_ADRESU = [
  ['kutno-przyjaciel-kotliska-13', 'ul. Kotliska 13', 'Kotliska 13'],
  ['olesnica-ligota-nowa-19', 'Ligota Nowa 19', 'Nowa Ligota 19'],
];
// null = numer usunięty
const ZMIANY_KRS = [
  ['ketrzyn-budowlana', '0000067241', null],
  ['legnica-ceglana-1', '0000124337', null],
  ['mlodolino-1', '0001017407', null],
  ['wadowice-dolne-czekadelko-166', '0000779249', '0000215720'],
];
const ZMIANY_VET_ID = [
  ['czartki-49b', '10148602', '10143403'],
  ['jasionka-schronisko', '10208601', '10203404'],
  ['orzechowce-37712', '18138601', '18133401'],
];
const ZMIANY_NAZWY = [
  ['legionowo-jozefow-struzanska-15', 'Schronisko dla Zwierząt w Legionowie', 'Schronisko dla Bezdomnych Zwierząt w Józefowie'],
];
// Punkty przesunięte o więcej niż 1 km, w kilometrach.
const PRZESUNIETE_PUNKTY = [
  ['kunow-janik-borowska-1', '5.9'],
  ['legionowo-jozefow-struzanska-15', '4.1'],
  ['luzino-otoz-dabrowka-hermanowska-24', '4.8'],
];

const json = async (get: unknown, ctx: object = {}) => (await (get as any)(ctx)).json();

/** Ciało interfejsu z types.d.ts. */
function interfejs(nazwa: string): string {
  const src = plik('public/api/v1/types.d.ts');
  const start = src.indexOf(`export interface ${nazwa} {`);
  expect(start, nazwa).toBeGreaterThan(-1);
  return src.slice(start, src.indexOf('\n}', start));
}
const kluczeInterfejsu = (nazwa: string) => [...interfejs(nazwa).matchAll(/^ {2}(\w+)\??:/gm)].map((m) => m[1]);

describe('v2.1: pola rekordu', () => {
  it('klucze danych = klucze schematu = schema.json = types.d.ts', async () => {
    const schemat = Object.keys(ShelterSchema.shape);
    for (const s of raw.shelters) expect(Object.keys(s), s.id).toEqual(schemat);
    expect(Object.keys((await json(schemaGet)).properties).sort()).toEqual([...schemat].sort());
    expect(kluczeInterfejsu('Shelter').sort()).toEqual([...schemat].sort());
  });

  it('parsowanie zachowuje każdą wartość', () => {
    expect(MasterDataSchema.parse(raw).shelters).toEqual(raw.shelters);
  });

  it('literówka w zamkniętym spisie i wartość „nie” przerywają budowę', () => {
    const psucie: Array<(s: any) => void> = [
      (s) => { s.kategorie_zwierzat = ['pies']; },
      (s) => { s.kastracja = ['przed adopcja']; },
      (s) => { s.adopcja_kroki = ['wizyta']; },
      (s) => { s.spacery = ['wszyscy']; },
      (s) => { s.dom_tymczasowy = false; },
      (s) => { s.potrzeby = ['koce']; },
    ];
    for (const psuj of psucie) {
      const s = clone(raw.shelters[0]);
      expect(ShelterSchema.safeParse(s).success).toBe(true);
      psuj(s);
      expect(ShelterSchema.safeParse(s).success, String(psuj)).toBe(false);
    }
  });

  it('dawne id równe id innego rekordu albo powtórzone przerywa budowę', () => {
    const a = clone(raw);
    a.shelters[0].aliases = [a.shelters[1].id];
    expect(MasterDataSchema.safeParse(a).success).toBe(false);
    const b = clone(raw);
    b.shelters[0].aliases = ['dawne-id'];
    b.shelters[1].aliases = ['dawne-id'];
    expect(MasterDataSchema.safeParse(b).success).toBe(false);
  });
});

describe('v2.1: opisy', () => {
  it('schema.json opisuje każde pole i każdą wartość nowych spisów', async () => {
    const { properties, $defs } = await json(schemaGet);
    // Puste przy podanym krs ma tu własne znaczenie, więc bez zdania o nieodczytanej stronie.
    for (const k of ['krs_dotyczy', 'krs_cel']) expect(properties[k].description, k).not.toContain('we have not read it');
    for (const [k, p] of Object.entries<any>(properties)) expect(p.description?.length, k).toBeGreaterThan(10);
    for (const k of NOWE_POLA) {
      expect(properties[k].description, k).toContain('never means "no"');
      for (const v of properties[k].items?.enum ?? []) expect(properties[k].description, k).toContain(`"${v}"`);
    }
    for (const k of ['kategorie_zwierzat', 'kastracja', 'adopcja_kroki', 'spacery'] as const) {
      expect(properties[k].items.enum).toEqual((ShelterSchema.shape[k].unwrap().element as any).options);
    }
    expect(Object.keys($defs.gmina.properties)).toEqual(Object.keys(GminaSchema.shape));
    expect(Object.keys($defs.gmina.properties.wskazane.items.properties)).toEqual(Object.keys(WskazanieSchema.shape));
    for (const v of $defs.gmina.properties.stan.enum) expect($defs.gmina.properties.stan.description).toContain(`"${v}"`);
  });

  it('types.d.ts opisuje każde nowe pole, gminy i wersję danych', () => {
    const shelter = interfejs('Shelter');
    for (const k of NOWE_POLA) expect(shelter, k).toMatch(new RegExp(`\\*/\\n  ${k}:`));
    expect(kluczeInterfejsu('Gmina')).toEqual(Object.keys(GminaSchema.shape));
    expect(kluczeInterfejsu('Wskazanie')).toEqual(Object.keys(WskazanieSchema.shape));
    expect(kluczeInterfejsu('GminyFile')).toEqual(Object.keys(rawGminy));
    expect(plik('public/api/v1/types.d.ts')).toContain(`Dataset v${raw.schema_version} `);
  });

  it('strona ze schematem wymienia każde pole rekordu i gminy', () => {
    const strona = plik('src/pages/docs/schema.astro');
    for (const k of [...Object.keys(ShelterSchema.shape), ...Object.keys(GminaSchema.shape)]) {
      expect(strona, k).toContain(`<code>${k}</code>`);
    }
  });

  it('dokumentacja nie podaje danych wersji 2.0 poza historią zmian', async () => {
    const teksty: Record<string, string> = {
      'schema.json': JSON.stringify(await json(schemaGet)),
      'changelog.astro, Plany': plik('src/pages/docs/changelog.astro').split('<h2>Plany</h2>')[1],
    };
    for (const f of ['public/api/v1/types.d.ts', 'src/pages/docs/schema.astro', 'src/layouts/Layout.astro', 'README.md', 'LICENSE-DATA']) teksty[f] = plik(f);
    for (const [f, t] of Object.entries(teksty)) {
      expect(t, f).not.toMatch(/non-ASCII|spoza ASCII|nonAsciiIds|v2\.0|wersja 2\.0|\b234\b|\b212\b/);
    }
  });

  it('README: liczby zgodne z danymi', () => {
    const czynne = raw.shelters.filter((s: any) => s.status === 'active').length;
    expect(plik('README.md')).toContain(`${czynne} czynnych schronisk`);
    expect(plik('README.md')).toContain(`${raw.shelters.length} rekordy łącznie`);
  });

  const wpisy210 = () => ({
    'CHANGELOG.md': /## \[2\.1\.0\][\s\S]*?(?=\n## \[)/.exec(plik('CHANGELOG.md'))?.[0] ?? '',
    'changelog.astro': /<h2>v2\.1\.0[\s\S]*?(?=<h2>)/.exec(plik('src/pages/docs/changelog.astro'))?.[0] ?? '',
  });

  it('wpis 2.1.0 w obu changelogach: nowe pola, dawne id, nowe pliki i liczby', () => {
    for (const [f, wpis] of Object.entries(wpisy210())) {
      for (const slowo of [...NOWE_POLA, ...DAWNE_ID.flat(), 'gminy.json', 'shelters.csv', 'shelters.geojson', '243', '221']) {
        expect(wpis, `${f}: ${slowo}`).toContain(slowo);
      }
    }
  });

  it('data 2.1.0 jest ta sama w obu changelogach', () => {
    const daty = Object.values(wpisy210()).map((wpis) => /\d{4}-\d{2}-\d{2}/.exec(wpis.split('\n')[0])?.[0]);
    expect(daty[0]).toBeDefined();
    expect(daty[0]).toBe(daty[1]);
  });

  type Dawny = { miasto: string; adres: string | null; krs: string | null; vet_id: string | null; nazwa: string; geo: { lat: number; lng: number } | null };
  /** Pary [rekord 2.0, rekord 2.1], połączone także przez dawne id, alfabetycznie po id. */
  const pary = (): Array<[Dawny, any]> => {
    const dawne = wersja20 as Record<string, Dawny>;
    const wynik = raw.shelters.flatMap((s: any) => {
      const id = [s.id, ...s.aliases].find((x) => x in dawne);
      return id ? [[dawne[id], s]] : [];
    });
    expect(wynik.length).toBe(Object.keys(dawne).length);
    return wynik.sort((a: any, b: any) => (a[1].id < b[1].id ? -1 : 1));
  };

  it('każda zmiana miasta, adresu, krs, vet_id i nazwy względem 2.0 stoi w obu changelogach', () => {
    // wartość, która była w 2.0, a w 2.1 jest inna albo jej nie ma
    const roznice = (pole: 'miasto' | 'adres' | 'krs' | 'vet_id' | 'nazwa') => pary()
      .filter(([przed, s]) => przed[pole] !== null && przed[pole] !== s[pole])
      .map(([przed, s]) => [s.id, przed[pole], s[pole]]);
    expect(ZMIANY_MIASTA.length).toBe(23);
    expect(roznice('miasto')).toEqual(ZMIANY_MIASTA);
    expect(roznice('adres')).toEqual(ZMIANY_ADRESU);
    expect(roznice('krs')).toEqual(ZMIANY_KRS);
    expect(roznice('vet_id')).toEqual(ZMIANY_VET_ID);
    expect(roznice('nazwa')).toEqual(ZMIANY_NAZWY);
    // „id: było → jest”, w całości i bez wpisów ponad listę
    const brak: Record<string, string> = { 'CHANGELOG.md': 'none', 'changelog.astro': 'brak' };
    for (const [f, wpis] of Object.entries(wpisy210())) {
      const wiersze = [...wpis.matchAll(/(?:`|<code>)([^`<]+)(?:`|<\/code>): ([^\n<]+?) → ([^\n<]+)/g)].map((m) => m.slice(1, 4));
      expect(wiersze, f).toEqual([...ZMIANY_MIASTA, ...ZMIANY_ADRESU, ...ZMIANY_KRS, ...ZMIANY_VET_ID, ...ZMIANY_NAZWY]
        .map(([id, przed, po]) => [id, przed, po ?? brak[f]]));
    }
  });

  it('każdy punkt przesunięty o ponad 1 km i liczby uzupełnionych pól stoją w obu changelogach', () => {
    const rad = Math.PI / 180;
    const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => 12742 * Math.asin(Math.sqrt(
      Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2,
    ));
    const przesuniete = pary().filter(([przed, s]) => przed.geo && (!s.geo || km(przed.geo, s.geo) > 1));
    expect(przesuniete.map(([przed, s]) => [s.id, km(przed.geo!, s.geo).toFixed(1)])).toEqual(PRZESUNIETE_PUNKTY);
    const uzupelnione = (pole: 'krs' | 'vet_id') => pary().filter(([przed, s]) => przed[pole] === null && s[pole] !== null).length;
    for (const [f, wpis] of Object.entries(wpisy210())) {
      const tekst = wpis.replace(/<\/?code>|`/g, '');
      for (const [id, ile] of PRZESUNIETE_PUNKTY) {
        expect(tekst, f).toContain(`${id} (${f === 'CHANGELOG.md' ? ile : ile.replace('.', ',')} km)`);
      }
      for (const pole of ['krs', 'vet_id'] as const) expect(tekst, f).toContain(`${pole} ${uzupelnione(pole)},`);
    }
  });
});

describe('gminy.json', () => {
  it('punkt API oddaje ten sam rekord co plik danych', async () => {
    const wynik = await json(gminyGet);
    expect(wynik).toEqual(rawGminy);
    expect(wynik.gminy.length).toBe(2479);
  });

  it('każde schroniska_id istnieje, a stan zgadza się ze statusem', () => {
    const statusy = new Map<string, string>(raw.shelters.map((s: any) => [s.id, s.status]));
    const oczekiwany: Record<string, string> = { czynne: 'active', zamkniete: 'closed' };
    for (const g of loadGminy().gminy) {
      for (const w of g.wskazane) {
        for (const id of w.schroniska_id) expect(statusy.get(id), `${g.teryt} ${id}`).toBe(oczekiwany[w.stan]);
      }
    }
  });

  it('niespójny plik przerywa budowę', () => {
    const schemat = gminyFileSchema(loadShelters());
    expect(schemat.safeParse(rawGminy).success).toBe(true);
    const zamkniete = raw.shelters.find((s: any) => s.status === 'closed').id;
    const g = (d: any, stan: string) => d.gminy.find((x: any) => x.stan === stan);
    const psucie: Array<(d: any) => void> = [
      (d) => { g(d, 'czynne').wskazane[0].schroniska_id = ['nie-ma-takiego-id']; },
      (d) => { g(d, 'czynne').wskazane[0].schroniska_id = [zamkniete]; },
      (d) => { g(d, 'czynne').wskazane[0].schroniska_id = []; },
      (d) => { g(d, 'czynne').stan = 'zamkniete'; },
      (d) => { g(d, 'zamkniete').wskazane[0].stan = 'czynne'; g(d, 'zamkniete').stan = 'czynne'; },
      (d) => { g(d, 'nieustalone').wskazane[0].schroniska_id = [raw.shelters[0].id]; },
      (d) => { g(d, 'brak_danych').wskazane = g(d, 'nieustalone').wskazane; },
      (d) => { d.gminy.find((x: any) => new Set(x.wskazane.map((w: any) => w.stan)).size > 1).wskazane.reverse(); },
      (d) => { g(d, 'nieustalone').wskazane.push(g(d, 'czynne').wskazane[0]); },
      (d) => { d.gminy[0].teryt = 201011; },
      (d) => { d.gminy[0].teryt = '201011'; },
      (d) => { d.gminy[1].teryt = d.gminy[0].teryt; },
      (d) => { d.gminy.pop(); },
      (d) => { d.gminy[0].nowe_pole = 1; },
    ];
    for (const psuj of psucie) {
      const d = clone(rawGminy);
      psuj(d);
      expect(schemat.safeParse(d).success, String(psuj)).toBe(false);
    }
  });
});

/** Odczyt CSV według RFC 4180, niezależny od kodu, który plik zapisuje. */
function czytajCsv(tekst: string): string[][] {
  const wiersze: string[][] = [];
  let wiersz: string[] = [];
  let pole = '';
  let wCudzyslowie = false;
  for (let i = 0; i < tekst.length; i++) {
    const c = tekst[i];
    if (wCudzyslowie) {
      if (c !== '"') pole += c;
      else if (tekst[i + 1] === '"') { pole += '"'; i++; }
      else wCudzyslowie = false;
    } else if (c === '"') wCudzyslowie = true;
    else if (c === ',') { wiersz.push(pole); pole = ''; }
    else if (c === '\r' && tekst[i + 1] === '\n') { wiersz.push(pole); wiersze.push(wiersz); wiersz = []; pole = ''; i++; }
    else pole += c;
  }
  expect([wCudzyslowie, wiersz, pole]).toEqual([false, [], '']);
  return wiersze;
}

describe('shelters.csv', () => {
  const tekstKomorki = (v: any) => (Array.isArray(v) ? v.join('|') : v == null ? '' : String(v));

  it('odczytany z powrotem ma te same wiersze i wartości co dane', async () => {
    const res = await (csvGet as any)({});
    expect(res.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    const bajty = new Uint8Array(await res.arrayBuffer());
    expect([...bajty.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const [naglowek, ...wiersze] = czytajCsv(new TextDecoder().decode(bajty));
    expect(naglowek).toEqual(Object.keys(raw.shelters[0]).filter((k) => k !== 'pochodzenie')
      .flatMap((k) => (k === 'geo' ? ['lat', 'lng'] : k === 'potrzeby' ? ['potrzeby', 'potrzeby_stan_na'] : [k])));
    expect(wiersze.length).toBe(243);
    wiersze.forEach((w, i) => {
      const { pochodzenie, geo, potrzeby, ...reszta } = raw.shelters[i];
      const oczekiwane = { ...reszta, lat: geo?.lat, lng: geo?.lng, potrzeby: potrzeby?.rzeczy, potrzeby_stan_na: potrzeby?.stan_na };
      expect(w.length).toBe(naglowek.length);
      naglowek.forEach((k, j) => expect(w[j], `${reszta.id} ${k}`).toBe(tekstKomorki(oczekiwane[k])));
    });
    // Znak podziału list nie może stać w elemencie listy, inaczej lista nie wróci taka sama.
    for (const s of raw.shelters) {
      for (const v of Object.values<any>({ ...s, potrzeby: s.potrzeby?.rzeczy })) if (Array.isArray(v)) expect(v.join('|').split('|').length).toBe(v.length || 1);
    }
  });

  it('przecinek, cudzysłów i nowa linia wracają bez zmian', () => {
    const s = { ...clone(raw.shelters[0]), nazwa: 'Azyl "Łapa", filia\r\nnr 2', adres: 'a\nb' };
    const [naglowek, wiersz] = czytajCsv(toCsv([s]).slice(1));
    expect(wiersz[naglowek.indexOf('nazwa')]).toBe(s.nazwa);
    expect(wiersz[naglowek.indexOf('adres')]).toBe(s.adres);
  });
});

describe('shelters.geojson', () => {
  it('ma każdy rekord z punktem, w kolejności shelters.json, w granicach Polski', async () => {
    const res = await (geojsonGet as any)({});
    expect(res.headers.get('Content-Type')).toBe('application/geo+json; charset=utf-8');
    const g = await res.json();
    expect(Object.keys(g)).toEqual(['type', 'license', 'attribution', 'generated_at', 'features']);
    expect([g.type, g.license, g.generated_at]).toEqual(['FeatureCollection', 'CC-BY-4.0', raw.generated_at]);
    expect(g.attribution).toContain('Główny Urząd Geodezji i Kartografii');
    expect(g.attribution).toContain('ODbL terms');
    const zPunktem = raw.shelters.filter((s: any) => s.geo);
    expect(g.features.map((f: any) => f.id)).toEqual(zPunktem.map((s: any) => s.id));
    g.features.forEach((f: any, i: number) => {
      const s = zPunktem[i];
      expect(f.geometry).toEqual({ type: 'Point', coordinates: [s.geo.lng, s.geo.lat] });
      const [lng, lat] = f.geometry.coordinates;
      expect(lng > 14.1 && lng < 24.2 && lat > 49 && lat < 54.9, s.id).toBe(true);
      const { id, nazwa, typ, status, wojewodztwo, miasto, adres, telefon, www, geo_zrodlo, geo_dokladnosc } = s;
      expect(f.properties).toEqual({ id, nazwa, typ, status, wojewodztwo, miasto, adres, telefon, www, geo_zrodlo, geo_dokladnosc });
    });
  });
});

describe('dawne id', () => {
  it('by-id ma plik pod każdym obecnym i dawnym id', async () => {
    const slugi = ((byIdPaths as any)() as any[]).map((p) => p.params.slug);
    expect(slugi.sort()).toEqual(raw.shelters.flatMap((s: any) => [s.id, ...s.aliases]).sort());
    expect(new Set(slugi).size).toBe(slugi.length);
    for (const [dawne, nowe] of DAWNE_ID) {
      expect(slugi).toContain(dawne);
      const rekord = await json(byIdGet, { params: { slug: dawne } });
      expect(rekord.id).toBe(nowe);
      expect(rekord).toEqual(await json(byIdGet, { params: { slug: nowe } }));
      expect(getShelter(dawne)?.id).toBe(nowe);
    }
  });
});

describe('manifest i nagłówki', () => {
  it('manifest zachowuje dotychczasowe klucze i dodaje nowe', async () => {
    const m = await json(manifestGet);
    expect(m).toMatchObject({
      schema_version: '2.1',
      total_shelters: 243,
      license: 'CC-BY-4.0',
      endpoints: {
        manifest: '/api/v1/manifest.json',
        shelters_all: '/api/v1/shelters.json',
        shelters_by_wojewodztwo: '/api/v1/shelters/{wojewodztwo}.json',
        shelter_by_id: '/api/v1/shelters/by-id/{id}.json',
        schema: '/api/v1/schema.json',
        types: '/api/v1/types.d.ts',
        gminy: '/api/v1/gminy.json',
        shelters_csv: '/api/v1/shelters.csv',
        shelters_geojson: '/api/v1/shelters.geojson',
      },
      documentation: 'https://otwarteschroniska.org.pl/docs/',
      license_url: 'https://creativecommons.org/licenses/by/4.0/',
      total_gminy: 2479,
      attribution: { gminy: { nazwa: 'wetmapa.pl', url: 'https://wetmapa.pl/programy-gmin', licencja: 'CC BY 4.0' } },
    });
    expect(m.attribution.coordinates).toContain('© OpenStreetMap contributors');
    expect(m.attribution.coordinates).toContain('ODbL terms');
    expect(kluczeInterfejsu('Manifest').sort()).toEqual(Object.keys(m).sort());
  });

  it('vercel.json ustawia typy CSV i GeoJSON', () => {
    const naglowki = JSON.parse(plik('vercel.json')).headers;
    const typ = (source: string) => naglowki.find((h: any) => h.source === source)?.headers.find((h: any) => h.key === 'Content-Type')?.value;
    expect(typ('/api/v1/shelters.csv')).toBe('text/csv; charset=utf-8');
    expect(typ('/api/v1/shelters.geojson')).toBe('application/geo+json; charset=utf-8');
  });

  it('podpis wetmapa.pl stoi w README, LICENSE-DATA i na stronie ze schematem', () => {
    for (const f of ['README.md', 'LICENSE-DATA']) expect(plik(f), f).toContain('https://wetmapa.pl/programy-gmin');
    expect(plik('src/pages/docs/schema.astro')).toContain('gminy.zrodlo.url');
  });
});

describe('przykłady z dokumentacji', () => {
  const PRZYKLADY = ['schronisko-dla-gminy.mjs', 'mapa.html', 'domy-tymczasowe.mjs'];
  const API = 'https://otwarteschroniska.org.pl/api/v1/';
  const punkty: Record<string, unknown> = { 'gminy.json': gminyGet, 'shelters.json': raw.shelters, 'shelters.geojson': geojsonGet };

  /** Uruchamia kod przykładu z atrapą sieci; zwraca to, co wypisał. */
  async function uruchom(kod: string, globalne: Record<string, unknown> = {}): Promise<string> {
    const wypisane: string[] = [];
    const srodowisko = {
      fetch: async (url: string) => {
        expect(url.startsWith(API), url).toBe(true);
        const punkt = punkty[url.slice(API.length)];
        expect(punkt, url).toBeDefined();
        return typeof punkt === 'function' ? punkt({}) : new Response(JSON.stringify(punkt));
      },
      console: { log: (...a: unknown[]) => wypisane.push(a.join(' ')) },
      ...globalne,
    };
    const AsyncFunction = (async () => {}).constructor as any;
    await new AsyncFunction(...Object.keys(srodowisko), kod)(...Object.values(srodowisko));
    return wypisane.join('\n');
  }
  const gmina = (stan: string, warunek: (g: any) => boolean = () => true) => rawGminy.gminy.find((g: any) => g.stan === stan && warunek(g));
  const dlaGminy = (teryt: string) => {
    const kod = plik('src/examples/schronisko-dla-gminy.mjs');
    expect(kod).toContain("'0201011'");
    return uruchom(kod.replace("'0201011'", `'${teryt}'`));
  };
  const schronisko = (g: any) => raw.shelters.find((s: any) => s.id === g.wskazane[0].schroniska_id[0]);

  it('README i strona ze schematem pokazują dokładnie te pliki', () => {
    for (const p of PRZYKLADY) {
      expect(plik('README.md'), p).toContain(plik(`src/examples/${p}`).trim());
      expect(plik('src/pages/docs/schema.astro'), p).toContain(`../../examples/${p}?raw`);
    }
  });

  it('gmina z czynnym schroniskiem: nazwa i telefon', async () => {
    const g = gmina('czynne', (x) => !!schronisko(x).telefon);
    const wynik = await dlaGminy(g.teryt);
    expect(wynik).toContain(schronisko(g).nazwa);
    expect(wynik).toContain(schronisko(g).telefon);
  });

  it('gmina z kilkoma wskazaniami: każda nazwa z programu', async () => {
    // po jednej gminie na każdy układ stanów, np. czynne + nieustalone
    const wiele = new Map<string, any>(rawGminy.gminy.filter((g: any) => g.wskazane.length > 1)
      .map((g: any) => [g.wskazane.map((w: any) => w.stan).join(), g]));
    expect([...wiele.keys()]).toEqual(expect.arrayContaining(['czynne,nieustalone', 'czynne,zamkniete', 'nieustalone,nieustalone']));
    for (const g of wiele.values()) {
      const wynik = await dlaGminy(g.teryt);
      for (const w of g.wskazane) expect(wynik, g.teryt).toContain(w.nazwa_w_programie);
    }
  });

  it('czynne schronisko bez telefonu: urząd gminy i link do uchwały', async () => {
    const g = gmina('czynne', (x) => x.uchwala_url && x.wskazane.length === 1 && !schronisko(x).telefon);
    const wynik = await dlaGminy(g.teryt);
    expect(wynik).toContain(schronisko(g).nazwa);
    expect(wynik).not.toMatch(/null|undefined/);
    expect(wynik).toMatch(/urz[ęą]d/);
    expect(wynik).toContain(g.uchwala_url);
  });

  it('nieustalone, zamkniete, brak_danych i nieznany teryt nie wskazują schroniska', async () => {
    for (const stan of ['nieustalone', 'zamkniete', 'brak_danych']) {
      const g = gmina(stan, (x) => x.uchwala_url);
      const wynik = await dlaGminy(g.teryt);
      expect(wynik, stan).toMatch(/urz[ęą]d/);
      expect(wynik, stan).toContain(g.uchwala_url);
      expect(wynik, stan).not.toMatch(/null|undefined|tel\./);
      if (stan === 'zamkniete') expect(wynik).toContain('zakończyło działalność');
      if (stan === 'nieustalone') expect(wynik).toContain(g.wskazane[0].nazwa_w_programie);
    }
    const bezUchwaly = gmina('brak_danych', (x) => !x.uchwala_url) ?? gmina('czynne', (x) => !x.uchwala_url);
    expect(await dlaGminy(bezUchwaly.teryt)).not.toMatch(/null|undefined/);
    expect(await dlaGminy('9999999')).toContain('Nie ma gminy');
  });

  it('mapa: tylko czynne, przy punkcie bez dokładnego adresu „położenie przybliżone”', async () => {
    const kod = /<script type="module">([\s\S]*?)<\/script>/.exec(plik('src/examples/mapa.html'))![1];
    const dymki: Array<{ id: string; tekst: string }> = [];
    const mapa = { setView: () => mapa, attributionControl: { addAttribution: () => {} } };
    const L = {
      map: () => mapa,
      tileLayer: () => ({ addTo: () => {} }),
      geoJSON: (dane: any, opcje: any) => {
        for (const f of dane.features.filter(opcje.filter)) {
          opcje.onEachFeature(f, { bindPopup: (el: any) => dymki.push({ id: f.id, tekst: el.textContent }) });
        }
        return { addTo: () => {} };
      },
    };
    await uruchom(kod, { L, document: { createElement: () => ({ style: {} }) } });
    const czynne = raw.shelters.filter((s: any) => s.status === 'active' && s.geo);
    expect(dymki.map((d) => d.id)).toEqual(czynne.map((s: any) => s.id));
    dymki.forEach((d, i) => {
      expect(d.tekst).toContain(czynne[i].nazwa);
      expect(d.tekst).not.toMatch(/null|undefined/);
      expect(/położenie przybliżone/i.test(d.tekst), d.id).toBe(czynne[i].geo_dokladnosc !== 'adres');
    });
  });

  it('domy tymczasowe: wszystkie czynne rekordy z polem równym true', async () => {
    const wynik = (await uruchom(plik('src/examples/domy-tymczasowe.mjs'))).split('\n');
    const oczekiwane = raw.shelters.filter((s: any) => s.status === 'active' && s.dom_tymczasowy === true);
    expect(wynik.length).toBe(oczekiwane.length);
    oczekiwane.forEach((s: any, i: number) => expect(wynik[i]).toContain(s.nazwa));
    expect(wynik.join()).not.toMatch(/null|undefined/);
  });
});
