/**
 * Havayolu belgelerinin "gerçek nesne" çizimleri: PNR ekranı, e-bilet koçanı,
 * EMD fişi, Order fişi, biniş kartı. Birden çok sahne kullanıyor; hepsi düz
 * DOM, renk token'dan (kitap-sahne.css içindeki .b-* sınıfları).
 */
import { el } from './ortak';

/** Küçük çizgi ikonlar, 24'lük kutuda; currentColor ile boyanıyor. */
export const IKON: Record<string, string> = {
  ucak: '<path d="M2 13l8-1 5-8h2l-2 8 5 1 2-2h1l-1 3 1 3h-1l-2-2-5 1 2 8h-2l-5-8-8-1z"/>',
  bavul: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v6M15 11v6"/>',
  koltuk: '<path d="M7 3v9a2 2 0 002 2h7l2 6M7 14l-1 6M5 9h2M14 14v-3"/>',
  fincan: '<path d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5zM16 11h2a2 2 0 010 4h-2M8 3v3M12 3v3"/>',
  yemek: '<path d="M6 3v8M4 3v5a2 2 0 004 0V3M6 11v10M16 3c-2 2-2 6 0 8v10"/>',
  wifi: '<path d="M2 9a15 15 0 0120 0M5 13a10 10 0 0114 0M8.5 16.5a5 5 0 017 0"/><circle cx="12" cy="20" r="1"/>',
  kalkan: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  bilet: '<path d="M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  zarf: '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M3 7l9 6 9-6"/>',
  oncelik: '<path d="M4 12h12M12 6l6 6-6 6"/>',
  degis: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  kisi: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
};

export function ikon(ad: string, sinif = 'b-ikon') {
  const s = el('span', { class: sinif, 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IKON[ad] ?? IKON.bilet}</svg>`;
  return s;
}

/** Yeşil ekran yerine site renkleriyle bir rezervasyon terminali. */
export function pnrEkrani(parent: Element, kod: string, satirlar: { metin: string; yeni?: boolean }[]) {
  const e = el('div', { class: 'b-pnr', role: 'img', 'aria-label': `PNR ${kod}: ${satirlar.map(s => s.metin).join('; ')}` }, '', parent);
  const ust = el('div', { class: 'b-pnr-ust' }, '', e);
  el('span', {}, 'RLOC', ust); el('b', {}, kod, ust);
  for (const s of satirlar) {
    const l = el('div', { class: 'b-pnr-satir' }, s.metin, e);
    if (s.yeni) l.toggleAttribute('data-yeni', true);
  }
  el('div', { class: 'b-imlec' }, '>', e);
  return e;
}

/** Delikli koçanlı e-bilet. */
export function biletKocani(parent: Element, o: { no: string; rota: string; kuponlar: string[]; yeni?: boolean; baslik?: string }) {
  const b = el('div', { class: 'b-bilet', role: 'img', 'aria-label': `${o.baslik ?? 'E-bilet'} ${o.no}, ${o.rota}` }, '', parent);
  if (o.yeni) b.toggleAttribute('data-cevir', true);
  const ana = el('div', { class: 'b-bilet-ana' }, '', b);
  el('span', { class: 'b-etiket' }, o.baslik ?? 'E-bilet', ana);
  el('strong', { class: 'b-rota' }, o.rota, ana);
  el('span', { class: 'b-no' }, o.no, ana);
  const kocan = el('div', { class: 'b-kocan' }, '', b);
  o.kuponlar.forEach((k, i) => el('span', {}, `K${i + 1} ${k}`, kocan));
  return b;
}

/** Yazıcıdan çıkan EMD fişi. */
export function emdFisi(parent: Element, o: { tur: 'EMD-A' | 'EMD-S'; ad: string; ikonAd: string; bag?: string; yeni?: boolean }) {
  const f = el('div', { class: `b-emd${o.tur === 'EMD-A' ? ' b-emd-a' : ''}`, role: 'img', 'aria-label': `${o.tur} ${o.ad}${o.bag ? `, ${o.bag}` : ''}` }, '', parent);
  if (o.yeni) f.toggleAttribute('data-bas', true);
  const ust = el('div', { class: 'b-emd-ust' }, '', f);
  ust.append(ikon(o.ikonAd));
  el('strong', {}, o.tur, ust);
  el('span', {}, o.ad, f);
  if (o.bag) el('span', { class: 'b-zimba' }, o.bag, f);
  return f;
}

/** Tek sipariş fişi; kalemler ikonlu satırlar. */
export function orderFisi(parent: Element, kod: string, kalemler: { ad: string; ikonAd: string; yeni?: boolean; dokundu?: boolean }[]) {
  const o = el('div', { class: 'b-order', role: 'img', 'aria-label': `Order ${kod}: ${kalemler.map(k => k.ad).join(', ')}` }, '', parent);
  const ust = el('div', { class: 'b-order-ust' }, '', o);
  el('span', {}, 'ORDER', ust); el('b', {}, kod, ust);
  for (const k of kalemler) {
    const r = el('div', { class: 'b-order-kalem' }, '', o);
    r.append(ikon(k.ikonAd));
    el('span', {}, k.ad, r);
    if (k.yeni) r.toggleAttribute('data-yeni', true);
    if (k.dokundu) r.toggleAttribute('data-dokundu', true);
  }
  el('div', { class: 'b-order-alt' }, `${kalemler.length} kalem · tek kayıt · tek ödeme`, o);
  return o;
}

/** Biniş kartı. */
export function binisKarti(parent: Element, o: { ad: string; rota: [string, string]; ucus: string; koltuk: string; grup?: string; durum?: string }) {
  const b = el('div', { class: 'b-binis', role: 'img', 'aria-label': `Biniş kartı ${o.rota.join('-')} ${o.ucus}, koltuk ${o.koltuk}` }, '', parent);
  const ana = el('div', { class: 'b-bilet-ana' }, '', b);
  el('span', { class: 'b-etiket' }, 'Biniş kartı', ana);
  const r = el('strong', { class: 'b-rota' }, '', ana);
  r.append(o.rota[0], ikon('ucak', 'b-ikon b-ikon-ic'), o.rota[1]);
  el('span', { class: 'b-no' }, `${o.ad} · ${o.ucus}`, ana);
  const kocan = el('div', { class: 'b-kocan' }, '', b);
  el('span', {}, `Koltuk ${o.koltuk}`, kocan);
  if (o.grup) el('span', {}, `Grup ${o.grup}`, kocan);
  if (o.durum) el('span', { class: 'b-durum' }, o.durum, kocan);
  return b;
}
