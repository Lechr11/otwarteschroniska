// https://otwarteschroniska.org.pl/api/v1/types.d.ts
// Polish Animal Shelters Open Dataset v2.1 · TypeScript types
// License: CC-BY 4.0 (data) | https://otwarteschroniska.org.pl
// Coordinates: Współrzędne: Główny Urząd Geodezji i Kartografii (Państwowy Rejestr Granic, usługa UUG), przeliczone na WGS 84; część punktów: © OpenStreetMap contributors, dane na licencji ODbL, https://www.openstreetmap.org/copyright
// The CC-BY 4.0 licence of this dataset does not change the ODbL terms that apply to points with geo_zrodlo "osm".
//
// Usage (TypeScript does not load types from a URL; download the file first):
//   curl -o otwarteschroniska.d.ts https://otwarteschroniska.org.pl/api/v1/types.d.ts
//   import type { Shelter, SheltersResponse } from './otwarteschroniska';
//
// Municipalities (gminy.json): source wetmapa.pl, https://wetmapa.pl/programy-gmin (CC BY 4.0), with our changes listed in zrodlo.zmiany.
//
// Every record contains every field. id, email and www are plain strings: their format is not checked.
// Empty fields (null or []) = we do not have this information: the shelter has no website, we have not read it, or the website does not say.
// Empty never means "no". Confirm adoption and volunteering rules with the shelter.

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

/** Animals: dogs, cats, other animals */
export type KategoriaZwierzat = 'psy' | 'koty' | 'inne';

/** Neutering: the shelter does it before adoption, or the adopter must have it done, as agreed in the adoption contract */
export type Kastracja = 'przed_adopcja' | 'obowiazek_w_umowie';

/** Adoption steps: questionnaire, interview, visit to the shelter, first walk together, home visit before adoption, contract, visit after adoption */
export type AdopcjaKrok =
  | 'ankieta' | 'rozmowa' | 'wizyta_w_schronisku' | 'spacer_zapoznawczy'
  | 'wizyta_przedadopcyjna' | 'umowa' | 'wizyta_poadopcyjna';

/** Who can walk the dogs: volunteers, people who want to adopt, anyone */
export type Spacer = 'wolontariusze' | 'adoptujacy' | 'kazdy';

/** Items the shelter asks for */
export interface Potrzeby {
  /** Items, in Polish */
  rzeczy: string[];
  /** Date (YYYY-MM-DD) when we read the website; show it with the items */
  stan_na: string;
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
  /** Stable identifier, format: {city}-{street-number} or {city}-{name-slug}. ASCII only. Former ids are in aliases. */
  id: string;
  /** Former ids of this record (usually empty); /shelters/by-id/{former id}.json still works and returns the record with its current id */
  aliases: string[];
  /** Official name */
  nazwa: string;
  /** Operating body (e.g. a municipality or an organisation running the shelter), if known */
  podmiot_prowadzacy: string | null;
  /** Kind of entry */
  typ: ShelterTyp;
  /** Animals found on the shelter website; the list may be incomplete */
  kategorie_zwierzat: KategoriaZwierzat[];
  /** Voivodeship (administrative region) */
  wojewodztwo: Wojewodztwo;
  /** County (powiat), if known */
  powiat: string | null;
  /** Municipality (gmina), if known */
  gmina: string | null;
  /** City or village */
  miasto: string;
  /** Polish postal code in format XX-XXX */
  kod_pocztowy: string | null;
  /** Street address */
  adres: string | null;
  /** Geographic coordinates (WGS84); null when no point was found. Source: geo_zrodlo (see attribution at the top of this file). */
  geo: GeoCoordinates | null;
  /** Primary phone number */
  telefon: string | null;
  /** Secondary phone number (e.g., adoption-specific) */
  telefon_dodatkowy: string | null;
  /** Contact email */
  email: string | null;
  /** Website URL of the shelter; may be a subpage of the operating body (e.g. a city website) */
  www: string | null;
  /** Facebook page URL */
  facebook: string | null;
  /** Instagram profile URL */
  instagram: string | null;
  /** Opening hours (free-form Polish text); same value as godziny */
  godziny_otwarcia: string | null;
  /** Operating status (always present) */
  status: ShelterStatus;
  /** For status "merged": id of the record this entry was merged into (always an existing record). Otherwise null. */
  merged_into: string | null;
  /** Date (YYYY-MM-DD) of the data that confirm the address or phone; null = nothing confirms them. Dates of single fields: pochodzenie. */
  weryfikacja_data: string | null;
  /** How many kinds of current sources (official, shelter website) confirm the record: low = none, medium = one, high = both */
  confidence: 'low' | 'medium' | 'high';
  /** True if at most one current source URL supports the record; zrodla may also list older ones */
  single_source: boolean;
  /** Share of filled contact and address fields (adres, kod_pocztowy, miasto, telefon, email, www), 0.0-1.0, 2 decimals.
   *  Completeness, not confidence. See /docs/quality. */
  data_quality_score: number;
  /** True if one of the sources gives a different address than the record: check the address before you use it */
  manual_review_recommended: boolean;
  /** Source URLs (provenance, attribution to original sources) */
  zrodla: string[];
  /** Type of the source that added the record to the first version of the dataset (e.g. "ngo_directory"); filled only when no current source confirms the record */
  data_source_type: string | null;
  /** How the record was found for the first version of the dataset (e.g. "ngo_directory"); filled only when no current source confirms the record */
  discovered_via: string[];
  /** Licence of the record ("CC-BY-4.0") */
  license: string;
  /** Internal notes; currently null in every record */
  notatki: string | null;
  /** True if the shelter asked for its data to be removed under the GDPR (RODO). The record stays with this flag, without the address and contact details. */
  opt_out: boolean;
  /** Opening hours (free-form Polish text, e.g., "pn-pt 10:00-15:00") */
  godziny: string | null;
  /** Intervention phone number (e.g., for animals found in need), if any */
  telefon_interwencyjny: string | null;
  /** Veterinary identification number of the facility (Polish veterinary inspection register), if any */
  vet_id: string | null;
  /** Strongest current confirmation: official register or document, shelter website, none */
  potwierdzenie: 'urzedowe' | 'strona' | 'brak';
  /** Provenance, only for fields whose source is known: key = field name (e.g. "telefon"); missing key = source not described */
  pochodzenie: Partial<Record<string, Pochodzenie>>;
  /** Source of the coordinates: "gugik" (Head Office of Geodesy and Cartography, PRG register, UUG service, converted to WGS 84)
   *  or "osm" (© OpenStreetMap contributors, ODbL). null when geo is null.
   *  The CC-BY 4.0 licence of this dataset does not change the ODbL terms that apply to points with geo_zrodlo "osm". */
  geo_zrodlo: 'gugik' | 'osm' | null;
  /** Precision of the point: address point or locality; null when unknown */
  geo_dokladnosc: 'adres' | 'miejscowosc' | null;
  /** URL of the adoption page, if any */
  adopcje_url: string | null;
  /** URL of the volunteering page, if any */
  wolontariat_url: string | null;
  /** URL of the support (donations) page, if any */
  wsparcie_url: string | null;
  /** KRS number (Polish National Court Register, 10 digits as text): the number the website gives for the 1.5% tax donation or,
   *  if there is none, the number of the operating body. It may belong to another organisation (krs_dotyczy). Always show krs_cel next to it. */
  krs: string | null;
  /** Municipalities served by the shelter (free text, separated by "; "), if known. The full list is in gminy.json. */
  gminy_obslugiwane: string | null;
  /** Website state at the last check: works, no response, other content, no website; null = not checked */
  strona_stan: 'dziala' | 'nie_odpowiada' | 'inna_tresc' | 'brak_strony' | null;
  /** True if animals are microchipped before adoption */
  czip_przed_adopcja: true | null;
  /** Neutering rules; both may apply */
  kastracja: Kastracja[];
  /** Steps of the adoption process. The order of the list is not the order of the steps; some steps apply only in some cases. */
  adopcja_kroki: AdopcjaKrok[];
  /** Minimum age (years) of the adopter */
  adopcja_od_wieku: number | null;
  /** Adoption fee as Polish text to display, not to calculate with, e.g. "bezplatnie" (free of charge) or "100 zł za psa" */
  adopcja_oplata: string | null;
  /** True if the shelter runs virtual adoption (regular support for a chosen animal that stays in the shelter) */
  adopcja_wirtualna: true | null;
  /** True if the shelter looks for foster homes or works with them */
  dom_tymczasowy: true | null;
  /** Who can walk the dogs */
  spacery: Spacer[];
  /** Minimum age (years) of a volunteer; at 16 a parent's consent is usually needed */
  wolontariat_od_wieku: number | null;
  /** True if a visit about adoption must be arranged in advance; for ordinary visits see godziny */
  wizyta_po_umowieniu: true | null;
  /** Items the shelter asks for; show them with stan_na, the date when we read the website */
  potrzeby: Potrzeby | null;
  /** Organisation the krs number belongs to; may differ from podmiot_prowadzacy. Empty next to a filled krs = we have not established whose number it is. */
  krs_dotyczy: string | null;
  /** Purpose to enter next to krs in the 1.5% tax donation. Empty next to a filled krs = the website gives no purpose; a donation without a purpose goes to the whole organisation. */
  krs_cel: string | null;
  /** Year the shelter was founded (not the organisation that runs it) */
  rok_zalozenia: number | null;
  /** Phone number given for adoptions; may be the same as telefon */
  telefon_adopcje: string | null;
  /** URL of the adoption questionnaire, or of a page where it can be downloaded or is described */
  ankieta_url: string | null;
  /** URL of the adoption rules or terms, or of the rules of the shelter */
  regulamin_url: string | null;
  /** Our own short summary of the shelter website, in Polish; not a quotation */
  opis: string | null;
}

/** Response of /api/v1/shelters.json and /api/v1/shelters/{wojewodztwo}.json: an array of records */
export type SheltersResponse = Shelter[];

/** Response of /api/v1/shelters/by-id/{id}.json: one record */
export type ShelterResponse = Shelter;

/** @deprecated Not returned by any endpoint. Use SheltersResponse. */
export interface MasterData {
  schema_version: string;
  generated_at: string;
  /** Number of all records, also small shelters, organisations, closed and merged entries (not only operating shelters) */
  total_shelters: number;
  license: string;
  shelters: Shelter[];
}

/** State of a named shelter: operating; name known, but we do not know which shelter it is; closed */
export type StanWskazania = 'czynne' | 'nieustalone' | 'zamkniete';

/** Shelter named in the animal care programme of a municipality */
export interface Wskazanie {
  /** Shelter name as written in the programme or in the source dataset */
  nazwa_w_programie: string;
  /** State of this shelter */
  stan: StanWskazania;
  /** Shelter ids (Shelter.id), usually one; empty for "nieustalone". The same id may appear more than once in one municipality. */
  schroniska_id: string[];
}

/** One municipality (gmina). If you find an animal, report it to the municipal office first. */
export interface Gmina {
  /** TERYT code: 7 characters of text, may start with 0 (do not convert to a number) */
  teryt: string;
  /** Name; not unique (a town and the rural municipality around it often share a name) */
  gmina: string;
  /** Kind: urban, rural, urban-rural */
  rodzaj: 'miejska' | 'wiejska' | 'miejsko-wiejska';
  /** County */
  powiat: string;
  /** Voivodeship slug, as in shelter records */
  wojewodztwo: Wojewodztwo;
  /** Equal to stan of the first item of wskazane. "brak_danych" = the source dataset gives no shelter name;
   *  it does not mean that the municipality has none (if uchwala_url is filled, check the programme). */
  stan: StanWskazania | 'brak_danych';
  /** URL of the municipal programme (resolution); the programme may have been changed later */
  uchwala_url: string | null;
  /** Date (YYYY-MM-DD) of the resolution */
  uchwala_data: string | null;
  /** Shelters named in the programme, operating ones first */
  wskazane: Wskazanie[];
}

/** /api/v1/gminy.json: an object, not an array */
export interface GminyFile {
  /** Year of the municipal programmes */
  rok: number;
  /** Date (YYYY-MM-DD) of the source dataset */
  stan_na: string;
  generated_at: string;
  license: string;
  /** Source to credit, with its licence and the list of our changes */
  zrodlo: { nazwa: string; url: string; licencja: string; licencja_url: string; zmiany: string };
  total_gminy: number;
  gminy: Gmina[];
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
    gminy: string;
    shelters_csv: string;
    shelters_geojson: string;
  };
  coverage: {
    telefon_pct: number;
    email_pct: number;
    www_pct: number;
    geo_pct: number;
  };
  documentation: string;
  license_url: string;
  /** Number of municipalities in gminy.json */
  total_gminy: number;
  /** Credits required when you use coordinates or gminy.json */
  attribution: {
    coordinates: string;
    gminy: { nazwa: string; url: string; licencja: string };
  };
}
