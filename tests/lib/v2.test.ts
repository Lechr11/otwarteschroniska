// Dataset v2: status and merged_into survive parsing, enums reject typos, schema.json and types.d.ts match the Zod schema.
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

async function loadJsonSchema(): Promise<any> {
  const res = await (schemaGet as any)({});
  return res.json();
}

describe('master.json v2', () => {
  it('has 243 records and total_shelters 243', () => {
    const parsed = MasterDataSchema.parse(data);
    expect(parsed.shelters.length).toBe(243);
    expect(parsed.total_shelters).toBe(243);
    expect(parsed.schema_version).toBe('2.1');
  });

  it('API endpoints (shelters.json, wojewodztwo, by-id) publish kategorie_zwierzat, only with a source', async () => {
    const all = await (sheltersGet as any)({}).json();
    expect(all).toEqual((data as any).shelters);
    const filled = all.filter((s: any) => s.kategorie_zwierzat.length > 0);
    expect(filled.length).toBe(123);
    expect(filled.every((s: any) => s.pochodzenie.kategorie_zwierzat)).toBe(true);
    for (const woj of getUniqueWojewodztwa()) {
      const list = await (wojGet as any)({ params: { wojewodztwo: woj } }).json();
      expect(list, woj).toEqual(all.filter((s: any) => s.wojewodztwo === woj));
    }
    for (const s of all) {
      expect(await (byIdGet as any)({ params: { slug: s.id } }).json(), s.id).toEqual(s);
    }
  });

  it('every parsed record has status', () => {
    const shelters = loadShelters();
    expect(shelters.every((s) => typeof s.status === 'string' && s.status.length > 0)).toBe(true);
  });

  it('status counts: active 221, closed 10, merged 3, unknown 9', () => {
    expect(countByStatus()).toEqual({ active: 221, closed: 10, merged: 3, unknown: 9 });
    expect(countActive()).toBe(221);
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
    expect(src).toMatch(/\n\s+pochodzenie: Partial<Record<string, Pochodzenie>>;/);
  });

  it('types.d.ts declares every ShelterSchema field in interface Shelter', () => {
    const src = readFileSync(new URL('../../public/api/v1/types.d.ts', import.meta.url), 'utf8');
    const body = src.slice(src.indexOf('export interface Shelter {'), src.indexOf('export type SheltersResponse'));
    for (const key of Object.keys(ShelterSchema.shape)) {
      expect(body, key).toMatch(new RegExp(`\\n\\s+${key}:`));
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
