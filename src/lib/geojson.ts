// Zbiór jako GeoJSON FeatureCollection: tylko rekordy z punktem, kolejność współrzędnych [lng, lat].

import type { MasterData } from '../schemas/shelter';
import { COORDINATES_ATTRIBUTION } from './attribution';

export function toGeoJson(master: MasterData) {
  return {
    type: 'FeatureCollection',
    license: master.license,
    attribution: COORDINATES_ATTRIBUTION,
    generated_at: master.generated_at,
    features: master.shelters.flatMap((s) => (s.geo ? [{
      type: 'Feature',
      id: s.id,
      geometry: { type: 'Point', coordinates: [s.geo.lng, s.geo.lat] },
      properties: {
        id: s.id,
        nazwa: s.nazwa,
        typ: s.typ,
        status: s.status,
        wojewodztwo: s.wojewodztwo,
        miasto: s.miasto,
        adres: s.adres,
        telefon: s.telefon,
        www: s.www,
        geo_zrodlo: s.geo_zrodlo,
        geo_dokladnosc: s.geo_dokladnosc,
      },
    }] : [])),
  };
}
