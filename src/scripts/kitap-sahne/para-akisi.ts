/**
 * F16 para akışları. Varyantlar:
 * - prorate (varsayılan): aktarmalı biletin parası bacaklara dört yöntemle bölünüyor.
 * - bsp: üç acente, üç havayolu; BSP olmadan dokuz ödeme, BSP ile altı net ödeme.
 * - mor: acente modeli ile satıcı-kayıt (merchant of record) modelinde paranın
 *   kimde beklediği; uçuş iptal olunca iadeyi kimin cebinden yapılacağı.
 */
import { Sahne, el, svg, para } from './ortak';

class ParaAkisi extends Sahne {
  private metin!: HTMLParagraphElement;

  protected kur() {
    const v = this.getAttribute('varyant');
    if (v === 'bsp') return this.bsp();
    if (v === 'mor') return this.mor();
    this.prorate();
  }

  private prorate() {
    let ucret = 900, mil1 = 1235, mil2 = 1562, yerel1 = 300, yerel2 = 475;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const alan = el('div', { class: 'ks-cubuklar ks-pay' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const yontem: [string, number][] = [
        ['Eşit', 0.5],
        ['Mil', mil1 / (mil1 + mil2)],
        ['Karekök mil', Math.sqrt(mil1) / (Math.sqrt(mil1) + Math.sqrt(mil2))],
        ['Yerel ücret', yerel1 / (yerel1 + yerel2)],
      ];
      alan.replaceChildren();
      for (const [ad, p] of yontem) {
        const r = el('div', { class: 'ks-pay-satir' }, '', alan);
        el('span', {}, ad, r);
        const bar = el('div', { class: 'ks-pay-bar' }, '', r);
        const a = el('i', {}, para(ucret * p), bar); a.style.flexGrow = String(p);
        const b = el('i', {}, para(ucret * (1 - p)), bar); b.style.flexGrow = String(1 - p);
      }
      this.metin.textContent = `${para(ucret)}'lık LAX-BOS bileti LAX-DFW (${mil1} mil) ve DFW-BOS (${mil2} mil) bacaklarına bölünüyor. Kısa bacak, karekök milde mil yöntemine göre daha çok pay alıyor; yerel ücret yönteminde pay o bacağın tek başına satış fiyatına göre.`;
    };
    this.kaydirici('Bilet ücreti', 300, 1500, 10, ucret, v => `${v} $`, v => { ucret = v; ciz(); }, k);
    this.kaydirici('İlk bacağın mili', 200, 3000, 50, mil1, v => `${v}`, v => { mil1 = v; ciz(); }, k);
    void mil2; void yerel2; void yerel1;
    ciz();
  }

  private bsp() {
    let bspVar = true;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 220', role: 'img', 'aria-label': 'Acentelerden havayollarına ödemeler' }, this.kok);
    const oku = this.okumalar(['Ödeme sayısı', 'Acente başına', 'Havayolu başına']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ACENTE = ['Acente 1', 'Acente 2', 'Acente 3'], HY = ['XX', 'YY', 'ZZ'];
    const ciz = () => {
      s.replaceChildren();
      const ay = (i: number) => 40 + i * 70, hx = 560, ax = 60;
      const kutu = (x: number, y: number, ad: string) => { svg('rect', { x: x - 50, y: y - 16, width: 100, height: 32, rx: 6, class: 'k-zemin' }, s); svg('text', { x, y: y + 5, 'text-anchor': 'middle' }, s).textContent = ad; };
      const cizgi = (x1: number, y1: number, x2: number, y2: number, i: number) => {
        const p = svg('path', { d: `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`, class: 'k-isaret ks-akan' }, s);
        p.style.strokeWidth = '2'; p.style.animationDelay = `${i * 80}ms`;
      };
      let n = 0;
      if (bspVar) {
        kutu(310, 110, 'BSP');
        ACENTE.forEach((_, i) => cizgi(ax + 50, ay(i), 260, 110, n++));
        HY.forEach((_, j) => cizgi(360, 110, hx - 50, ay(j), n++));
      } else ACENTE.forEach((_, i) => HY.forEach((__, j) => cizgi(ax + 50, ay(i), hx - 50, ay(j), n++)));
      ACENTE.forEach((a, i) => kutu(ax, ay(i), a));
      HY.forEach((h, j) => kutu(hx, ay(j), h));
      oku([`${n}`, bspVar ? '1 ödeme' : '3 ödeme', bspVar ? '1 tahsilat' : '3 tahsilat']);
      this.metin.textContent = bspVar ? 'BSP her acentenin bütün havayollarına olan borcunu tek tutarda topluyor, her havayoluna tek tutar ödüyor. Satış arttıkça fark büyüyor: 50 acente ve 100 havayolunda 5.000 yerine 150 ödeme.' : 'BSP yokken her acente her havayoluna ayrı ödüyor: 3 × 3 = 9 ödeme, her biri ayrı mutabakat.';
    };
    this.secim('Takas', [['1', 'BSP ile'], ['0', 'BSP olmadan']], '1', v => { bspVar = v === '1'; ciz(); }, k);
    ciz();
  }

  private mor() {
    let model: 'acente' | 'merchant' = 'acente';
    let iptal = false;
    let gun = 0;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kasa = el('div', { class: 'ks-kasalar' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      // 1. gün yolcu 500 öder. Acente modelinde para BSP üzerinden 15. gün havayoluna geçer.
      // Merchant modelinde acente tahsil eder, uçuş (20. gün) sonrası 30. gün havayoluna öder.
      // İptal 10. gün: iade 7 gün içinde (17. gün) yolcuya.
      const b: Record<string, number> = { Yolcu: 0, Acente: 0, Havayolu: 0 };
      const ekle = (gunNe: number, ad: string, v: number) => { if (gun >= gunNe) b[ad] += v; };
      ekle(1, 'Yolcu', -500); ekle(1, 'Acente', 500);
      if (model === 'acente') {
        ekle(15, 'Acente', -500); ekle(15, 'Havayolu', 500);
        if (iptal) { ekle(17, 'Yolcu', 500); ekle(17, 'Havayolu', -500); }
      } else {
        ekle(5, 'Acente', -500); ekle(5, 'Havayolu', 500);
        if (iptal) { ekle(17, 'Yolcu', 500); ekle(17, 'Acente', -500); ekle(30, 'Havayolu', -500); ekle(30, 'Acente', 500); }
      }
      kasa.replaceChildren();
      for (const [ad, v] of Object.entries(b)) {
        const d = el('div', { class: 'ks-kasa' }, '', kasa);
        el('span', {}, ad, d);
        const c = el('i', {}, '', d); c.style.transform = `scaleY(${Math.min(1, Math.abs(v) / 500)})`; c.dataset.eksi = String(v < 0);
        el('b', {}, para(v), d);
      }
      this.metin.textContent = model === 'acente'
        ? `Acente modeli: acente parayı havayolu adına tahsil ediyor, BSP takasında (15. gün) havayoluna geçiyor.${iptal ? ' İptalde iade parası havayolundan geri gelmeli.' : ''}`
        : `Merchant of record: acente parayı kendi adına alıyor ve biletlerken havayoluna kendisi ödüyor.${iptal ? ' Uçuş iptal olunca yolcuya 7 gün içinde iade etmek zorunda; havayolunun iadesi 30. güne kadar gelmiyor, arada acentenin kasası ekside.' : ''}`;
    };
    this.secim('Model', [['acente', 'Acente modeli'], ['merchant', 'Merchant of record']], 'acente', v => { model = v as typeof model; ciz(); }, k);
    this.kaydirici('Gün', 0, 35, 1, gun, v => `${v}. gün`, v => { gun = v; ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement;
    a.append('Uçuş 10. gün iptal');
    c.addEventListener('change', () => { iptal = c.checked; ciz(); });
    ciz();
  }
}

customElements.define('c-para-akisi', ParaAkisi);
