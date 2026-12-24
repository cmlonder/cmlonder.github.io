import type { APIContext } from 'astro';
import { RADAR_SERIES } from '../../../config';
import { radarBesleme } from '../../../lib/radar-rss';

/** Seri başına besleme: okur (ve Buttondown) yalnız istediği seriyi alsın.
    Eski adres: mevcut aboneler ve NEWSLETTER.lists için Türkçe kalıyor. */
export function getStaticPaths() {
  return Object.keys(RADAR_SERIES).map((series) => ({ params: { series } }));
}

export const GET = (context: APIContext) => radarBesleme(context, 'tr', context.params.series);
