// Opisy dla programistów: types.d.ts i schema.json zgadzają się z każdym rekordem.
import { describe, it, expect } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
// ajv jest w package-lock.json jako zależność @astrojs/check
import Ajv2020 from 'ajv/dist/2020.js';
import { ShelterSchema } from '../../src/schemas/shelter';
import { GminaSchema } from '../../src/schemas/gminy';
import { GET as schemaGet } from '../../src/pages/api/v1/schema.json.ts';
import { GET as manifestGet } from '../../src/pages/api/v1/manifest.json.ts';
import data from '../../src/data/master.json';

const rekordy = (data as any).shelters as any[];
const klucze = Object.keys(ShelterSchema.shape);
const sciezka = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const plik = (p: string) => readFileSync(sciezka(p), 'utf8');
/** Tekst bez znaczników, z pojedynczymi spacjami. */
const tekst = (p: string) => plik(p).replace(/<[^>]+>|`/g, '').replace(/\s+/g, ' ');

const schemat = async () => (await (schemaGet as any)({})).json();

describe('schema.json', () => {
  it('wymaga każdego pola i przyjmuje cały shelters.json jako tablicę', async () => {
    const js = await schemat();
    expect(js.required).toEqual(Object.keys(js.properties));
    expect([...js.required].sort()).toEqual([...klucze].sort());

    const ajv = new (Ajv2020 as any)({ allErrors: true, allowUnionTypes: true });
    ajv.addSchema(js);
    // Dokładnie ten schemat podaje strona ze schematem.
    const tablica = { type: 'array', items: { $ref: 'https://otwarteschroniska.org.pl/api/v1/schema.json' } };
    expect(plik('src/pages/docs/schema.astro')).toContain('{ "type": "array", "items": { "$ref": "https://otwarteschroniska.org.pl/api/v1/schema.json" } }');
    const sprawdz = ajv.compile(tablica);
    expect(sprawdz(rekordy), JSON.stringify(sprawdz.errors?.slice(0, 3))).toBe(true);
    expect(rekordy.length).toBe(243);

    for (const k of klucze) {
      const { [k]: _, ...bez } = rekordy[0];
      expect(sprawdz([bez]), `bez ${k}`).toBe(false);
    }
    expect(sprawdz([{ ...rekordy[0], status: 'aktywne' }])).toBe(false);
  });
});

/** Błędy kompilacji programu, który importuje types.d.ts pobrany według instrukcji. */
function bledy(kod: string): string[] {
  const katalog = mkdtempSync(join(tmpdir(), 'typy-'));
  try {
    writeFileSync(join(katalog, 'otwarteschroniska.d.ts'), plik('public/api/v1/types.d.ts'));
    writeFileSync(join(katalog, 'program.ts'), kod);
    const program = ts.createProgram([join(katalog, 'program.ts')], {
      strict: true, noEmit: true, types: [], lib: ['lib.es2022.d.ts'],
      module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022,
    });
    return ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' ').slice(0, 300));
  } finally {
    rmSync(katalog, { recursive: true, force: true });
  }
}

describe('types.d.ts', () => {
  it('każdy z 243 rekordów pasuje do typu Shelter, a brak pola to błąd', () => {
    const program = (lista: unknown) => `import type { SheltersResponse } from './otwarteschroniska';\nexport const d: SheltersResponse = ${JSON.stringify(lista)};`;
    expect(bledy(program(rekordy))).toEqual([]);
    const { typ: _, ...bezTypu } = rekordy[0];
    expect(bledy(program([bezTypu])).join()).toContain("'typ'");
    expect(bledy(program([{ ...rekordy[0], nieznane: 1 }])).join()).toMatch(/may only specify known properties.*nieznane/);
  }, 120_000);

  it('pola są zawsze obecne, a odpowiedzi mają nazwane typy', () => {
    const src = plik('public/api/v1/types.d.ts');
    expect(src).not.toMatch(/^\s+\w+\?:/m);
    expect(src).not.toMatch(/master\.json|public\/api/);
    expect(src.split('\n')[0]).toBe('// https://otwarteschroniska.org.pl/api/v1/types.d.ts');
    expect(bledy(`import type { Shelter, SheltersResponse, ShelterResponse } from './otwarteschroniska';
      export const f = (a: SheltersResponse, b: ShelterResponse): Shelter[] => [...a, b];
      export const g = (s: Shelter): number => s.typ.length + s.aliases.length + s.zrodla.length;`)).toEqual([]);
  }, 120_000);
});

describe('types.d.ts: MasterData', () => {
  it('zostaje jako typ przestarzały, a changelogi mówią, czego używać', () => {
    const src = plik('public/api/v1/types.d.ts');
    expect(src).toContain('/** @deprecated Not returned by any endpoint. Use SheltersResponse. */\nexport interface MasterData {');
    expect(src.match(/MasterData/g)?.length).toBe(1);
    expect(bledy(`import type { MasterData } from './otwarteschroniska';
      export const f = (m: MasterData): string => m.schema_version + m.generated_at + m.license + m.total_shelters + m.shelters[0].id;`)).toEqual([]);
    expect(tekst('CHANGELOG.md')).toContain('MasterData is deprecated, use SheltersResponse');
    expect(tekst('src/pages/docs/changelog.astro')).toContain('MasterData jest przestarzały, użyj SheltersResponse');
  }, 120_000);
});

describe('teksty', () => {
  const ZASADA = 'Adres /api/v1/ zostaje stały. Zapowiedź zmiany niezgodnej z poprzednią wersją pojawia się w historii zmian co najmniej 30 dni wcześniej. '
    + 'Dane są aktualizowane mniej więcej raz na kwartał; datę podaje strona główna i manifest.';

  it('zasada wersji ma to samo brzmienie w README i obu changelogach', () => {
    for (const f of ['README.md', 'CHANGELOG.md', 'src/pages/docs/changelog.astro']) expect(tekst(f), f).toContain(ZASADA);
  });

  it('każde pole ma na stronie własny punkt z opisem po dwukropku', () => {
    const strona = plik('src/pages/docs/schema.astro');
    const punkty = [...strona.matchAll(/<li><code>(\w+)<\/code>: (.+)<\/li>/g)];
    const opis = new Map(punkty.map((m) => [m[1], m[2]]));
    expect(punkty.length).toBe(opis.size + klucze.concat(Object.keys(GminaSchema.shape)).filter((k, i, a) => a.indexOf(k) !== i).length);
    for (const k of [...klucze, ...Object.keys(GminaSchema.shape)]) expect(opis.get(k)?.length ?? 0, k).toBeGreaterThan(10);
  });

  it('README kończy się sekcją English', () => {
    const naglowki = [...plik('README.md').replace(/```[\s\S]*?```/g, '').matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    expect(naglowki.at(-1)).toBe('English');
  });

  it('przykłady w README sprawdzają odpowiedź serwera', () => {
    const bloki = [...plik('README.md').matchAll(/```(\w+)\n([\s\S]*?)```/g)];
    for (const [, jezyk, kod] of bloki) {
      if (/fetch\(/.test(kod)) expect(kod, kod.slice(0, 80)).toContain('.ok) throw');
      if (jezyk === 'python') { expect(kod).toContain('raise_for_status()'); expect(kod).toContain('timeout='); }
      if (/^curl .*\| jq/m.test(kod)) { expect(kod).toContain('curl -s '); expect(kod).toMatch(/wymaga jq/i); }
    }
    expect(bloki.length).toBeGreaterThan(5);
  });
});

describe('/docs/', () => {
  it('wymienia każdy adres z manifestu', async () => {
    const { endpoints } = await (await (manifestGet as any)({})).json();
    // {'{id}'} w Astro to {id} na stronie
    // <wbr /> to tylko miejsce złamania wiersza w adresie
    const strona = plik('src/pages/docs/index.astro').replaceAll('<wbr />', '').replace(/\{'(\{\w+\})'\}/g, '$1');
    const adresy = Object.values(endpoints) as string[];
    expect(adresy.length).toBeGreaterThanOrEqual(9);
    for (const a of adresy) expect(strona).toContain(`<code>${a}</code>`);
  });

  it('lista pól manifestu ma total_gminy i attribution', () => {
    const lista = /Najważniejsze pola manifestu[\s\S]*?<\/ul>/.exec(plik('src/pages/docs/index.astro'))?.[0] ?? '';
    for (const k of ['total_gminy', 'attribution']) expect(lista, k).toContain(`<li><code>${k}</code>: `);
  });

  it('„Jak cytować” podaje źródło gminy.json', () => {
    const cytowanie = /<h2 id="cytowanie">[\s\S]*?(?=<h2)/.exec(plik('src/pages/docs/index.astro'))?.[0] ?? '';
    expect(cytowanie.replace(/<[^>]+>/g, '')).toContain('Jeśli używasz gminy.json, podaj też źródło: wetmapa.pl (https://wetmapa.pl/programy-gmin), CC BY 4.0.');
  });
});
