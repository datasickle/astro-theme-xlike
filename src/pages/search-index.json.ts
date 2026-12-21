import type { APIRoute } from 'astro';
import { getSearchIndex } from '../lib/search';

export const GET: APIRoute = async () => {
  const items = await getSearchIndex();
  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
