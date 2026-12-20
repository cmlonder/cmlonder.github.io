import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE, PAGE, type Locale } from '../config';
import { localePath } from './content';

/** Şu Sıralar: bir dilin yayındaki paylaşımları, yeniden eskiye. */
export async function nowEntries(lang: Locale) {
  return (await getCollection('now'))
    .filter((e) => e.id.startsWith(`${lang}/`) && !e.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** [slug] sayfaları için getStaticPaths: iki dil de buradan. */
export async function nowPaths(lang: Locale) {
  const all = await nowEntries(lang);
  return all.map((entry, i) => ({
    params: { slug: entry.id.split('/').pop()! },
    props: { entry, yeni: all[i - 1] ?? null, eski: all[i + 1] ?? null },
  }));
}

/** Şu Sıralar beslemesi; ana RSS'e karışmıyor. */
export async function nowRss(lang: Locale, site: URL | undefined) {
  const hepsi = await nowEntries(lang);
  return rss({
    title: `${SITE.author} — ${PAGE[lang].nowTitle}`,
    description: PAGE[lang].nowBlurb,
    site: site ?? SITE.url,
    customData: `<language>${lang}</language>`,
    items: hepsi.map((e) => {
      const metin = (e.body ?? '').trim();
      return {
        title: e.data.title ?? (metin.length > 80 ? metin.slice(0, 79) + '…' : metin),
        description: metin + (e.data.url ? `\n\n${e.data.url}` : ''),
        pubDate: e.data.date,
        link: localePath(lang, 'now', e.id.split('/').pop()!),
      };
    }),
  });
}
