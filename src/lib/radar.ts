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
import fotoKayit from '../data/radar-foto.json';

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

/** Tohumlu rastgele sayı üreteci; aynı bülten hep aynı görseli verir. */
export function rastgele(tohum: string): () => number {
  let h = 2166136261;
  for (const ch of tohum) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 16777619); }
  let r = h >>> 0;
  return () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

/**
 * Gövdedeki ilk gelir rakamı ("**10 milyon dolar yıllık ...**" -> "10 milyon $", "ARR").
 * Görselde manşet rakam olarak kullanılıyor; bulunamazsa null.
 */
export function gelir(e: Radar): { deger: string; etiket: string } | null {
  // Kalın rakamın kendisi ve hemen ardından gelen ~40 karakter: "**34 milyon dolar** yatırım"
  // gibi gelir olmayan rakamları ayırmak için bağlam şart. Gelir olduğu açık değilse görselde rakam yok.
  for (const m of (e.body ?? '').matchAll(/\*\*([^*]{2,80})\*\*([^*\n]{0,40})/g)) {
    const [ic, sonra] = [m[1], m[2]];
    if (!/dolar|\$/.test(ic) || !/\d/.test(ic)) continue;
    const baglam = ic + ' ' + sonra;
    if (/yatırım|fon|değerleme|satın al|fiyat|paket|ücret/i.test(baglam)) continue;
    const tur = /ARR|yıllık (tekrarlayan )?gelir/i.test(baglam) ? 'yıllık gelir'
      : /MRR|aylık (tekrarlayan )?gelir/i.test(baglam) ? 'aylık gelir'
      : /gelir|ciro/i.test(baglam) ? 'gelir' : null;
    if (!tur) continue;
    const s = ic.match(/([\d.,]+)\s*(milyar|milyon|bin)?/i);
    const arti = /üzerinde|aşan|aştı/i.test(baglam) ? '+' : '';
    const tahmin = /tahmin/i.test(baglam) ? 'tahmini ' : '';
    if (s) return { deger: `${s[1]}${s[2] ? ' ' + s[2].toLowerCase() : ''} $${arti}`, etiket: tahmin + tur };
  }
  return null;
}

/** Indie görselinin ve mini oyunun piksel yaratığı: 13x12, aynalı, bültene özgü. */
export function yaratikCiz(tohum: string): { x: number; y: number; k: 'govde' | 'golge' | 'goz' }[] {
  const r = rastgele(tohum + '#yaratik');
  const out: { x: number; y: number; k: 'govde' | 'golge' | 'goz' }[] = [];
  const yari = 7, boy = 12;
  for (let y = 0; y < boy; y++) for (let x = 0; x < yari; x++) {
    const merkez = x === yari - 1;
    const doluluk = 0.62 - Math.abs(y - boy / 2) / boy * 0.5 - (yari - 1 - x) * 0.04;
    if (r() < doluluk || (merkez && y > 1 && y < boy - 2) || (y === 4 && x === yari - 3)) {
      const k = y === 4 && x === yari - 3 ? 'goz' : r() > 0.82 ? 'golge' : 'govde';
      out.push({ x, y, k });
      if (!merkez) out.push({ x: (yari - 1) * 2 - x, y, k });
    }
  }
  return out;
}

/**
 * Bültenin fotoğrafları: scripts/radar-foto.mjs'in bulup gözle elenen,
 * public/radar/foto/ altına WebP olarak yazdığı görseller. İlki kapak,
 * kalanlar gövdeye serpiştiriliyor. Kayıt yoksa boş liste; sayfa o zaman
 * yalnızca çizilmiş sahneyi gösteriyor.
 */
export interface RadarFoto {
  src: string; w: number; h: number;
  /** ekran, figur, readme, paylasim, kapak, logo, uretilmis */
  tur: string;
  alt: string;
  /** Görselin alındığı sayfa. */
  kaynak: string;
  uretildi?: boolean;
}

export const fotolar = (id: string): RadarFoto[] =>
  ((fotoKayit as Record<string, RadarFoto[]>)[id] ?? []);

/** "@560" küçük kopya: kartlarda ve srcset'te. */
export const kucuk = (src: string) => src.replace(/\.webp$/, '@560.webp');

/** Kaynak sayfanın görünen adı: "store.steampowered.com" -> "Steam". */
export function kaynakAdi(url: string): string {
  let h = '';
  try { h = new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
  if (/steampowered|steamstatic/.test(h)) return 'Steam';
  if (/arxiv/.test(h)) return 'arXiv';
  if (/githubusercontent|github/.test(h)) return 'GitHub';
  return h;
}
