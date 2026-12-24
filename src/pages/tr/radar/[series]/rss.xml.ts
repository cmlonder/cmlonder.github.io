import type { APIContext } from 'astro';
import { RADAR_SERIES } from '../../../../config';
import { radarBesleme } from '../../../../lib/radar-rss';

/** Türkçe seri beslemesi; /radar/<seri>/rss.xml ile aynı içerik. */
export function getStaticPaths() {
  return Object.keys(RADAR_SERIES).map((series) => ({ params: { series } }));
}

export const GET = (context: APIContext) => radarBesleme(context, 'tr', context.params.series);
