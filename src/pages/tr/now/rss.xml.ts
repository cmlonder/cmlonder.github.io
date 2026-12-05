import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, PAGE } from '../../../config';

// Şu Sıralar akışının kendi beslemesi; ana RSS'e karışmıyor.
export async function GET(context: APIContext) {
  const lang = 'tr' as const;
  const hepsi = (await getCollection('now'))
    .filter((e) => e.id.startsWith('tr/') && !e.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return rss({
    title: `${SITE.author} — ${PAGE[lang].nowTitle}`,
    description: PAGE[lang].nowBlurb,
    site: context.site ?? SITE.url,
    customData: `<language>${lang}</language>`,
    items: hepsi.map((e) => {
      const metin = (e.body ?? '').trim();
      return {
        title: e.data.title ?? (metin.length > 80 ? metin.slice(0, 79) + '…' : metin),
        description: metin + (e.data.url ? `\n\n${e.data.url}` : ''),
        pubDate: e.data.date,
        link: `/tr/now/${e.id.split('/').pop()}`,
      };
    }),
  });
}
