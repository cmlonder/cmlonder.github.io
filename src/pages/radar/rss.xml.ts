import type { APIContext } from 'astro';
import { radarBesleme } from '../../lib/radar-rss';

/** Bütün radar serileri tek beslemede; yazılar YOK (ana besleme onlar için).
    Eski adres: mevcut aboneler için Türkçe kalıyor (bkz. lib/radar-rss.ts). */
export const GET = (context: APIContext) => radarBesleme(context, 'tr');
