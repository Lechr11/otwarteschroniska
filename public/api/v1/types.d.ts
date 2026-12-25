// public/api/v1/types.d.ts
// Polish Animal Shelters Open Dataset v2.0 · TypeScript types
// License: CC-BY 4.0 (data) | https://otwarteschroniska.org.pl
// Coordinates: Współrzędne: Główny Urząd Geodezji i Kartografii (Państwowy Rejestr Granic, usługa UUG), przeliczone na WGS 84; część punktów: © OpenStreetMap contributors, dane na licencji ODbL, https://www.openstreetmap.org/copyright
// The CC-BY 4.0 licence of this dataset does not change the ODbL terms that apply to points with geo_zrodlo "osm".
//
// Usage (TypeScript does not load types from a URL; download the file first):
//   curl -o otwarteschroniska.d.ts https://otwarteschroniska.org.pl/api/v1/types.d.ts
//   import type { Shelter } from './otwarteschroniska';

/** Voivodeship slug (Polish administrative region), lowercased without diacritics */
export type Wojewodztwo =
  | 'dolnoslaskie' | 'kujawsko-pomorskie' | 'lubelskie' | 'lubuskie'
  | 'lodzkie' | 'malopolskie' | 'mazowieckie' | 'opolskie'
  | 'podkarpackie' | 'podlaskie' | 'pomorskie' | 'slaskie'
  | 'swietokrzyskie' | 'warminsko-mazurskie' | 'wielkopolskie' | 'zachodniopomorskie';

/** Operating status. Every endpoint returns all statuses: filter by `status === 'active'` to show operating places. */
export type ShelterStatus = 'active' | 'closed' | 'merged' | 'unknown';

/** Kind of entry: animal shelter, small shelter, or an organisation (e.g. a foundation or association) */
export type ShelterTyp = 'schronisko' | 'przytulisko' | 'organizacja';

/** Polish label of a source kind. "strona schroniska" (shelter website) also covers a subpage of the operating body, e.g. a city website. */
export type ZrodloPodpis =
  | 'strona schroniska (odczyt automatyczny)'
  | 'strona schroniska lub instytucji'
  | 'źródło urzędowe'
  | 'rejestr Głównego Inspektoratu Weterynarii'
  | 'rejestr Inspekcji Weterynaryjnej'
  | 'wykaz Wojewódzkiego Inspektoratu Weterynarii w Gdańsku'
  | 'wykaz Wojewódzkiego Inspektoratu Weterynarii w Olsztynie'
  | 'katalog schronisk'
  | 'pierwsza wersja bazy'
  | 'wartość po weryfikacji'
  | 'nazwa nadana w bazie';

/** Geo coordinates (WGS84) */
export interface GeoCoordinates {
  /** Latitude */
  lat: number;
  /** Longitude */
  lng: number;
}

/** Provenance of one field */
export interface Pochodzenie {
  /** Source label in Polish */
  zrodlo: ZrodloPodpis;
  /** Source URL; null when the value was given in the dataset or the source is not linked (e.g. a taken-over or spam website) */
  url: string | null;
  /** Date (YYYY-MM-DD) the source describes; may be null */
  stan_na: string | null;
}

/** Single record (shelter, small shelter or organisation) of any status */
export interface Shelter {
  /** Stable identifier, format: {city}-{street-number} or {city}-{name-slug}.
   *  Note: 3 IDs contain non-ASCII characters; a fix is announced in the changelog. */
  id: string;
  /** Alternative names of the same place (may be empty) */
  aliases?: string[];
  /** Official name */
  nazwa: string;
  /** Operating body (e.g. a municipality or an organisation running the shelter), if known */
  podmiot_prowadzacy?: string | null;
  /** Kind of entry */
  typ?: ShelterTyp;
  /** Voivodeship (administrative region) */
  wojewodztwo: Wojewodztwo;
  /** County (powiat), if known */
  powiat?: string | null;
  /** Municipality (gmina), if known */
  gmina?: string | null;
  /** City or village */
  miasto: string;
  /** Polish postal code in format XX-XXX */
  kod_pocztowy?: string | null;
  /** Street address */
  adres?: string | null;
  /** Geographic coordinates (WGS84); null when no point was found. Source: geo_zrodlo (see attribution at the top of this file). */
  geo?: GeoCoordinates | null;
  /** Primary phone number */
  telefon?: string | null;
  /** Secondary phone number (e.g., adoption-specific) */
  telefon_dodatkowy?: string | null;
  /** Contact email */
  email?: string | null;
  /** Website URL of the shelter; may be a subpage of the operating body (e.g. a city website) */
  www?: string | null;
  /** Facebook page URL */
  facebook?: string | null;
  /** Instagram profile URL */
  instagram?: string | null;
  /** Opening hours (free-form Polish text); same value as godziny */
  godziny_otwarcia?: string | null;
  /** Operating status (always present) */
  status: ShelterStatus;
  /** For status "merged": id of the record this entry was merged into (always an existing record). Otherwise null. */
  merged_into?: string | null;
  /** Date (YYYY-MM-DD) of the data that confirm the address or phone; null = nothing confirms them. Dates of single fields: pochodzenie. */
  weryfikacja_data?: string | null;
  /** How many kinds of current sources (official, shelter website) confirm the record: low = none, medium = one, high = both */
  confidence?: 'low' | 'medium' | 'high';
  /** True if the record is based on a single source */
  single_source?: boolean;
  /** Share of filled contact and address fields (adres, kod_pocztowy, miasto, telefon, email, www), 0.0-1.0, 2 decimals.
   *  Completeness, not confidence. See /docs/quality. */
  data_quality_score?: number;
  /** True if the record should be reviewed manually */
  manual_review_recommended?: boolean;
  /** Source URLs (provenance, attribution to original sources) */
  zrodla?: string[];
  /** Type of the source that added the record (e.g. "ngo_directory"), if any */
  data_source_type?: string | null;
  /** How the record was discovered (e.g. "ngo_directory"); may be empty */
  discovered_via?: string[];
  /** Licence of the record ("CC-BY-4.0") */
  license?: string;
  /** Internal notes (e.g., "kontakt prywatny" for opt-out cases) */
  notatki?: string | null;
  /** True if shelter requested RODO opt-out (record retained but signaled) */
  opt_out?: boolean;
  /** Opening hours (free-form Polish text, e.g., "pn-pt 10:00-15:00") */
  godziny?: string | null;
  /** Intervention phone number (e.g., for animals found in need), if any */
  telefon_interwencyjny?: string | null;
  /** Veterinary identification number of the facility (Polish veterinary inspection register), if any */
  vet_id?: string | null;
  /** Strongest current confirmation: official register or document, shelter website, none */
  potwierdzenie?: 'urzedowe' | 'strona' | 'brak';
  /** Provenance, only for fields whose source is known: key = field name (e.g. "telefon"); missing key = source not described */
  pochodzenie?: Partial<Record<string, Pochodzenie>>;
  /** Source of the coordinates: "gugik" (Head Office of Geodesy and Cartography, PRG register, UUG service, converted to WGS 84)
   *  or "osm" (© OpenStreetMap contributors, ODbL). null when geo is null.
   *  The CC-BY 4.0 licence of this dataset does not change the ODbL terms that apply to points with geo_zrodlo "osm". */
  geo_zrodlo?: 'gugik' | 'osm' | null;
  /** Precision of the point: address point or locality; null when unknown */
  geo_dokladnosc?: 'adres' | 'miejscowosc' | null;
  /** URL of the adoption page, if any */
  adopcje_url?: string | null;
  /** URL of the volunteering page, if any */
  wolontariat_url?: string | null;
  /** URL of the support (donations) page, if any */
  wsparcie_url?: string | null;
  /** KRS number (Polish National Court Register) of the operating organisation, if any */
  krs?: string | null;
  /** Municipalities served by the shelter (free text, separated by "; "), if known */
  gminy_obslugiwane?: string | null;
  /** Website state at the last check: works, no response, other content, no website; null = not checked */
  strona_stan?: 'dziala' | 'nie_odpowiada' | 'inna_tresc' | 'brak_strony' | null;
}

/** Top-level dataset structure (master.json shape) */
export interface MasterData {
  schema_version: string;
  generated_at: string;
  /** Number of all records, also small shelters, organisations, closed and merged entries (not only operating shelters) */
  total_shelters: number;
  license: string;
  shelters: Shelter[];
}

/** API manifest endpoint response (/api/v1/manifest.json) */
export interface Manifest {
  schema_version: string;
  generated_at: string;
  /** Number of all records, also small shelters, organisations, closed and merged entries (not only operating shelters) */
  total_shelters: number;
  license: string;
  endpoints: {
    manifest: string;
    shelters_all: string;
    shelters_by_wojewodztwo: string;
    shelter_by_id: string;
    schema: string;
    types: string;
  };
  coverage: {
    telefon_pct: number;
    email_pct: number;
    www_pct: number;
    geo_pct: number;
  };
  documentation: string;
  license_url: string;
}
