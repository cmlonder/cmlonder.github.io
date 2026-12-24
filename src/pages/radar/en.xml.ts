import type { APIContext } from 'astro';
import { radarBesleme } from '../../lib/radar-rss';

/** İngilizce Radar beslemesi: bütün seriler, yalnız çevrilmiş sayılar. */
export const GET = (context: APIContext) => radarBesleme(context, 'en');
