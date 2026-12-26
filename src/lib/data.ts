// Wczytanie i sprawdzenie master.json i gminy.json przy budowie (raz na budowę).

import { MasterDataSchema, ShelterSchema, STATUSY, type Shelter, type MasterData, type ShelterStatus } from '../schemas/shelter';
import { gminyFileSchema, type GminyFile } from '../schemas/gminy';
import rawData from '../data/master.json';
import rawGminy from '../data/gminy.json';

let _cache: MasterData | null = null;
let _gminy: GminyFile | null = null;

/** Każdy rekord ma wszystkie pola schematu, także puste (tak obiecuje schema.json). Zod przepuszcza brak pola, które jest `.optional()`. */
function assertAllFields(shelters: ReadonlyArray<{ id: string }>): void {
  for (const s of shelters) {
    for (const field of Object.keys(ShelterSchema.shape)) {
      if (!(field in s)) throw new Error(`master.json: record ${s.id} has no field ${field}`);
    }
  }
}

/** Cały zbiór danych. Pada, gdy dane nie pasują do schematu albo rekord nie ma któregoś pola. */
export function loadMasterData(): MasterData {
  if (_cache) return _cache;
  const master = MasterDataSchema.parse(rawData);
  assertAllFields(rawData.shelters);
  _cache = master;
  return _cache;
}

/** Gminy i wskazane schroniska. Pada, gdy plik nie zgadza się ze schroniskami. */
export function loadGminy(): GminyFile {
  if (_gminy) return _gminy;
  _gminy = gminyFileSchema(loadShelters()).parse(rawGminy);
  return _gminy;
}

/** Tablica wszystkich rekordów (także przytuliska, organizacje, zamknięte i połączone; liczba = total_shelters). */
export function loadShelters(): Shelter[] {
  return loadMasterData().shelters;
}

/** Pojedyncze schronisko po ID, także po dawnym ID z `aliases`. Zwraca null jeśli nie znalezione. */
export function getShelter(id: string): Shelter | null {
  const shelters = loadShelters();
  return shelters.find((s) => s.id === id) ?? shelters.find((s) => s.aliases?.includes(id)) ?? null;
}

/** Schroniska w danym województwie (slug, np. "dolnoslaskie"). */
export function getSheltersByWojewodztwo(wojewodztwo: string): Shelter[] {
  return loadShelters().filter((s) => s.wojewodztwo === wojewodztwo);
}

/** Województwa obecne w danych, alfabetycznie. */
export function getUniqueWojewodztwa(): string[] {
  return Array.from(new Set(loadShelters().map((s) => s.wojewodztwo))).sort();
}

/** Liczba rekordów w każdym statusie (active, closed, merged, unknown). */
export function countByStatus(shelters: Shelter[] = loadShelters()): Record<ShelterStatus, number> {
  const counts = Object.fromEntries(STATUSY.map((st) => [st, 0])) as Record<ShelterStatus, number>;
  for (const s of shelters) counts[s.status] += 1;
  return counts;
}

/** Liczba czynnych rekordów (status active). Obejmuje też przytuliska i organizacje (pole `typ`). */
export function countActive(shelters: Shelter[] = loadShelters()): number {
  return shelters.filter((s) => s.status === 'active').length;
}

/** Polska odmiana rzeczownika po liczbie: 1 rekord, 2-4 rekordy (bez 12-14), 5+ rekordów. */
export function pluralPl(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const d = n % 10;
  const h = n % 100;
  return d >= 2 && d <= 4 && !(h >= 12 && h <= 14) ? few : many;
}

const MIESIACE_PL = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];

/** Data z danych (YYYY-MM-DD, także z godziną) jako „24 grudnia 2026”; zła wartość = błąd budowy. */
export function formatDatePl(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  const mies = m ? Number(m[2]) : 0;
  const dzien = m ? Number(m[3]) : 0;
  if (!m || mies < 1 || mies > 12 || dzien < 1 || dzien > 31) {
    throw new Error(`formatDatePl: niepoprawna data "${iso}"`);
  }
  return `${dzien} ${MIESIACE_PL[mies - 1]} ${m[1]}`;
}
