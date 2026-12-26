// /api/v1/shelters.geojson, rekordy ze współrzędnymi do pokazania na mapie.

import type { APIRoute } from 'astro';
import { loadMasterData } from '../../../lib/data';
import { toGeoJson } from '../../../lib/geojson';

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(toGeoJson(loadMasterData()), null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/geo+json; charset=utf-8' },
  });
};
