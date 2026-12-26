// /api/v1/shelters/by-id/{id}.json: jeden rekord po stałym id.
// Każde dawne ID z `aliases` ma własny plik z tym samym rekordem (w środku nowe `id`).

import type { APIRoute, GetStaticPaths } from 'astro';
import { loadShelters, getShelter } from '../../../../../lib/data';

export const getStaticPaths: GetStaticPaths = () => {
  return loadShelters().flatMap((s) => [s.id, ...(s.aliases ?? [])].map((slug) => ({ params: { slug } })));
};

export const GET: APIRoute = ({ params }) => {
  const slug = params.slug as string;
  const shelter = getShelter(slug);
  if (!shelter) {
    return new Response(JSON.stringify({ error: 'Not found', id: slug }), {
      status: 404,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  return new Response(JSON.stringify(shelter, null, 2), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
