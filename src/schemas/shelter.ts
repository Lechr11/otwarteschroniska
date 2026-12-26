// Schemat Zod rekordu i całego master.json, schema_version 2.1.
// Każde publikowane pole rekordu v2 jest tu wymienione: z.object wycina pola, których nie zna, więc brak pola = brak go w API.
// Kolejność pól = kolejność kolumn w shelters.csv (src/lib/csv.ts).
// Zamknięte spisy wartości to enumy: literówka w danych wywraca budowę zamiast trafić do API.
// Ręczny opis tych pól: src/pages/api/v1/schema.json.ts i public/api/v1/types.d.ts (test pilnuje zgodności kluczy).

import { z } from 'zod';

export const STATUSY = ['active', 'closed', 'merged', 'unknown'] as const;
export const TYPY = ['schronisko', 'przytulisko', 'organizacja'] as const;
export const CONFIDENCE = ['low', 'medium', 'high'] as const;
export const POTWIERDZENIA = ['urzedowe', 'strona', 'brak'] as const;
export const GEO_ZRODLA = ['gugik', 'osm'] as const;
export const GEO_DOKLADNOSCI = ['adres', 'miejscowosc'] as const;
export const STRONA_STANY = ['dziala', 'nie_odpowiada', 'inna_tresc', 'brak_strony'] as const;
export const KATEGORIE_ZWIERZAT = ['psy', 'koty', 'inne'] as const;
export const KASTRACJA = ['przed_adopcja', 'obowiazek_w_umowie'] as const;
export const ADOPCJA_KROKI = [
  'ankieta', 'rozmowa', 'wizyta_w_schronisku', 'spacer_zapoznawczy',
  'wizyta_przedadopcyjna', 'umowa', 'wizyta_poadopcyjna',
] as const;
export const SPACERY = ['wolontariusze', 'adoptujacy', 'kazdy'] as const;
export const WOJEWODZTWA = [
  'dolnoslaskie', 'kujawsko-pomorskie', 'lubelskie', 'lubuskie',
  'lodzkie', 'malopolskie', 'mazowieckie', 'opolskie',
  'podkarpackie', 'podlaskie', 'pomorskie', 'slaskie',
  'swietokrzyskie', 'warminsko-mazurskie', 'wielkopolskie', 'zachodniopomorskie',
] as const;

// Dozwolone podpisy źródeł w `pochodzenie.*.zrodlo`.
export const ZRODLO_PODPISY = [
  'strona schroniska (odczyt automatyczny)',
  'strona schroniska lub instytucji',
  'źródło urzędowe',
  'rejestr Głównego Inspektoratu Weterynarii',
  'rejestr Inspekcji Weterynaryjnej',
  'wykaz Wojewódzkiego Inspektoratu Weterynarii w Gdańsku',
  'wykaz Wojewódzkiego Inspektoratu Weterynarii w Olsztynie',
  'katalog schronisk',
  'pierwsza wersja bazy',
  'wartość po weryfikacji',
  'nazwa nadana w bazie',
] as const;

export const PochodzenieSchema = z.object({
  zrodlo: z.enum(ZRODLO_PODPISY),
  url: z.string().nullable(),
  stan_na: z.string().nullable(),
});

// Schema pojedynczego schroniska (rekord w `shelters[]`).
// Luźne: email i www (zwykłe stringi).
// Pola tak/nie o adopcji mają tylko `true` albo `null`: null = nie mamy informacji, nigdy „nie”.
export const ShelterSchema = z.object({
  id: z.string().min(1),
  aliases: z.array(z.string()).optional(),
  nazwa: z.string().min(1),
  podmiot_prowadzacy: z.string().nullable().optional(),
  typ: z.enum(TYPY).optional(),
  kategorie_zwierzat: z.array(z.enum(KATEGORIE_ZWIERZAT)).optional(),
  wojewodztwo: z.string().min(1),
  powiat: z.string().nullable().optional(),
  gmina: z.string().nullable().optional(),
  miasto: z.string().min(1),
  kod_pocztowy: z.string().regex(/^\d{2}-\d{3}$/).nullable().optional(),
  adres: z.string().nullable().optional(),
  geo: z.object({
    lat: z.number(),
    lng: z.number(),
  }).nullable().optional(),
  telefon: z.string().nullable().optional(),
  telefon_dodatkowy: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  www: z.string().nullable().optional(),
  facebook: z.string().nullable().optional(),
  instagram: z.string().nullable().optional(),
  godziny_otwarcia: z.string().nullable().optional(),
  status: z.enum(STATUSY),
  merged_into: z.string().min(1).nullable().optional(),
  weryfikacja_data: z.string().nullable().optional(),
  confidence: z.enum(CONFIDENCE).optional(),
  single_source: z.boolean().optional(),
  data_quality_score: z.number().min(0).max(1).optional(),
  manual_review_recommended: z.boolean().optional(),
  zrodla: z.array(z.string()).optional(),
  data_source_type: z.string().nullable().optional(),
  discovered_via: z.array(z.string()).optional(),
  license: z.string().optional(),
  notatki: z.string().nullable().optional(),
  opt_out: z.boolean().optional(),
  godziny: z.string().nullable().optional(),
  telefon_interwencyjny: z.string().nullable().optional(),
  vet_id: z.string().nullable().optional(),
  potwierdzenie: z.enum(POTWIERDZENIA).optional(),
  pochodzenie: z.record(z.string(), PochodzenieSchema).optional(),
  geo_zrodlo: z.enum(GEO_ZRODLA).nullable().optional(),
  geo_dokladnosc: z.enum(GEO_DOKLADNOSCI).nullable().optional(),
  adopcje_url: z.string().nullable().optional(),
  wolontariat_url: z.string().nullable().optional(),
  wsparcie_url: z.string().nullable().optional(),
  krs: z.string().nullable().optional(),
  gminy_obslugiwane: z.string().nullable().optional(),
  strona_stan: z.enum(STRONA_STANY).nullable().optional(),
  czip_przed_adopcja: z.literal(true).nullable().optional(),
  kastracja: z.array(z.enum(KASTRACJA)).optional(),
  adopcja_kroki: z.array(z.enum(ADOPCJA_KROKI)).optional(),
  adopcja_od_wieku: z.number().int().nullable().optional(),
  adopcja_oplata: z.string().nullable().optional(),
  adopcja_wirtualna: z.literal(true).nullable().optional(),
  dom_tymczasowy: z.literal(true).nullable().optional(),
  spacery: z.array(z.enum(SPACERY)).optional(),
  wolontariat_od_wieku: z.number().int().nullable().optional(),
  wizyta_po_umowieniu: z.literal(true).nullable().optional(),
  potrzeby: z.object({
    rzeczy: z.array(z.string()),
    stan_na: z.string(),
  }).nullable().optional(),
  krs_dotyczy: z.string().nullable().optional(),
  krs_cel: z.string().nullable().optional(),
  rok_zalozenia: z.number().int().nullable().optional(),
  telefon_adopcje: z.string().nullable().optional(),
  ankieta_url: z.string().nullable().optional(),
  regulamin_url: z.string().nullable().optional(),
  opis: z.string().nullable().optional(),
});

// Schema całego master.json (z metadata + tablicą schronisk).
// Reguła: status === 'merged' ⇔ merged_into niepusty i wskazuje istniejące id.
export const MasterDataSchema = z
  .object({
    schema_version: z.string(),
    generated_at: z.string(),
    total_shelters: z.number().int().positive(),
    license: z.string(),
    shelters: z.array(ShelterSchema),
  })
  .superRefine((master, ctx) => {
    const ids = new Set(master.shelters.map((s) => s.id));
    // Dawne id ma własny plik w by-id, więc nie może nadpisać innego rekordu.
    const adresy = master.shelters.flatMap((s) => [s.id, ...(s.aliases ?? [])]);
    adresy.filter((a, i) => adresy.indexOf(a) !== i).forEach((a) => {
      ctx.addIssue({ code: 'custom', path: ['shelters'], message: `id or alias ${a} is not unique` });
    });
    master.shelters.forEach((s, i) => {
      const hasTarget = typeof s.merged_into === 'string' && s.merged_into.length > 0;
      if (s.status === 'merged' && !hasTarget) {
        ctx.addIssue({ code: 'custom', path: ['shelters', i, 'merged_into'], message: `merged record ${s.id} has no merged_into` });
      }
      if (s.status !== 'merged' && s.merged_into != null) {
        ctx.addIssue({ code: 'custom', path: ['shelters', i, 'merged_into'], message: `record ${s.id} is not merged but has merged_into` });
      }
      if (hasTarget && !ids.has(s.merged_into as string)) {
        ctx.addIssue({ code: 'custom', path: ['shelters', i, 'merged_into'], message: `merged_into of ${s.id} points to a missing id` });
      }
    });
  });

export type Shelter = z.infer<typeof ShelterSchema>;
export type ShelterStatus = (typeof STATUSY)[number];
export type MasterData = z.infer<typeof MasterDataSchema>;
