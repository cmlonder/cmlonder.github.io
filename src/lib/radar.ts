/**
 * Radar listeleri için ortak yardımcılar.
 *
 * Bülten başlıkları ("SaaS Bülteni — 5 Aralık 2026") okura bir şey
 * söylemiyor: seri adı ve tarih zaten satırın üstünde yazıyor. Haber
 * düzeninde başlık yerine "konu: özet" kullanıyoruz. Konu Spark'ın
 * dosyasından türetiliyor; dosyaya hiçbir şey yazılmıyor.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { RADAR_SERIES, type Locale } from '../config';
import fotoKayit from '../data/radar-foto.json';
import { localePath } from './content';

/** Türkçe asıl ya da İngilizce çeviri: kimlikler (`<seri>/<tarih>`) iki koleksiyonda aynı. */
export type Radar = CollectionEntry<'radar'> | CollectionEntry<'radarEn'>;

/** Radar adresi, dile göre: en -> /radar/..., tr -> /tr/radar/... */
export const radarYol = (lang: Locale, ...parca: string[]) => localePath(lang, 'radar', ...parca);

/** Dilin koleksiyonu: tr -> 'radar' (asıl), en -> 'radarEn' (çeviri). */
export const radarKoleksiyon = (lang: Locale) => (lang === 'en' ? 'radarEn' : 'radar') as 'radar' | 'radarEn';

/** Yayındaki sayılar, en yenisi başta. */
export async function radarGirdileri(lang: Locale): Promise<Radar[]> {
  const liste: Radar[] = await getCollection(radarKoleksiyon(lang));
  return liste
    .filter((e) => !e.data.draft || import.meta.env.DEV)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Aynı serinin önceki ve sonraki sayısı (tarih sırasıyla); sayfadaki gezinme için. */
export function komsular(liste: Radar[], entry: Radar): { prev: Radar | null; next: Radar | null } {
  const seri = entry.id.split('/')[0];
  const sibs = liste
    .filter((e) => e.id.startsWith(`${seri}/`))
    .sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf());
  const i = sibs.findIndex((e) => e.id === entry.id);
  return { prev: sibs[i - 1] ?? null, next: sibs[i + 1] ?? null };
}

/** Kategori ya da konu listesinin anahtarları: bir sayı hangi listelerde görünüyor. */
export const radarAnahtarlar = (e: Radar, tur: 'category' | 'topic'): string[] =>
  tur === 'category' ? (e.data.category ? [e.data.category] : []) : (e.data.topics ?? []);

export const seriOf = (e: Radar) => e.id.split('/')[0] as keyof typeof RADAR_SERIES;

/** Seri rengi: tokens.css'teki --c-s1..5, RADAR_SERIES sırasıyla. */
export function seriRenk(seri: string): string {
  const i = Object.keys(RADAR_SERIES).indexOf(seri);
  return `var(--c-s${(i < 0 ? 0 : i % 5) + 1})`;
}

// "5 Aralık 2026", "5 December 2026" ya da "December 5, 2026"
const TARIH = /^(\d{1,2}\s+\p{L}+\s+\d{4}|\p{L}+\s+\d{1,2},?\s+\d{4})$/u;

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

const BICIM = { tr: 'tr-TR', en: 'en-GB' } as const;
const kisaTarih = Object.fromEntries(Object.entries(BICIM).map(([l, t]) =>
  [l, new Intl.DateTimeFormat(t, { day: 'numeric', month: 'short', timeZone: 'UTC' })])) as Record<Locale, Intl.DateTimeFormat>;
const uzunTarih = Object.fromEntries(Object.entries(BICIM).map(([l, t]) =>
  [l, new Intl.DateTimeFormat(t, { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' })])) as Record<Locale, Intl.DateTimeFormat>;
const ayTarih = Object.fromEntries(Object.entries(BICIM).map(([l, t]) =>
  [l, new Intl.DateTimeFormat(t, { month: 'long', year: 'numeric', timeZone: 'UTC' })])) as Record<Locale, Intl.DateTimeFormat>;
export const kisa = (d: Date, lang: Locale = 'tr') => kisaTarih[lang].format(d);
export const uzun = (d: Date, lang: Locale = 'tr') => uzunTarih[lang].format(d);
/** "Aralık 2026" / "December 2026": seri sayfasında ay başlıkları. */
export const ayYil = (d: Date, lang: Locale = 'tr') => ayTarih[lang].format(d);
/** Sayı biçimi: Türkçede ondalık virgül, İngilizcede nokta. */
export const ondalik = (n: number, lang: Locale = 'tr') =>
  n.toLocaleString(BICIM[lang], { maximumFractionDigits: 1 });

/** Kaynak listesinin başlığı, iki dilde. */
export const KAYNAKLAR = /^## (Kaynaklar|Sources)\b/m;

/** Okuma süresi, dakika (200 kelime/dk; kaynak listesi dahil, kaba). */
export function dakika(e: Radar): number {
  const govde = (e.body ?? '').replace(/<[^>]+>/g, ' ').split(KAYNAKLAR)[0];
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
export function gelir(e: Radar, lang: Locale = 'tr'): { deger: string; etiket: string } | null {
  // Kalın rakamın kendisi ve hemen ardından gelen ~40 karakter: "**34 milyon dolar** yatırım"
  // gibi gelir olmayan rakamları ayırmak için bağlam şart. Gelir olduğu açık değilse görselde rakam yok.
  // İngilizce çeviride aynı kurallar İngilizce kelimelerle ("$4 million ARR", "funding").
  const en = lang === 'en';
  for (const m of (e.body ?? '').matchAll(/\*\*([^*]{2,80})\*\*([^*\n]{0,40})/g)) {
    const [ic, sonra] = [m[1], m[2]];
    if (!/dolar|dollar|\$/i.test(ic) || !/\d/.test(ic)) continue;
    const baglam = ic + ' ' + sonra;
    if (/yatırım|fon|değerleme|satın al|fiyat|paket|ücret|invest|fund|rais|valuation|acqui|pric|plan\b|fee/i.test(baglam)) continue;
    const tur = /ARR|yıllık (tekrarlayan )?gelir|annual (recurring )?revenue/i.test(baglam) ? (en ? 'annual revenue' : 'yıllık gelir')
      : /MRR|aylık (tekrarlayan )?gelir|monthly (recurring )?revenue/i.test(baglam) ? (en ? 'monthly revenue' : 'aylık gelir')
      : /gelir|ciro|revenue|sales/i.test(baglam) ? (en ? 'revenue' : 'gelir') : null;
    if (!tur) continue;
    const s = ic.match(/([\d.,]+)\s*(milyar|milyon|bin|billion|million|thousand|[kmb]\b)?/i);
    const arti = /üzerinde|aşan|aştı|over|above|more than|surpass|pass/i.test(baglam) ? '+' : '';
    const tahmin = /tahmin|estimat/i.test(baglam) ? (en ? 'est. ' : 'tahmini ') : '';
    if (s) {
      const birim = s[2] ? ' ' + s[2].toLowerCase() : '';
      return { deger: en ? `$${s[1]}${birim}${arti}` : `${s[1]}${birim} $${arti}`, etiket: tahmin + tur };
    }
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
