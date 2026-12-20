import { getCollection } from 'astro:content';
import type { Locale } from '../config';

/** Proje sayfaları için getStaticPaths: iki dil de buradan. */
export async function projePaths(lang: Locale) {
  const liste = (await getCollection('projects'))
    .filter((e) => e.id.startsWith(`${lang}/`))
    .sort((a, b) => a.data.order - b.data.order);
  return liste.map((entry) => ({ params: { slug: entry.id.split('/').pop()! }, props: { entry } }));
}
