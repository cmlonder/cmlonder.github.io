/**
 * Radar listeleri için ortak yardımcılar.
 *
 * Bülten başlıkları ("SaaS Bülteni — 5 Aralık 2026") okura bir şey
 * söylemiyor: seri adı ve tarih zaten satırın üstünde yazıyor. Haber
 * düzeninde başlık yerine "konu: özet" kullanıyoruz. Konu Spark'ın
 * dosyasından türetiliyor; dosyaya hiçbir şey yazılmıyor.
 */
import type { CollectionEntry } from 'astro:content';
import { RADAR_SERIES } from '../config';

type Radar = CollectionEntry<'radar'>;

export const seriOf = (e: Radar) => e.id.split('/')[0] as keyof typeof RADAR_SERIES;

/** Seri rengi: tokens.css'teki --c-s1..5, RADAR_SERIES sırasıyla. */
export function seriRenk(seri: string): string {
  const i = Object.keys(RADAR_SERIES).indexOf(seri);
  return `var(--c-s${(i < 0 ? 0 : i % 5) + 1})`;
}

const TARIH = /^\d{1,2}\s+\p{L}+\s+\d{4}$/u;

/** kebab adın gövdedeki gerçek yazılışı: "cal-com" -> "Cal.com", "fly-io" -> "Fly.io". */
function yazilis(kebab: string, govde: string): string {
  const desen = kebab.split('-').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s.\\-]?');
  const m = govde.match(new RegExp(`(?<![\\p{L}\\d])${desen}(?![\\p{L}\\d])`, 'iu'));
  if (m) return m[0];
  return kebab.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join(' ');
}

/** Bültenin konusu: proje, oyun, makale ya da ürün adları. Bulunamazsa boş. */
export function konu(e: Radar): string {
  const ek = e.data.title.split(' — ').slice(1).join(' — ').trim();
  if (ek && !TARIH.test(ek)) return ek;

  const govde = e.body ?? '';
  // Solo: "## Yapay zeka öncesi: Charlie Clark — Liinks" başlıklarındaki ürün adları.
  const urunler = [...govde.matchAll(/^##\s+[^\n:]+:\s*[^\n]*?—\s*([^\n]+)$/gm)].map((m) => m[1].trim());
  if (urunler.length) return urunler.join(', ');

  const s = e.data.subjects ?? [];
  return s.map((k) => yazilis(k, govde)).join(', ');
}

const kisaTarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const uzunTarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' });
export const kisa = (d: Date) => kisaTarih.format(d);
export const uzun = (d: Date) => uzunTarih.format(d);

/** Okuma süresi, dakika (200 kelime/dk; kaynak listesi dahil, kaba). */
export function dakika(e: Radar): number {
  const govde = (e.body ?? '').replace(/<[^>]+>/g, ' ').split(/^## Kaynaklar/m)[0];
  return Math.max(1, Math.round(govde.split(/\s+/).filter(Boolean).length / 200));
}
