// /api/v1/gminy.json, które schronisko wskazuje program opieki nad zwierzętami w każdej gminie.

import type { APIRoute } from 'astro';
import { loadGminy } from '../../../lib/data';

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(loadGminy(), null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
