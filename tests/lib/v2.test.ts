// tests/lib/v2.test.ts
// Dataset v2.0: status and merged_into survive parsing, enums reject typos, schema.json and types.d.ts match the Zod schema.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { MasterDataSchema, ShelterSchema } from '../../src/schemas/shelter';
import { countByStatus, countActive, getUniqueWojewodztwa, loadShelters, pluralPl } from '../../src/lib/data';
import { GET as schemaGet } from '../../src/pages/api/v1/schema.json.ts';
import { GET as sheltersGet } from '../../src/pages/api/v1/shelters.json.ts';
import { GET as wojGet } from '../../src/pages/api/v1/shelters/[wojewodztwo].json.ts';
import { GET as byIdGet } from '../../src/pages/api/v1/shelters/by-id/[slug].json.ts';
import data from '../../src/data/master.json';

const OSM_ATTRIBUTION =
  'Współrzędne: Główny Urząd Geodezji i Kartografii (Państwowy Rejestr Granic, usługa UUG), przeliczone na WGS 84; część punktów: © OpenStreetMap contributors, dane na licencji ODbL, https://www.openstreetmap.org/copyright';

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

// Pola z master.json, których ta wersja API nie publikuje (decyzja 2026-12-25: wartości bez źródła).
const WITHHELD = ['kategorie_zwierzat'];

async function loadJsonSchema(): Promise<any> {
  const res = await (schemaGet as any)({});
  return res.json();
}

describe('master.json v2', () => {
  it('has 234 records and total_shelters 234', () => {
    const parsed = MasterDataSchema.parse(data);
    expect(parsed.shelters.length).toBe(234);
    expect(parsed.total_shelters).toBe(234);
    expect(parsed.schema_version).toBe('2.0');
  });

  it('parsing keeps every field of every record except the withheld ones', () => {
    const parsed = MasterDataSchema.parse(data);
    const expected = (data as any).shelters.map((s: any) => {
      const r = { ...s };
      for (const k of WITHHELD) delete r[k];
      return r;
    });
    expect(parsed.shelters).toEqual(expected);
  });

  it('kategorie_zwierzat is withheld: present in master.json, absent from every parsed record', () => {
    expect((data as any).shelters.some((s: any) => 'kategorie_zwierzat' in s)).toBe(true);
    expect(loadShelters().filter((s) => 'kategorie_zwierzat' in s).length).toBe(0);
  });

  it('API endpoints (shelters.json, wojewodztwo, by-id) do not publish kategorie_zwierzat', async () => {
    const all = await (sheltersGet as any)({}).json();
    expect(all.length).toBe(234);
    expect(all.filter((s: any) => 'kategorie_zwierzat' in s).length).toBe(0);
    for (const woj of getUniqueWojewodztwa()) {
      const list = await (wojGet as any)({ params: { wojewodztwo: woj } }).json();
      expect(list.filter((s: any) => 'kategorie_zwierzat' in s).length, woj).toBe(0);
    }
    for (const s of loadShelters()) {
      const rec = await (byIdGet as any)({ params: { slug: s.id } }).json();
      expect('kategorie_zwierzat' in rec, s.id).toBe(false);
    }
  });

  it('every parsed record has status', () => {
    const shelters = loadShelters();
    expect(shelters.every((s) => typeof s.status === 'string' && s.status.length > 0)).toBe(true);
  });

  it('status counts: active 212, closed 10, merged 3, unknown 9', () => {
    expect(countByStatus()).toEqual({ active: 212, closed: 10, merged: 3, unknown: 9 });
    expect(countActive()).toBe(212);
  });

  it('3 merged records have merged_into pointing to an active record; others have null', () => {
    const shelters = loadShelters();
    const byId = new Map(shelters.map((s) => [s.id, s]));
    const merged = shelters.filter((s) => s.status === 'merged');
    expect(merged.length).toBe(3);
    for (const s of merged) {
      expect(typeof s.merged_into).toBe('string');
      expect(byId.get(s.merged_into as string)?.status).toBe('active');
    }
    expect(shelters.filter((s) => s.status !== 'merged').every((s) => s.merged_into === null)).toBe(true);
  });

  it('Krotoszyn record has v2 values', () => {
    const krot = loadShelters().find((s) => s.id === 'krotoszyn-ceglarska-11');
    expect(krot?.nazwa).toBe('TOZ Krotoszyn');
    expect(krot?.status).toBe('active');
    expect(krot?.typ).toBe('schronisko');
    expect(krot?.telefon).toBe('+48 502 616 205');
    expect(krot?.telefon_dodatkowy).toBe('+48 660 662 191');
    expect(krot?.email).toBe('krotoszyn@eadopcje.org');
    expect(krot?.godziny).toBe('Pn. - Pt.: 11:00 - 15:00, Sobota: 10:00 - 15:00, Niedziela: 10:00 - 15:00');
  });

  it('pochodzenie entry with url null and stan_na null is kept', () => {
    const rec = loadShelters().find((s) => s.id === 'boleslaw-parkowa-60');
    expect(rec?.pochodzenie?.nazwa).toEqual({ zrodlo: 'nazwa nadana w bazie', url: null, stan_na: null });
  });
});

describe('MasterDataSchema rules (fixtures)', () => {
  const base = () => clone(data as any);

  it('rejects a merged record without merged_into', () => {
    const d = base();
    const m = d.shelters.find((s: any) => s.status === 'merged');
    m.merged_into = null;
    expect(MasterDataSchema.safeParse(d).success).toBe(false);
  });

  it('rejects merged_into pointing to a missing id', () => {
    const d = base();
    const m = d.shelters.find((s: any) => s.status === 'merged');
    m.merged_into = 'nie-ma-takiego-id';
    expect(MasterDataSchema.safeParse(d).success).toBe(false);
  });

  it('rejects merged_into on a record that is not merged', () => {
    const d = base();
    const a = d.shelters.find((s: any) => s.status === 'active');
    a.merged_into = d.shelters.find((s: any) => s.id !== a.id).id;
    expect(MasterDataSchema.safeParse(d).success).toBe(false);
  });

  it('rejects a record without status', () => {
    const d = base();
    delete d.shelters[0].status;
    expect(MasterDataSchema.safeParse(d).success).toBe(false);
  });

  it('rejects typos in closed lists (status, typ, confidence, potwierdzenie, zrodlo, geo_zrodlo)', () => {
    const typos: Array<(s: any) => void> = [
      (s) => { s.status = 'aktywne'; },
      (s) => { s.typ = 'fundacja'; },
      (s) => { s.confidence = 'hihg'; },
      (s) => { s.potwierdzenie = 'urzędowe'; },
      (s) => { s.pochodzenie.nazwa.zrodlo = 'strona schroniska'; },
      (s) => { s.geo_zrodlo = 'google'; },
      (s) => { s.geo_dokladnosc = 'ulica'; },
      (s) => { s.strona_stan = 'ok'; },
    ];
    for (const typo of typos) {
      const d = base();
      const rec = d.shelters.find((s: any) => s.id === 'krotoszyn-ceglarska-11');
      typo(rec);
      expect(MasterDataSchema.safeParse(d).success).toBe(false);
    }
  });

  it('accepts null in nullable enums and in pochodzenie url/stan_na', () => {
    const rec = clone((data as any).shelters.find((s: any) => s.id === 'krotoszyn-ceglarska-11'));
    rec.geo_zrodlo = null;
    rec.geo_dokladnosc = null;
    rec.strona_stan = null;
    rec.pochodzenie.nazwa = { zrodlo: 'źródło urzędowe', url: null, stan_na: null };
    expect(ShelterSchema.safeParse(rec).success).toBe(true);
  });
});

describe('schema.json and types.d.ts match the Zod schema', () => {
  it('schema.json properties keys = ShelterSchema.shape keys', async () => {
    const js = await loadJsonSchema();
    expect(Object.keys(js.properties).sort()).toEqual(Object.keys(ShelterSchema.shape).sort());
  });

  it('schema.json requires status and lists its 4 values', async () => {
    const js = await loadJsonSchema();
    expect(js.required).toContain('status');
    expect(js.properties.status.enum).toEqual(['active', 'closed', 'merged', 'unknown']);
    expect(js.properties.merged_into.type).toEqual(['string', 'null']);
  });

  it('schema.json carries the coordinates attribution and the ODbL sentence', async () => {
    const js = await loadJsonSchema();
    expect(js.properties.geo.description).toContain(OSM_ATTRIBUTION);
    expect(js.properties.geo_zrodlo.description).toContain('ODbL');
    expect(js.description).toContain(OSM_ATTRIBUTION);
  });

  it('pochodzenie is described as partial (only fields with a known source; missing key = undescribed)', async () => {
    const js = await loadJsonSchema();
    expect(js.properties.pochodzenie.description).toContain('only for fields whose source is known');
    expect(js.properties.pochodzenie.description).toContain('missing key = source not described');
    const src = readFileSync(new URL('../../public/api/v1/types.d.ts', import.meta.url), 'utf8');
    expect(src).toMatch(/\n\s+pochodzenie\?: Partial<Record<string, Pochodzenie>>;/);
    const docs = [
      readFileSync(new URL('../../CHANGELOG.md', import.meta.url), 'utf8'),
      readFileSync(new URL('../../src/pages/docs/changelog.astro', import.meta.url), 'utf8'),
      readFileSync(new URL('../../src/pages/docs/schema.astro', import.meta.url), 'utf8'),
    ];
    for (const d of docs) {
      expect(d).not.toMatch(/(for|of) each field|dla każdego pola|skąd pochodzi każde pole/);
    }
  });

  it('kategorie_zwierzat is not described in schema.json, types.d.ts or the docs field lists', async () => {
    const js = await loadJsonSchema();
    expect(Object.keys(js.properties)).not.toContain('kategorie_zwierzat');
    expect(Object.keys(ShelterSchema.shape)).not.toContain('kategorie_zwierzat');
    const types = readFileSync(new URL('../../public/api/v1/types.d.ts', import.meta.url), 'utf8');
    expect(types).not.toContain('kategorie_zwierzat');
    const schemaDoc = readFileSync(new URL('../../src/pages/docs/schema.astro', import.meta.url), 'utf8');
    expect(schemaDoc).not.toContain('kategorie_zwierzat');
    for (const f of ['../../CHANGELOG.md', '../../src/pages/docs/changelog.astro']) {
      const src = readFileSync(new URL(f, import.meta.url), 'utf8');
      const newFields = src.split('\n').find((l) => /New fields:|Nowe pola:/.test(l)) ?? '';
      expect(newFields, f).not.toBe('');
      expect(newFields, f).not.toContain('kategorie_zwierzat');
    }
  });

  it('types.d.ts declares every ShelterSchema field in interface Shelter', () => {
    const src = readFileSync(new URL('../../public/api/v1/types.d.ts', import.meta.url), 'utf8');
    const body = src.slice(src.indexOf('export interface Shelter {'), src.indexOf('export interface MasterData'));
    for (const key of Object.keys(ShelterSchema.shape)) {
      expect(body, key).toMatch(new RegExp(`\\n\\s+${key}\\??:`));
    }
  });
});

describe('pluralPl', () => {
  it('picks the Polish plural form', () => {
    const f = (n: number) => pluralPl(n, 'rekord', 'rekordy', 'rekordów');
    expect([1, 2, 4, 5, 12, 14, 22, 212, 234, 115].map(f)).toEqual(
      ['rekord', 'rekordy', 'rekordy', 'rekordów', 'rekordów', 'rekordów', 'rekordy', 'rekordów', 'rekordy', 'rekordów'],
    );
  });
});
