/**
 * F17 fiyat esnekliği ve ödeme isteği. Doğrusal talep, referans noktada
 * verilen esneklikle kurulur. Fiyat kaydırılınca talep ve gelir dikdörtgeni
 * değişir; iş ve tatil yolcusu farklı eğimde.
 */
import { Sahne, el, svg, grafik, sayiNit, para } from './ortak';

const SEG = { is: { ad: 'İş yolcusu', e: 0.5 }, tatil: { ad: 'Tatil yolcusu', e: 1.8 } } as const;
type Seg = keyof typeof SEG;

class Esneklik extends Sahne {
  private seg: Seg = 'tatil';
  private P0 = 200; private Q0 = 100; private P = 200;
  private g!: ReturnType<typeof grafik>;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;

  protected kur() {
    this.P0 = sayiNit(this, 'fiyat', 200); this.P = this.P0;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.secim<Seg>('Yolcu', [['tatil', SEG.tatil.ad], ['is', SEG.is.ad]], 'tatil', v => { this.seg = v; this.ciz(); }, k);
    this.kaydirici('Fiyat', this.P0 * 0.4, this.P0 * 2, 5, this.P, v => `${Math.round(v)} $`, v => { this.P = v; this.ciz(); }, k);
    this.g = grafik(this.kok, { h: 250, etiket: 'Talep eğrisi ve gelir dikdörtgeni' });
    this.oku = this.okumalar(['Satılan bilet', 'Gelir', 'Esneklik', 'En iyi fiyat']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  private ciz() {
    const e = SEG[this.seg].e, b = e * this.Q0 / this.P0, a = this.Q0 + b * this.P0;
    const Q = (p: number) => Math.max(0, a - b * p);
    const pMax = a / b, enIyi = a / (2 * b);
    const g = this.g;
    g.olcek(0, Math.max(a, 160), 0, this.P0 * 2.2, 'bilet', 'fiyat', undefined, n => `${Math.round(n)}$`);
    g.katman.replaceChildren();
    const q = Q(this.P);
    svg('rect', { x: g.x(0), y: g.y(this.P), width: g.x(q) - g.x(0), height: g.y(0) - g.y(this.P), class: 'k-alan-isaret k-gecis' }, g.katman);
    const tepe = Math.min(pMax, this.P0 * 2.2);
    g.yol([[Q(tepe), tepe], [a, 0]], 'k-hat');
    svg('circle', { cx: g.x(q), cy: g.y(this.P), r: 7, class: 'k-dolu-vurgu' }, g.katman);
    svg('text', { x: g.x(q / 2), y: g.y(this.P / 2), 'text-anchor': 'middle' }, g.katman).textContent = `gelir ${para(this.P * q)}`;
    const el2 = q > 0 ? b * this.P / q : Infinity;
    this.oku([`${Math.round(q)}`, para(this.P * q), Number.isFinite(el2) ? el2.toFixed(2) : '∞', para(enIyi)]);
    this.metin.textContent = el2 > 1
      ? `Burada talep esnek (${el2.toFixed(2)} > 1): fiyatı %10 artırmak bileti %${Math.round(el2 * 10)} düşürüyor, gelir azalıyor. İndirim geliri artırır.`
      : `Burada talep esnek değil (${el2.toFixed(2)} < 1): fiyat artışı yolcuyu pek kaçırmıyor, gelir artıyor. ${SEG[this.seg].ad} için en iyi fiyat ${para(enIyi)} civarı.`;
  }
}

customElements.define('c-esneklik', Esneklik);
