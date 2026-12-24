/**
 * Radar beslemeleri tek yerden (2. aşama, 24 Ara 2026).
 *
 * Türkçe beslemeler iki adreste aynı içerikle basılıyor:
 *   /radar/rss.xml, /radar/<seri>/rss.xml       eski adresler; mevcut aboneler
 *                                                (ve NEWSLETTER.lists) bunları okuyor,
 *                                                Türkçe kalıyorlar
 *   /tr/radar/rss.xml, /tr/radar/<seri>/rss.xml  Türkçe bölgenin kendi adresleri
 * İngilizce besleme: /radar/en.xml (bütün seriler, yalnız çevrilmiş sayılar).
 *
 * Bağlantı artık /tr/radar/... ama guid eski /radar/... adresi olarak
 * kalıyor: guid değişseydi okuyucular bütün sayıları yeni sanıp yeniden
 * gösterirdi.
 */
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, RADAR, radarSeriAdi, radarSeriBlurb, type Locale } from '../config';
import { tamMetin } from './rss';
import { radarGirdileri, radarYol } from './radar';

const LANGUAGE = { tr: 'tr', en: 'en' } as const;

export async function radarBesleme(context: APIContext, lang: Locale, series?: string) {
  const site = context.site ?? SITE.url;
  const entries = (await radarGirdileri(lang))
    .filter((e) => !e.data.draft && (!series || e.id.startsWith(`${series}/`)));
  // Türkçede eski kalıp korunuyor: seri beslemesinde önce Radar adı, genel beslemede önce seri adı.
  const kategoriler = (seri: string) => series ? [RADAR.name[lang], radarSeriAdi(seri, lang)] : [radarSeriAdi(seri, lang)];
  return rss({
    title: `${series ? radarSeriAdi(series, lang) : RADAR.name[lang]} — ${SITE.author}`,
    description: series ? radarSeriBlurb(series, lang) : RADAR.blurb[lang],
    site,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>${LANGUAGE[lang]}</language>`,
    items: await Promise.all(entries.map(async (e) => {
      const seri = e.id.split('/')[0];
      const link = radarYol(lang, e.id);
      const guid = lang === 'tr' ? new URL(`/radar/${e.id}/`, site).href : new URL(`${link}/`, site).href;
      return {
        title: e.data.title,
        description: e.data.summary,
        content: await tamMetin(e),
        pubDate: e.data.date,
        link,
        customData: `<guid isPermaLink="true">${guid}</guid>`,
        categories: [...kategoriler(seri), ...(e.data.topics ?? [])],
      };
    })),
  });
}
