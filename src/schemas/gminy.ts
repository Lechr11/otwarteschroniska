// Schemat Zod gminy.json: które schronisko wskazuje program opieki nad zwierzętami w każdej gminie.
// Obiekty są ścisłe (nieznany klucz = błąd), żeby nowe pole nie zniknęło po cichu z API.
// Spójność ze schroniskami (id istnieje, stan zgadza się ze statusem) pilnuje, żeby nikt nie pojechał w złe miejsce.

import { z } from 'zod';
import { WOJEWODZTWA, type Shelter, type ShelterStatus } from './shelter';

export const RODZAJE_GMIN = ['miejska', 'wiejska', 'miejsko-wiejska'] as const;
// Kolejność ma znaczenie: tak stoją wskazania w gminie, a stan gminy = stan pierwszego.
export const STANY_WSKAZANIA = ['czynne', 'nieustalone', 'zamkniete'] as const;
export const STANY_GMINY = [...STANY_WSKAZANIA, 'brak_danych'] as const;

export const WskazanieSchema = z.strictObject({
  nazwa_w_programie: z.string().min(1),
  stan: z.enum(STANY_WSKAZANIA),
  schroniska_id: z.array(z.string()),
});

export const GminaSchema = z.strictObject({
  teryt: z.string().regex(/^\d{7}$/),
  gmina: z.string().min(1),
  rodzaj: z.enum(RODZAJE_GMIN),
  powiat: z.string().min(1),
  wojewodztwo: z.enum(WOJEWODZTWA),
  stan: z.enum(STANY_GMINY),
  uchwala_url: z.string().nullable(),
  uchwala_data: z.string().nullable(),
  wskazane: z.array(WskazanieSchema),
});

const STATUS_STANU: Record<(typeof STANY_WSKAZANIA)[number], ShelterStatus | null> = {
  czynne: 'active',
  nieustalone: null,
  zamkniete: 'closed',
};

/** Schema całego gminy.json, sprawdzana razem z rekordami schronisk. */
export function gminyFileSchema(shelters: Shelter[]) {
  const statusy = new Map(shelters.map((s) => [s.id, s.status]));
  return z
    .strictObject({
      rok: z.number().int(),
      stan_na: z.string(),
      generated_at: z.string(),
      license: z.string(),
      zrodlo: z.strictObject({
        nazwa: z.string(),
        url: z.string(),
        licencja: z.string(),
        licencja_url: z.string(),
        zmiany: z.string(),
      }),
      total_gminy: z.number().int().positive(),
      gminy: z.array(GminaSchema),
    })
    .superRefine((plik, ctx) => {
      const blad = (message: string) => ctx.addIssue({ code: 'custom', path: ['gminy'], message });
      if (plik.total_gminy !== plik.gminy.length) blad(`total_gminy is ${plik.total_gminy}, but there are ${plik.gminy.length} records`);
      if (new Set(plik.gminy.map((g) => g.teryt)).size !== plik.gminy.length) blad('teryt is not unique');
      for (const g of plik.gminy) {
        const kolejnosc = g.wskazane.map((w) => STANY_WSKAZANIA.indexOf(w.stan));
        if (g.stan !== (g.wskazane[0]?.stan ?? 'brak_danych') || kolejnosc.some((n, i) => i > 0 && n < kolejnosc[i - 1])) {
          blad(`${g.teryt} ${g.gmina}: stan does not match wskazane`);
        }
        for (const w of g.wskazane) {
          const status = STATUS_STANU[w.stan];
          if ((status === null) !== (w.schroniska_id.length === 0)) blad(`${g.teryt} ${g.gmina}: schroniska_id does not match stan ${w.stan}`);
          for (const id of w.schroniska_id) {
            if (statusy.get(id) !== status) blad(`${g.teryt} ${g.gmina}: ${id} has status ${statusy.get(id) ?? 'missing'}, expected ${status}`);
          }
        }
      }
    });
}

export type GminyFile = z.infer<ReturnType<typeof gminyFileSchema>>;
