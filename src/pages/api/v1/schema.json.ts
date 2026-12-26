// /api/v1/schema.json: JSON Schema draft 2020-12 z angielskim opisem każdego pola (schema_version 2.1).
// Klucze `properties` = klucze ShelterSchema, `$defs.gmina` = klucze GminaSchema (testy w tests/lib/); enumy brane z src/schemas/.

import type { APIRoute } from 'astro';
import {
  STATUSY, TYPY, CONFIDENCE, POTWIERDZENIA, GEO_ZRODLA, GEO_DOKLADNOSCI, STRONA_STANY, ZRODLO_PODPISY,
  KATEGORIE_ZWIERZAT, KASTRACJA, ADOPCJA_KROKI, SPACERY, WOJEWODZTWA,
} from '../../../schemas/shelter';
import { RODZAJE_GMIN, STANY_GMINY, STANY_WSKAZANIA } from '../../../schemas/gminy';
import { GEO_ATTRIBUTION, ODBL_NOTE_EN } from '../../../lib/attribution';

const nullableString = (description: string) => ({ type: ['string', 'null'], description });
const nullableEnum = (values: readonly string[], description: string) => ({
  type: ['string', 'null'],
  enum: [...values, null],
  description,
});

// Pola ze stron schronisk: puste nie znaczy „nie”.
const NEVER_NO_EN = 'It never means "no".';
const EMPTY_EN =
  `Empty (null or []) = we do not have this information: the shelter has no website, we have not read it, or the website does not say. ${NEVER_NO_EN}`;
const RULES_EN = 'Confirm the rules with the shelter.';
const yesOrNull = (description: string) => ({ type: ['boolean', 'null'], enum: [true, null], description: `${description} ${EMPTY_EN}` });
const ageOrYear = (description: string) => ({ type: ['integer', 'null'], description: `${description} ${EMPTY_EN}` });
const text = (description: string) => nullableString(`${description} ${EMPTY_EN}`);
const listOf = (values: readonly string[], description: string) => ({
  type: 'array',
  items: { type: 'string', enum: [...values] },
  description: `${description} ${EMPTY_EN}`,
});

export const GET: APIRoute = () => {
  const { $defs, ...rekord } = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://otwarteschroniska.org.pl/api/v1/schema.json',
    title: 'Polish Animal Shelters Open Dataset',
    description:
      'Open dataset of animal shelters in Poland (CC-BY 4.0). This schema describes one record of /api/v1/shelters.json, which is an array of such records; one record of /api/v1/gminy.json is described in $defs.gmina. ' +
      'Every record contains every field; a field without a value is null or []. id, email and www are plain strings: their format is not checked. ' +
      'Records of every status (active, closed, merged, unknown) and every kind (schronisko, przytulisko, organizacja) are included; ' +
      'total_shelters in /api/v1/manifest.json counts all records, also closed and merged ones. ' +
      `${GEO_ATTRIBUTION}. ${ODBL_NOTE_EN}`,
    type: 'object',
    properties: {
      id: {
        type: 'string',
        description: 'Stable identifier, format: {city}-{street-number} or {city}-{name-slug}. ASCII characters only. Former ids are in aliases.',
      },
      aliases: {
        type: 'array',
        items: { type: 'string' },
        description: 'Former ids of this record (usually empty). /api/v1/shelters/by-id/{former id}.json still works and returns this record with its current id.',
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
      kategorie_zwierzat: listOf(
        KATEGORIE_ZWIERZAT,
        'Animals found on the shelter website: "psy" (dogs), "koty" (cats), "inne" (other animals). The list may be incomplete. Values without a source are not published.',
      ),
      wojewodztwo: {
        type: 'string',
        enum: [...WOJEWODZTWA],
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
        description: 'True if at most one current source URL supports the record; zrodla may also list older ones.',
      },
      data_quality_score: {
        type: 'number',
        minimum: 0,
        maximum: 1,
        description: 'Share of filled contact and address fields (adres, kod_pocztowy, miasto, telefon, email, www), 0.0-1.0, rounded to 2 decimals. It measures completeness, not confidence. See /docs/quality.',
      },
      manual_review_recommended: {
        type: 'boolean',
        description: 'True if one of the sources gives a different address than the record: check the address before you use it.',
      },
      zrodla: {
        type: 'array',
        items: { type: 'string' },
        description: 'Source URLs (provenance, attribution to original sources).',
      },
      data_source_type: nullableString('Type of the source that added the record to the first version of the dataset (e.g. "ngo_directory"); filled only when no current source confirms the record.'),
      discovered_via: {
        type: 'array',
        items: { type: 'string' },
        description: 'How the record was found for the first version of the dataset (e.g. "ngo_directory"); filled only when no current source confirms the record.',
      },
      license: {
        type: 'string',
        description: 'Licence of the record ("CC-BY-4.0").',
      },
      notatki: nullableString('Internal notes; currently null in every record.'),
      opt_out: {
        type: 'boolean',
        description: 'True if the shelter asked for its data to be removed under the GDPR (RODO). The record stays with this flag, without the address and contact details.',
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
      krs: nullableString('KRS number (Polish National Court Register, 10 digits, keep it as text): the number the website gives for the 1.5% tax donation or, if there is none, the number of the operating body. It may belong to another organisation: see krs_dotyczy, and always show krs_cel next to it.'),
      gminy_obslugiwane: nullableString('Municipalities served by the shelter (free text, separated by "; "), if known. The full list of municipalities is in /api/v1/gminy.json.'),
      strona_stan: nullableEnum(
        STRONA_STANY,
        'Website state at the last check: "dziala" (works), "nie_odpowiada" (no response), "inna_tresc" (shows other content), "brak_strony" (no website). null = not checked.',
      ),
      czip_przed_adopcja: yesOrNull(`True if animals are microchipped before adoption. ${RULES_EN}`),
      kastracja: listOf(
        KASTRACJA,
        `Neutering rules: "przed_adopcja" (the shelter neuters the animal before adoption), "obowiazek_w_umowie" (the adopter must have it done, as agreed in the adoption contract). Both may apply. ${RULES_EN}`,
      ),
      adopcja_kroki: listOf(
        ADOPCJA_KROKI,
        'Steps of the adoption process: "ankieta" (questionnaire), "rozmowa" (interview), "wizyta_w_schronisku" (visit to the shelter), "spacer_zapoznawczy" (first walk together), ' +
          '"wizyta_przedadopcyjna" (home visit before adoption), "umowa" (contract), "wizyta_poadopcyjna" (visit after adoption). ' +
          `The order of the list is not the order of the steps, and some steps apply only in some cases. ${RULES_EN}`,
      ),
      adopcja_od_wieku: ageOrYear(`Minimum age (years) of the adopter. ${RULES_EN}`),
      adopcja_oplata: text(`Adoption fee as Polish text to display, not to calculate with, e.g. "bezplatnie" (free of charge) or "100 zł za psa". ${RULES_EN}`),
      adopcja_wirtualna: yesOrNull('True if the shelter runs virtual adoption (regular support for a chosen animal that stays in the shelter).'),
      dom_tymczasowy: yesOrNull('True if the shelter looks for foster homes or works with them.'),
      spacery: listOf(
        SPACERY,
        `Who can walk the dogs: "wolontariusze" (volunteers), "adoptujacy" (people who want to adopt), "kazdy" (anyone). ${RULES_EN}`,
      ),
      wolontariat_od_wieku: ageOrYear(`Minimum age (years) of a volunteer. At 16 a parent's consent is usually needed. ${RULES_EN}`),
      wizyta_po_umowieniu: yesOrNull('True if a visit about adoption must be arranged in advance. For ordinary visits see godziny.'),
      potrzeby: {
        type: ['object', 'null'],
        properties: {
          rzeczy: { type: 'array', items: { type: 'string' }, description: 'Items the shelter asks for (in Polish).' },
          stan_na: { type: 'string', description: 'Date (YYYY-MM-DD) when we read the website.' },
        },
        required: ['rzeczy', 'stan_na'],
        description: `Items the shelter asks for. Needs change quickly: always show them with stan_na, the date when we read the website. ${EMPTY_EN}`,
      },
      // Puste przy podanym krs ma własne znaczenie, więc bez ogólnego zdania EMPTY_EN.
      krs_dotyczy: nullableString(`Name of the organisation the krs number belongs to; it may differ from podmiot_prowadzacy. When krs is filled and this field is empty, we have not established whose number it is. ${NEVER_NO_EN}`),
      krs_cel: nullableString(`Specific purpose to enter next to krs in the 1.5% tax donation; always show it with the number. A donation without a purpose goes to the whole organisation. When krs is filled and this field is empty, the website gives no purpose. ${NEVER_NO_EN}`),
      rok_zalozenia: ageOrYear('Year the shelter was founded (not the organisation that runs it).'),
      telefon_adopcje: text('Phone number given for adoptions; it may be the same as telefon.'),
      ankieta_url: text('URL of the adoption questionnaire, or of a page where it can be downloaded or is described.'),
      regulamin_url: text('URL of the rules: adoption rules or terms, or the rules of the shelter.'),
      opis: text('Our own short summary of the shelter website, in Polish. It is not a quotation: do not present it as words of the shelter.'),
    },
    $defs: {
      gmina: {
        type: 'object',
        description:
          'One record of "gminy" in /api/v1/gminy.json: which shelter the animal care programme of a municipality (gmina) names. The file is an object (rok, stan_na, zrodlo, total_gminy, gminy), not an array. ' +
          'Source: wetmapa.pl (CC BY 4.0), https://wetmapa.pl/programy-gmin; our changes are listed in zrodlo.zmiany. ' +
          'If you find an animal, report it to the municipal office first.',
        properties: {
          teryt: { type: 'string', pattern: '^\\d{7}$', description: 'TERYT code of the municipality: 7 characters of text, may start with 0 (do not convert to a number). Unique key.' },
          gmina: { type: 'string', description: 'Name of the municipality. Not unique: a town and the rural municipality around it often share a name; use teryt or rodzaj.' },
          rodzaj: { type: 'string', enum: [...RODZAJE_GMIN], description: 'Kind of municipality: "miejska" (urban), "wiejska" (rural), "miejsko-wiejska" (urban-rural).' },
          powiat: { type: 'string', description: 'County (powiat).' },
          wojewodztwo: { type: 'string', enum: [...WOJEWODZTWA], description: 'Voivodeship slug, as in shelter records.' },
          stan: {
            type: 'string',
            enum: [...STANY_GMINY],
            description:
              '"czynne": the named shelter is in this dataset and operates; "nieustalone": the programme gives a name, but we do not know which shelter it is (schroniska_id is empty); ' +
              '"zamkniete": the programme names a shelter that has closed; "brak_danych": the source dataset gives no shelter name, which does not mean that the municipality has none ' +
              '(if uchwala_url is filled, check the programme). Equal to stan of the first item of wskazane.',
          },
          uchwala_url: nullableString('URL of the municipal programme (resolution). The programme may have been changed later.'),
          uchwala_data: nullableString('Date (YYYY-MM-DD) of the resolution.'),
          wskazane: {
            type: 'array',
            description: 'Shelters named in the programme, operating ones first. Empty for "brak_danych".',
            items: {
              type: 'object',
              properties: {
                nazwa_w_programie: { type: 'string', description: 'Shelter name as written in the programme or in the source dataset.' },
                stan: { type: 'string', enum: [...STANY_WSKAZANIA], description: 'State of this shelter; values as in stan of the municipality.' },
                schroniska_id: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'List of shelter ids (field id in shelters.json), usually one. The same id may appear more than once in one municipality.',
                },
              },
              required: ['nazwa_w_programie', 'stan', 'schroniska_id'],
            },
          },
        },
        required: ['teryt', 'gmina', 'rodzaj', 'powiat', 'wojewodztwo', 'stan', 'uchwala_url', 'uchwala_data', 'wskazane'],
      },
    },
  };

  // Każdy rekord ma wszystkie pola (test porównuje klucze danych ze schematem), więc wymagane są wszystkie.
  const schema = { ...rekord, required: Object.keys(rekord.properties), $defs };

  return new Response(JSON.stringify(schema, null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
