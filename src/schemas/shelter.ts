// src/schemas/shelter.ts
// Zod schema dla rekordu schroniska + master.json (top-level package), schema_version 2.0.
// Każde publikowane pole rekordu v2 jest tu wymienione: z.object wycina pola, których nie zna, więc brak pola = brak go w API.
// Celowo pominięte (wycinane z API): kategorie_zwierzat — wartości bez źródła, wróci z następną wersją bazy (decyzja 2026-12-25).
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

// Podpisy źródeł w `pochodzenie.*.zrodlo` (wartości słownika PODPISY bazy schronisk, bez powtórzeń).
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
// Luźne: id (3 id mają znaki spoza ASCII, poprawa zapowiedziana w changelogu), email i www (zwykłe stringi).
export const ShelterSchema = z.object({
  id: z.string().min(1),
  aliases: z.array(z.string()).optional(),
  nazwa: z.string().min(1),
  podmiot_prowadzacy: z.string().nullable().optional(),
  typ: z.enum(TYPY).optional(),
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
