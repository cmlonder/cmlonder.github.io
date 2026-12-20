import type { APIContext } from 'astro';
import { nowRss } from '../../lib/now';

export const GET = (context: APIContext) => nowRss('en', context.site);
