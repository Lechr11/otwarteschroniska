// src/lib/data.ts
// Load + query helpers dla master.json (parsowanie + walidacja Zod w build-time).
// Cached przez moduł, 1 parse per build.

import { MasterDataSchema, STATUSY, type Shelter, type MasterData, type ShelterStatus } from '../schemas/shelter';
import rawData from '../data/master.json';

let _cache: MasterData | null = null;

/** Załaduj cały dataset (Zod parsed, cached). Pada przy invalid schema. */
export function loadMasterData(): MasterData {
  if (_cache) return _cache;
  _cache = MasterDataSchema.parse(rawData);
  return _cache;
}

/** Tablica wszystkich rekordów (także przytuliska, organizacje, zamknięte i połączone; liczba = total_shelters). */
export function loadShelters(): Shelter[] {
  return loadMasterData().shelters;
}

/** Pojedyncze schronisko po ID (stable). Zwraca null jeśli nie znalezione. */
export function getShelter(id: string): Shelter | null {
  return loadShelters().find((s) => s.id === id) ?? null;
}

/** Schroniska w danym województwie (slug, np. "dolnoslaskie"). */
export function getSheltersByWojewodztwo(wojewodztwo: string): Shelter[] {
  return loadShelters().filter((s) => s.wojewodztwo === wojewodztwo);
}

/** Unikalne województwa obecne w datasecie (sortowane alfabetycznie). */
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
