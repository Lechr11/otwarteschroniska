// /api/v1/manifest.json: opis zbioru i pokrycie danych.

import type { APIRoute } from 'astro';
import { loadGminy, loadMasterData, loadShelters } from '../../../lib/data';
import { COORDINATES_ATTRIBUTION } from '../../../lib/attribution';
import { computeCoverage } from '../../../lib/manifest';

export const GET: APIRoute = () => {
  const master = loadMasterData();
  const shelters = loadShelters();
  const coverage = computeCoverage(shelters);
  const { total_gminy, zrodlo } = loadGminy();

  const manifest = {
    schema_version: master.schema_version,
    generated_at: master.generated_at,
    total_shelters: master.total_shelters,
    license: master.license,
    endpoints: {
      manifest: '/api/v1/manifest.json',
      shelters_all: '/api/v1/shelters.json',
      shelters_by_wojewodztwo: '/api/v1/shelters/{wojewodztwo}.json',
      shelter_by_id: '/api/v1/shelters/by-id/{id}.json',
      schema: '/api/v1/schema.json',
      types: '/api/v1/types.d.ts',
      gminy: '/api/v1/gminy.json',
      shelters_csv: '/api/v1/shelters.csv',
      shelters_geojson: '/api/v1/shelters.geojson',
    },
    coverage,
    documentation: 'https://otwarteschroniska.org.pl/docs/',
    license_url: 'https://creativecommons.org/licenses/by/4.0/',
    total_gminy,
    attribution: {
      coordinates: COORDINATES_ATTRIBUTION,
      gminy: { nazwa: zrodlo.nazwa, url: zrodlo.url, licencja: zrodlo.licencja },
    },
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
