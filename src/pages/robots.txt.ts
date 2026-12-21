import type { APIRoute } from 'astro';
import { SITE } from '../config';

export const GET: APIRoute = (context) => {
  const base = context.site ?? new URL(SITE.url);
  const sitemap = new URL('sitemap-index.xml', base).href;

  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
