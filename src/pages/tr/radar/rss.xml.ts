import type { APIContext } from 'astro';
import { radarBesleme } from '../../../lib/radar-rss';

/** Türkçe Radar beslemesi; /radar/rss.xml ile aynı içerik. */
export const GET = (context: APIContext) => radarBesleme(context, 'tr');
