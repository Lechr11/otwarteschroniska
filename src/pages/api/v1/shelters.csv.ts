// /api/v1/shelters.csv, cały dataset jako arkusz (jeden wiersz na rekord, kolejność jak w shelters.json).

import type { APIRoute } from 'astro';
import { loadShelters } from '../../../lib/data';
import { toCsv } from '../../../lib/csv';

export const GET: APIRoute = () => {
  return new Response(toCsv(loadShelters()), {
    status: 200,
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
