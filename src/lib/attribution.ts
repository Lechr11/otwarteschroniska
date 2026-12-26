// Podpis współrzędnych (GUGiK + OpenStreetMap) i zdanie o ODbL, wspólne dla stron i schema.json.
// Brzmienie podpisu musi być dosłowne (warunki GUGiK i licencja ODbL dla punktów geo_zrodlo: osm).

export const GEO_ATTRIBUTION =
  'Współrzędne: Główny Urząd Geodezji i Kartografii (Państwowy Rejestr Granic, usługa UUG), przeliczone na WGS 84; część punktów: © OpenStreetMap contributors, dane na licencji ODbL, https://www.openstreetmap.org/copyright';

export const ODBL_NOTE_EN =
  'The CC-BY 4.0 licence of this dataset does not change the ODbL terms that apply to points with geo_zrodlo "osm".';

export const ODBL_NOTE_PL =
  'Licencja CC-BY 4.0 tego zbioru nie zmienia warunków licencji ODbL dla punktów z geo_zrodlo „osm”.';

/** Podpis współrzędnych razem ze zdaniem o ODbL: manifest.json i shelters.geojson. */
export const COORDINATES_ATTRIBUTION = `${GEO_ATTRIBUTION}. ${ODBL_NOTE_EN}`;
