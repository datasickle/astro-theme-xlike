import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/config';

// https://astro.build/config
export default defineConfig({
  site: SITE.url,
  integrations: [
    sitemap({
      // 碎片详情页不收录（与页面上的 noindex 一致），碎片列表页保留。
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return !(pathname.startsWith('/fragments/') && pathname !== '/fragments/');
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
