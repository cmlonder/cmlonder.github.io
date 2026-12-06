/**
 * F10 basamaklı ve sürekli fiyat. 60 yolcunun ödeme isteği (WTP) azalan
 * sırayla dizili; basamaklı sistem yalnızca dosyalanmış ücretlerden birini,
 * sürekli sistem aradaki herhangi bir fiyatı teklif edebiliyor. Aradaki
 * gelir farkı "basamak boşluğunda kaçan gelir".
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu, para } from './ortak';

class SurekliFiyat extends Sahne {
  private wtp: number[] = [];
  private talep = 1; private koltuk = 30;
  private basamak = [109, 149, 199, 279, 379, 499];
  private g!: ReturnType<typeof grafik>;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private t = 1;

  protected kur() {
    const b = this.getAttribute('basamaklar');
    if (b) this.basamak = b.split(',').map(Number);
    const r = tohumlu(sayiNit(this, 'tohum', 3));
    this.wtp = Array.from({ length: 60 }, () => 80 + 520 * r() ** 1.8).sort((a, c) => c - a);
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici('Talep gücü', 0.6, 1.5, 0.05, this.talep, v => `×${v.toFixed(2)}`, v => { this.talep = v; this.ciz(); }, k);
    this.kaydirici('Kalan koltuk', 5, 60, 1, this.koltuk, v => `${v}`, v => { this.koltuk = v; this.ciz(); }, k);
    this.g = grafik(this.kok, { h: 250, etiket: 'Ödeme isteğine göre sıralı yolcular ve iki fiyat' });
    this.oku = this.okumalar(['Basamaklı fiyat', 'Sürekli fiyat', 'Basamaklı gelir', 'Sürekli gelir']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  protected girdi() { this.t = 0; this.dongu(dt => { this.t = Math.min(1, this.t + dt * 1.2); this.ciz(); return this.t < 1; }); }

  private ciz() {
    const w = this.wtp.map(v => v * this.talep);
    const S = this.koltuk;
    const gelir = (p: number) => p * Math.min(S, w.filter(x => x >= p).length);
    let surekli = 0, sp = 0;
    for (let i = 0; i < Math.min(S, w.length); i++) if (w[i] * (i + 1) > surekli) { surekli = w[i] * (i + 1); sp = w[i]; }
    let basamakli = 0, bp = this.basamak[0];
    for (const p of this.basamak) if (gelir(p) > basamakli) { basamakli = gelir(p); bp = p; }
    const g = this.g;
    const ymax = Math.max(700, w[0] * 1.05);
    g.olcek(0, 60, 0, ymax, 'yolcular, ödeme isteği sırasıyla', 'fiyat', undefined, n => `${Math.round(n)}$`);
    g.katman.replaceChildren();
    for (const p of this.basamak) {
      const l = svg('line', { x1: g.x(0), x2: g.x(60), y1: g.y(p), y2: g.y(p), class: 'k-soluk' }, g.katman);
      l.style.opacity = '.35';
    }
    const ns = Math.min(S, w.filter(x => x >= sp).length), nb = Math.min(S, w.filter(x => x >= bp).length);
    svg('rect', { x: g.x(0), y: g.y(sp), width: g.x(ns) - g.x(0), height: g.y(0) - g.y(sp), class: 'k-alan-vurgu' }, g.katman);
    svg('rect', { x: g.x(0), y: g.y(bp), width: g.x(nb) - g.x(0), height: g.y(0) - g.y(bp), class: 'k-alan-isaret' }, g.katman);
    w.forEach((v, i) => {
      const c = svg('circle', { cx: g.x(i + 0.5), cy: g.y(v * this.t), r: 4, class: i < S ? 'k-dolu-metin' : 'k-dolu-soluk' }, g.katman);
      if (i >= S) c.style.opacity = '.5';
    });
    g.yol([[0, bp], [60, bp]], 'k-isaret');
    g.yol([[0, sp], [60, sp]], 'k-vurgu');
    const bUst = bp >= sp;
    svg('text', { x: g.x(60), y: g.y(bp) + (bUst ? -6 : 16), 'text-anchor': 'end' }, g.katman).textContent = `dosyalı basamak ${Math.round(bp)} $`;
    svg('text', { x: g.x(60), y: g.y(sp) + (bUst ? 16 : -6), 'text-anchor': 'end', class: 'k-vurgu-yazi' }, g.katman).textContent = `sürekli ${Math.round(sp)} $`;
    g.dikey(S, 'k-soluk', `${S} koltuk`);
    this.oku([para(bp), para(sp), para(basamakli), para(surekli)]);
    this.metin.textContent = surekli - basamakli > 1
      ? `Basamaklı sistemde iki dosyalı ücret arasındaki fiyatı teklif edemiyorsun. Sürekli fiyat ${para(sp)} ile ${para(surekli - basamakli)} daha fazla gelir topluyor; fark iki basamağın arasına düşen yolculardan geliyor.`
      : 'Bu talep ve koltuk sayısında en iyi fiyat zaten bir basamağın üstüne denk geliyor; iki yöntem aynı geliri topluyor. Talebi ya da koltuğu kaydır.';
  }
}

customElements.define('c-surekli-fiyat', SurekliFiyat);
