import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE, UI } from '../config';
import { fragmentExcerpt } from '../lib/fragments';
import { getFeedEntries } from '../lib/feed';
import { plainText } from '../lib/text';

export const GET: APIRoute = async (context) => {
  const entries = await getFeedEntries();
  const site = context.site ?? new URL(SITE.url);

  return rss({
    title: SITE.title,
    description: SITE.description,
    site,
    items: entries.map((entry) => {
      if (entry.kind === 'post') {
        const { post } = entry;
        return {
          title: post.data.title,
          description: post.data.description,
          pubDate: post.data.date,
          link: new URL(entry.href, site).href,
          categories: post.data.tags,
        };
      }
      const { fragment } = entry;
      const text = plainText(fragment.body ?? '');
      return {
        title: fragmentExcerpt(fragment, 72) || UI.fragments.detail.fallbackTitle,
        description: text,
        pubDate: fragment.data.date,
        link: new URL(entry.href, site).href,
        categories: [UI.fragments.detail.kindTag],
      };
    }),
    customData: `<language>${SITE.language}</language>`,
  });
};
