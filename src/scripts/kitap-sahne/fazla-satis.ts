/**
 * F04 overbooking: satış limiti (AU) ile beklenen boş koltuk ve indirilen
 * yolcu maliyeti. Gelen yolcu sayısı Binom(AU, q); maliyetler kesin hesap,
 * alttaki 30 uçuşluk şerit tohumlu örnek. Varyant `artan`: her ek indirilen
 * yolcu bir öncekinden pahalı (gönüllü bulmak zorlaşıyor).
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu, para } from './ortak';

function binom(n: number, q: number) {
  const p = new Array(n + 1).fill(0);
  p[0] = (1 - q) ** n;
  for (let k = 1; k <= n; k++) p[k] = p[k - 1] * ((n - k + 1) / k) * (q / (1 - q));
  return p;
}

class FazlaSatis extends Sahne {
  private C = 100; private q = 0.9; private AU = 108; private f = 200; private d = 600; private artan = false;
  private g!: ReturnType<typeof grafik>;
  private serit!: SVGSVGElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private tohum = 1;
  private t = 0;

  protected kur() {
    this.C = sayiNit(this, 'kapasite', [100, 150, 180][sayiNit(this, 'tohum', 0) % 3]);
    this.AU = Math.round(this.C * 1.08);
    this.artan = this.getAttribute('varyant') === 'artan';
    this.tohum = sayiNit(this, 'tohum', 1);
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici('Satış limiti (AU)', this.C, Math.round(this.C * 1.25), 1, this.AU, v => `${v} bilet`, v => { this.AU = v; this.ciz(); }, k);
    this.kaydirici('Gelme oranı', 80, 98, 1, this.q * 100, v => `%${v}`, v => { this.q = v / 100; this.ciz(); }, k);
    this.kaydirici('İndirme maliyeti / boş koltuk', 1, 6, 0.5, this.d / this.f, v => `${v} kat`, v => { this.d = this.f * v; this.ciz(); }, k);
    this.g = grafik(this.kok, { h: 230, etiket: 'Satış limitine göre beklenen maliyet' });
    this.serit = svg('svg', { viewBox: '0 0 620 70', role: 'img', 'aria-label': '30 uçuşta gelen yolcu ve kapasite' }, this.kok);
    this.oku = this.okumalar(['Beklenen boş koltuk', 'Beklenen indirilen', 'Beklenen maliyet', 'En iyi limit']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  protected girdi() { this.t = 0; this.dongu(dt => { this.t += dt; this.seritCiz(); return this.t < 3; }); }

  private maliyet(AU: number) {
    const p = binom(AU, this.q);
    let bos = 0, db = 0, m = 0;
    p.forEach((pk, s) => {
      if (s < this.C) { bos += pk * (this.C - s); m += pk * (this.C - s) * this.f; }
      else if (s > this.C) {
        const n = s - this.C; db += pk * n;
        m += pk * (this.artan ? this.d * n * (1 + 0.25 * (n - 1)) : this.d * n);
      }
    });
    return { bos, db, m };
  }

  private ciz() {
    const xs: number[] = [];
    for (let a = this.C; a <= Math.round(this.C * 1.25); a++) xs.push(a);
    const veri = xs.map(a => ({ a, ...this.maliyet(a) }));
    const enIyi = veri.reduce((b, v) => (v.m < b.m ? v : b));
    const ymax = Math.max(...veri.map(v => v.m)) * 1.05;
    const g = this.g;
    g.olcek(this.C, Math.round(this.C * 1.25), 0, ymax, 'satış limiti', 'beklenen maliyet', undefined, n => `${Math.round(n / 1000)}k`);
    g.katman.replaceChildren();
    g.yol(veri.map(v => [v.a, v.bos * this.f]), 'k-isaret');
    g.yol(veri.map(v => [v.a, v.m - v.bos * this.f]), 'k-soluk');
    g.yol(veri.map(v => [v.a, v.m]), 'k-hat');
    g.dikey(enIyi.a, 'k-soluk', `en iyi ${enIyi.a}`);
    const su = veri.find(v => v.a === this.AU)!;
    svg('circle', { cx: g.x(this.AU), cy: g.y(su.m), r: 7, class: 'k-dolu-vurgu' }, g.katman);
    svg('text', { x: g.x(this.C) + 8, y: g.y(veri[0].bos * this.f) - 8 }, g.katman).textContent = 'boş koltuk';
    const son = veri[veri.length - 1];
    svg('text', { x: g.x(son.a) - 4, y: g.y(son.m - son.bos * this.f) - 8, 'text-anchor': 'end', class: 'k-kucuk' }, g.katman).textContent = 'indirilen yolcu';
    this.oku([su.bos.toFixed(1), su.db.toFixed(1), para(su.m), `${enIyi.a}`]);
    this.metin.textContent = this.AU < enIyi.a
      ? `Limit düşük: uçak her sefer birkaç boş koltukla kalkıyor. ${enIyi.a} bilete kadar satmak toplam maliyeti ${para(su.m - enIyi.m)} azaltır.`
      : this.AU > enIyi.a
        ? `Limit yüksek: kapıda kalan yolcunun maliyeti boş koltuk tasarrufunu yemeye başladı. En iyi nokta ${enIyi.a}.`
        : `En iyi noktadasın: bir bilet fazlası indirme riskini, bir eksiği boş koltuk riskini büyütüyor.`;
    this.seritCiz();
  }

  private seritCiz() {
    const s = this.serit; s.replaceChildren();
    const r = tohumlu(this.tohum * 97 + this.AU);
    const n = Math.min(30, Math.floor(this.t * 12) || (this.t >= 3 ? 30 : 0));
    const goster = this.gorunur ? n : 30;
    const y = (v: number) => 62 - (v / (this.C * 1.25)) * 56;
    svg('line', { x1: 0, x2: 620, y1: y(this.C), y2: y(this.C), class: 'k-hat' }, s).style.strokeWidth = '1.5';
    svg('text', { x: 616, y: y(this.C) - 4, 'text-anchor': 'end', class: 'k-kucuk' }, s).textContent = `kapasite ${this.C}`;
    for (let i = 0; i < 30; i++) {
      let gelen = 0;
      for (let k = 0; k < this.AU; k++) if (r() < this.q) gelen++;
      if (i >= goster) continue;
      const x = 6 + i * 17.5;
      svg('rect', { x, y: y(Math.min(gelen, this.C)), width: 11, height: 62 - y(Math.min(gelen, this.C)), class: 'k-dolu-isaret' }, s);
      if (gelen > this.C) svg('rect', { x, y: y(gelen), width: 11, height: y(this.C) - y(gelen), class: 'k-dolu-vurgu' }, s);
    }
  }
}

customElements.define('c-fazla-satis', FazlaSatis);
