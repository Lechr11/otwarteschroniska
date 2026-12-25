// src/pages/api/v1/schema.json.ts
// /api/v1/schema.json, JSON Schema draft 2020-12 z opisami EN per pole (schema_version 2.0).
// Klucze `properties` = klucze ShelterSchema (test w tests/lib/v2.test.ts); enumy brane z src/schemas/shelter.ts.

import type { APIRoute } from 'astro';
import {
  STATUSY, TYPY, CONFIDENCE, POTWIERDZENIA, GEO_ZRODLA, GEO_DOKLADNOSCI, STRONA_STANY, ZRODLO_PODPISY,
} from '../../../schemas/shelter';
import { GEO_ATTRIBUTION, ODBL_NOTE_EN } from '../../../lib/attribution';

const nullableString = (description: string) => ({ type: ['string', 'null'], description });
const nullableEnum = (values: readonly string[], description: string) => ({
  type: ['string', 'null'],
  enum: [...values, null],
  description,
});

export const GET: APIRoute = () => {
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://otwarteschroniska.org.pl/api/v1/schema.json',
    title: 'Polish Animal Shelters Open Dataset',
    description:
      'Open dataset of animal shelters in Poland (CC-BY 4.0). This schema describes one record of /api/v1/shelters.json. ' +
      'Records of every status (active, closed, merged, unknown) and every kind (schronisko, przytulisko, organizacja) are included; ' +
      'total_shelters in /api/v1/manifest.json counts all records, also closed and merged ones. ' +
      `${GEO_ATTRIBUTION}. ${ODBL_NOTE_EN}`,
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'Stable identifier, format: {city}-{street-number} or {city}-{name-slug}. 3 IDs contain non-ASCII characters; a fix is announced in the changelog.',
      },
      aliases: {
        type: 'array',
        items: { type: 'string' },
        description: 'Alternative names of the same place (may be empty).',
      },
      nazwa: {
        type: 'string',
        minLength: 1,
        description: 'Official name in Polish.',
      },
      podmiot_prowadzacy: nullableString('Operating body (e.g. a municipality or an organisation running the shelter), if known.'),
      typ: {
        type: 'string',
        enum: [...TYPY],
        description: 'Kind of entry: "schronisko" (animal shelter), "przytulisko" (small shelter), "organizacja" (an organisation, e.g. a foundation or association).',
      },
      kategorie_zwierzat: {
        type: 'array',
        items: { type: 'string' },
        description: 'Animal categories: "psy" (dogs), "koty" (cats), "inne" (other). Empty array = unknown.',
      },
      wojewodztwo: {
        type: 'string',
        enum: [
          'dolnoslaskie', 'kujawsko-pomorskie', 'lubelskie', 'lubuskie',
          'lodzkie', 'malopolskie', 'mazowieckie', 'opolskie',
          'podkarpackie', 'podlaskie', 'pomorskie', 'slaskie',
          'swietokrzyskie', 'warminsko-mazurskie', 'wielkopolskie', 'zachodniopomorskie',
        ],
        description: 'Voivodeship slug (Polish administrative region), lowercased without diacritics.',
      },
      powiat: nullableString('County (powiat), if known.'),
      gmina: nullableString('Municipality (gmina), if known.'),
      miasto: {
        type: 'string',
        description: 'City or village name in Polish.',
      },
      kod_pocztowy: {
        type: ['string', 'null'],
        pattern: '^\\d{2}-\\d{3}$',
        description: 'Polish postal code in format XX-XXX.',
      },
      adres: nullableString('Street address.'),
      geo: {
        type: ['object', 'null'],
        properties: {
          lat: { type: 'number', description: 'Latitude (WGS84).' },
          lng: { type: 'number', description: 'Longitude (WGS84).' },
        },
        required: ['lat', 'lng'],
        description:
          'Geographic coordinates (WGS84); null when no point was found. Source of each point: geo_zrodlo; precision: geo_dokladnosc. ' +
          `${GEO_ATTRIBUTION}. ${ODBL_NOTE_EN}`,
      },
      telefon: nullableString('Primary phone number (international format preferred).'),
      telefon_dodatkowy: nullableString('Secondary phone number (e.g., adoption-specific).'),
      email: nullableString('Contact email.'),
      www: nullableString('Website URL of the shelter; may be a subpage of the operating body (e.g. a city website).'),
      facebook: nullableString('Facebook page URL.'),
      instagram: nullableString('Instagram profile URL.'),
      godziny_otwarcia: nullableString('Opening hours (free-form Polish text); same value as godziny.'),
      status: {
        type: 'string',
        enum: [...STATUSY],
        description:
          'Operating status: "active" (operating), "closed", "merged" (duplicate entry; the current record is in merged_into), "unknown" (operation not confirmed). ' +
          'Every endpoint returns records of all statuses: an app that shows operating shelters must filter by status === "active".',
      },
      merged_into: nullableString('For status "merged": id of the record this entry was merged into (always an existing record). Otherwise null.'),
      weryfikacja_data: nullableString('Date (YYYY-MM-DD) of the data that confirm the address or phone. null = nothing confirms the address or phone. Dates of individual fields are in pochodzenie.'),
      confidence: {
        type: 'string',
        enum: [...CONFIDENCE],
        description: 'How many kinds of current sources (official register or document, shelter website) confirm the record: "low" = none, "medium" = one, "high" = both.',
      },
      single_source: {
        type: 'boolean',
        description: 'True if the record is based on a single source.',
      },
      data_quality_score: {
        type: 'number',
        minimum: 0,
        maximum: 1,
        description: 'Share of filled contact and address fields (adres, kod_pocztowy, miasto, telefon, email, www), 0.0-1.0, rounded to 2 decimals. It measures completeness, not confidence. See /docs/quality.',
      },
      manual_review_recommended: {
        type: 'boolean',
        description: 'True if the record should be reviewed manually.',
      },
      zrodla: {
        type: 'array',
        items: { type: 'string' },
        description: 'Source URLs (provenance, attribution to original sources).',
      },
      data_source_type: nullableString('Type of the source that added the record (e.g. "ngo_directory"), if any.'),
      discovered_via: {
        type: 'array',
        items: { type: 'string' },
        description: 'How the record was discovered (e.g. "ngo_directory"); may be empty.',
      },
      license: {
        type: 'string',
        description: 'Licence of the record ("CC-BY-4.0").',
      },
      notatki: nullableString('Internal notes (e.g., "kontakt prywatny" for opt-out cases).'),
      opt_out: {
        type: 'boolean',
        description: 'True if shelter requested RODO opt-out (record retained for transparency, but signaled).',
      },
      godziny: nullableString('Opening hours (free-form Polish text, e.g., "pn-pt 10:00-15:00").'),
      telefon_interwencyjny: nullableString('Intervention phone number (e.g., for animals found in need), if any.'),
      vet_id: nullableString('Veterinary identification number of the facility (Polish veterinary inspection register), if any.'),
      potwierdzenie: {
        type: 'string',
        enum: [...POTWIERDZENIA],
        description: 'Strongest current confirmation: "urzedowe" (official register or document), "strona" (shelter website), "brak" (none).',
      },
      pochodzenie: {
        type: 'object',
        additionalProperties: {
          type: 'object',
          properties: {
            zrodlo: {
              type: 'string',
              enum: [...ZRODLO_PODPISY],
              description: 'Source label in Polish. "strona schroniska" (shelter website) also covers a subpage of the operating body, e.g. a city website.',
            },
            url: nullableString('Source URL; null when the value was given in the dataset or the source is not linked (e.g. a taken-over or spam website).'),
            stan_na: nullableString('Date (YYYY-MM-DD) the source describes; may be null.'),
          },
          required: ['zrodlo', 'url', 'stan_na'],
        },
        description: 'Provenance, only for fields whose source is known: key = field name (e.g. "telefon"), value = { zrodlo, url, stan_na }; missing key = source not described.',
      },
      geo_zrodlo: nullableEnum(
        GEO_ZRODLA,
        'Source of the coordinates: "gugik" (Head Office of Geodesy and Cartography, PRG register, UUG service, converted to WGS 84) or "osm" (© OpenStreetMap contributors, ODbL). null when geo is null. ' +
          ODBL_NOTE_EN,
      ),
      geo_dokladnosc: nullableEnum(GEO_DOKLADNOSCI, 'Precision of the point: "adres" (address point) or "miejscowosc" (locality). null when unknown.'),
      adopcje_url: nullableString('URL of the adoption page, if any.'),
      wolontariat_url: nullableString('URL of the volunteering page, if any.'),
      wsparcie_url: nullableString('URL of the support (donations) page, if any.'),
      krs: nullableString('KRS number (Polish National Court Register) of the operating organisation, if any.'),
      gminy_obslugiwane: nullableString('Municipalities served by the shelter (free text, separated by "; "), if known.'),
      strona_stan: nullableEnum(
        STRONA_STANY,
        'Website state at the last check: "dziala" (works), "nie_odpowiada" (no response), "inna_tresc" (shows other content), "brak_strony" (no website). null = not checked.',
      ),
    },
    required: ['id', 'nazwa', 'wojewodztwo', 'miasto', 'status'],
  };

  return new Response(JSON.stringify(schema, null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
