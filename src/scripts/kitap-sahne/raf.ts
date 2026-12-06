/**
 * F22 içerik normalizasyonu ve raflar. Üç kaynaktan (NDC, EDIFACT, LCC API)
 * gelen ham teklifler farklı adlarla ve kopyalarla geliyor; normalizasyon
 * açılınca kopyalar eleniyor, özellikler aynı dile çevriliyor ve teklifler
 * Basic / Standard / Flex raflarına diziliyor. Varyant `kanal`: aynı
 * havayolunun fiyatı kanala göre görünüp kayboluyor (Basic GDS'ten çekildi).
 */
import { Sahne, el } from './ortak';
import { ikon } from './belgeler';

type Teklif = { hy: string; kaynak: string; ad: string; fiyat: number; bagaj: boolean; degisim: boolean; wifi: boolean; raf: 0 | 1 | 2 };
const HAM: Teklif[] = [
  { hy: 'XX', kaynak: 'NDC', ad: 'EcoLight', fiyat: 89, bagaj: false, degisim: false, wifi: false, raf: 0 },
  { hy: 'XX', kaynak: 'EDIFACT', ad: 'Y/QLOWOW', fiyat: 89, bagaj: false, degisim: false, wifi: false, raf: 0 },
  { hy: 'XX', kaynak: 'NDC', ad: 'EcoFlex', fiyat: 159, bagaj: true, degisim: true, wifi: true, raf: 2 },
  { hy: 'YY', kaynak: 'NDC', ad: 'Classic', fiyat: 119, bagaj: true, degisim: false, wifi: false, raf: 1 },
  { hy: 'YY', kaynak: 'EDIFACT', ad: 'M/MSTD', fiyat: 124, bagaj: true, degisim: false, wifi: false, raf: 1 },
  { hy: 'ZZ', kaynak: 'LCC API', ad: 'BASIC', fiyat: 59, bagaj: false, degisim: false, wifi: false, raf: 0 },
  { hy: 'ZZ', kaynak: 'LCC API', ad: 'BUNDLE+', fiyat: 109, bagaj: true, degisim: true, wifi: false, raf: 2 },
];
const RAF = ['Basic', 'Standard', 'Flex'];

class Raf extends Sahne {
  private alan!: HTMLDivElement;
  private metin!: HTMLParagraphElement;

  protected kur() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.alan = el('div', { class: 'ks-belge-alan' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    if (this.getAttribute('varyant') === 'kanal') return this.kanal(k);
    this.secim('Görünüm', [['ham', 'Ham sonuçlar'], ['raf', 'Normalize, raflarda']], 'ham', v => (v === 'ham' ? this.ham() : this.raflar()), k);
    this.ham();
  }

  private kart(p: HTMLElement, t: Teklif, ham: boolean) {
    const c = el('div', { class: 'ks-teklif' }, '', p);
    el('b', {}, `${t.hy} · ${ham ? t.ad : RAF[t.raf]}`, c);
    el('span', { class: 'ks-fiyat' }, `${t.fiyat} €`, c);
    if (ham) el('small', {}, t.kaynak, c);
    else { const o = el('span', { class: 'ks-ozellik' }, '', c); for (const [v, i] of [[t.bagaj, 'bavul'], [t.degisim, 'degis'], [t.wifi, 'wifi']] as const) { const s = ikon(i); if (!v) s.style.opacity = '.2'; o.append(s); } }
    return c;
  }

  private ham() {
    this.alan.replaceChildren();
    const l = el('div', { class: 'ks-teklifler' }, '', this.alan);
    HAM.forEach((t, i) => { const c = this.kart(l, t, true); c.style.animationDelay = `${i * 50}ms`; });
    this.metin.textContent = '7 sonuç, üç biçim: "EcoLight", "Y/QLOWOW" ve "BASIC" aslında aynı rafın ürünleri; XX\'in ucuz teklifi hem NDC\'den hem EDIFACT\'ten iki kez gelmiş.';
  }

  private raflar() {
    this.alan.replaceChildren();
    const tek = HAM.filter((t, i) => !(t.kaynak === 'EDIFACT' && HAM.some((u, j) => j !== i && u.hy === t.hy && u.raf === t.raf && u.kaynak === 'NDC')));
    const g = el('div', { class: 'ks-kolonlar' }, '', this.alan);
    RAF.forEach((r, ri) => {
      const k = el('div', { class: 'ks-kolon' }, '', g); el('h4', {}, r, k);
      const ic = el('div', { class: 'ks-teklifler' }, '', k);
      tek.filter(t => t.raf === ri).sort((a, b) => a.fiyat - b.fiyat).forEach((t, i) => { const c = this.kart(ic, t, false); c.style.animationDelay = `${i * 70}ms`; });
    });
    this.metin.textContent = `Kopyalar elendi (${HAM.length - tek.length}), her teklif bagaj, değişiklik ve Wi-Fi özelliklerine göre bir rafa kondu. Ajans artık elmayla elmayı karşılaştırıyor; EDIFACT'ten gelen 124 €'luk YY yerine NDC'deki 119 € kaldı.`;
  }

  private kanal(k: HTMLElement) {
    const KANAL: Record<string, number[]> = { 'Havayolu sitesi': [0, 1, 2], 'NDC': [0, 1, 2], 'GDS (EDIFACT)': [1, 2] };
    const ciz = (ad: string) => {
      this.alan.replaceChildren();
      const l = el('div', { class: 'ks-teklifler' }, '', this.alan);
      HAM.filter(t => t.hy === 'XX' && t.kaynak === 'NDC' || t.hy === 'YY' && t.kaynak === 'NDC').concat([{ hy: 'XX', kaynak: 'NDC', ad: 'EcoClassic', fiyat: 119, bagaj: true, degisim: false, wifi: false, raf: 1 }])
        .filter(t => t.hy !== 'XX' || KANAL[ad].includes(t.raf)).sort((a, b) => a.fiyat - b.fiyat).forEach(t => this.kart(l, t, false));
      this.metin.textContent = ad === 'GDS (EDIFACT)' ? 'Havayolu en ucuz ürününü (Basic) GDS\'ten çekti: aynı uçuş bu kanalda 119 €\'dan başlıyor. Kanal, görünen fiyatı belirliyor.' : `${ad}: XX'in bütün rafları görünüyor, en ucuz teklif 89 €.`;
    };
    this.secim('Kanal', Object.keys(KANAL).map(a => [a, a] as [string, string]), 'Havayolu sitesi', ciz, k);
    ciz('Havayolu sitesi');
  }
}

customElements.define('c-raf', Raf);
