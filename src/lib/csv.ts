// Zbiór jako CSV: UTF-8 z BOM (żeby Excel czytał polskie znaki), przecinek, cudzysłów według RFC 4180, CRLF.
// Kolumny = klucze ShelterSchema bez `pochodzenie`; `geo` to `lat` i `lng`, `potrzeby` to `potrzeby` i `potrzeby_stan_na`.

import { ShelterSchema, type Shelter } from '../schemas/shelter';

type Wartosc = string | number | boolean | readonly string[] | null | undefined;

const KLUCZE = (Object.keys(ShelterSchema.shape) as Array<keyof Shelter>).filter((k) => k !== 'pochodzenie');

/** Kolumny jednego pola: para [nazwa kolumny, wartość]. */
function kolumny(s: Shelter, klucz: keyof Shelter): Array<[string, Wartosc]> {
  if (klucz === 'geo') return [['lat', s.geo?.lat], ['lng', s.geo?.lng]];
  if (klucz === 'potrzeby') return [['potrzeby', s.potrzeby?.rzeczy], ['potrzeby_stan_na', s.potrzeby?.stan_na]];
  return [[klucz, s[klucz] as Wartosc]];
}

function komorka(v: Wartosc): string {
  const tekst = Array.isArray(v) ? v.join('|') : String(v ?? '');
  return /[",\r\n]/.test(tekst) ? `"${tekst.replaceAll('"', '""')}"` : tekst;
}

export function toCsv(shelters: Shelter[]): string {
  const rekordy = shelters.map((s) => KLUCZE.flatMap((k) => kolumny(s, k)));
  const naglowek = rekordy[0].map(([nazwa]) => nazwa);
  const wiersze = [naglowek, ...rekordy.map((r) => r.map(([, wartosc]) => komorka(wartosc)))];
  return '\uFEFF' + wiersze.map((w) => w.join(',') + '\r\n').join('');
}
