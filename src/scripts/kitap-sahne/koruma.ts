/**
 * F08 koruma seviyesi. Varyantlar:
 * - littlewood (varsayılan): iki sınıf; yüksek ücretin marjinal değeri
 *   RY·P(DY > x) düşük ücreti kestiği yerde koruma seviyesi.
 * - gazete: gazete satıcısı; kritik kesir (p−c)/p ve en iyi sipariş.
 * - seyrelme: koruma az olunca seyrelme (Y yolcusu ucuza gitti / reddedildi),
 *   fazla olunca bozulma (boş uçan korunmuş koltuk).
 * - emsr: dört sınıf, EMSRb ile iç içe koruma seviyeleri; belirsizlik artınca kayar.
 */
import { Sahne, el, svg, grafik, sayiNit, normCdf, normInv, para } from './ortak';

type Varyant = 'littlewood' | 'gazete' | 'seyrelme' | 'emsr';

class Koruma extends Sahne {
  private v: Varyant = 'littlewood';
  private RY = 1000; private RB = 400; private mu = 30; private cv = 0.33; private x = 20; private C = 100;
  private g!: ReturnType<typeof grafik>;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private serit?: SVGSVGElement;

  protected kur() {
    this.v = (this.getAttribute('varyant') as Varyant) || 'littlewood';
    this.RB = sayiNit(this, 'dusuk', 400); this.RY = sayiNit(this, 'yuksek', 1000);
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    if (this.v === 'gazete') {
      this.RY = 4; this.RB = 1; this.mu = 100; this.cv = 0.2; this.x = 100;
      this.kaydirici('Sipariş adedi', 50, 160, 1, this.x, v => `${v}`, v => { this.x = v; this.ciz(); }, k);
      this.kaydirici('Satış fiyatı (alış 1 $)', 1.5, 8, 0.5, this.RY, v => `${v} $`, v => { this.RY = v; this.ciz(); }, k);
    } else if (this.v === 'emsr') {
      this.kaydirici('Talep belirsizliği (CV)', 0.1, 0.8, 0.05, this.cv, v => v.toFixed(2), v => { this.cv = v; this.ciz(); }, k);
    } else {
      this.kaydirici('Y için korunan koltuk', 0, 70, 1, this.x, v => `${v}`, v => { this.x = v; this.ciz(); }, k);
      this.kaydirici('B ücreti / Y ücreti', 0.1, 0.9, 0.05, this.RB / this.RY, v => `%${Math.round(v * 100)}`, v => { this.RB = Math.round(this.RY * v); this.ciz(); }, k);
      this.kaydirici('Y talebinin belirsizliği', 0.1, 0.8, 0.05, this.cv, v => `±%${Math.round(v * 100)}`, v => { this.cv = v; this.ciz(); }, k);
    }
    if (this.v === 'emsr') this.serit = svg('svg', { viewBox: '0 0 620 120', role: 'img', 'aria-label': 'Dört sınıfın iç içe koruma seviyeleri' }, this.kok);
    else this.g = grafik(this.kok, { h: 240, etiket: 'Koruma seviyesi grafiği' });
    this.oku = this.okumalar(this.v === 'gazete' ? ['Kritik kesir', 'En iyi sipariş', 'Beklenen kâr', 'Seçtiğinin kârı']
      : this.v === 'emsr' ? ['Y koruması', 'Y+B koruması', 'Y+B+M koruması', 'Q için açık']
      : this.v === 'seyrelme' ? ['Seyrelme kaybı', 'Bozulma kaybı', 'Toplam kayıp', 'En iyi koruma']
      : ['En iyi koruma', 'Seçtiğin', 'B\'ye açık koltuk', 'Beklenen gelir farkı']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  private sd() { return Math.max(1, this.mu * this.cv); }
  private pAsar(x: number) { return 1 - normCdf((x + 0.5 - this.mu) / this.sd()); }
  /** Y talebinden beklenen satış min(D, x). */
  private eMin(x: number) { let t = 0; for (let k = 0; k < x; k++) t += this.pAsar(k); return t; }

  private ciz() {
    if (this.v === 'emsr') return this.emsr();
    if (this.v === 'gazete') return this.gazete();
    const g = this.g, sd = this.sd();
    const enIyi = Math.max(0, Math.round(this.mu + sd * normInv(1 - this.RB / this.RY)));
    const xs = Array.from({ length: 71 }, (_, i) => i);
    if (this.v === 'seyrelme') {
      // Basit iki kayıp: korunmuş ama boş kalan (bozulma, B fiyatı kaybı) ve
      // korunmadığı için B'ye giden Y yolcusu (seyrelme, Y−B farkı).
      const kayip = (x: number) => {
        const bozulma = (x - this.eMin(x)) * this.RB;
        const seyrelme = (this.mu - this.eMin(x)) * (this.RY - this.RB);
        return { bozulma, seyrelme };
      };
      const veri = xs.map(x => ({ x, ...kayip(x) }));
      const ymax = Math.max(...veri.map(d => d.bozulma + d.seyrelme)) * 1.05;
      g.olcek(0, 70, 0, ymax, 'korunan koltuk', 'kayıp', undefined, n => `${Math.round(n / 1000)}k`);
      g.katman.replaceChildren();
      g.yol(veri.map(d => [d.x, d.seyrelme]), 'k-isaret');
      g.yol(veri.map(d => [d.x, d.bozulma]), 'k-soluk');
      g.yol(veri.map(d => [d.x, d.seyrelme + d.bozulma]), 'k-hat');
      const en = veri.reduce((b, d) => (d.seyrelme + d.bozulma < b.seyrelme + b.bozulma ? d : b));
      g.dikey(en.x, 'k-soluk', `en iyi ${en.x}`);
      const su = veri[this.x];
      svg('circle', { cx: g.x(this.x), cy: g.y(su.seyrelme + su.bozulma), r: 7, class: 'k-dolu-vurgu' }, g.katman);
      svg('text', { x: g.x(4), y: g.y(veri[4].seyrelme) - 8 }, g.katman).textContent = 'seyrelme';
      svg('text', { x: g.x(66), y: g.y(veri[66].bozulma) - 8, 'text-anchor': 'end' }, g.katman).textContent = 'bozulma';
      this.oku([para(su.seyrelme), para(su.bozulma), para(su.seyrelme + su.bozulma), `${en.x}`]);
      this.metin.textContent = this.x < en.x ? 'Az koruyorsun: son dakika Y yolcusu gelince koltuk çoktan ucuza satılmış oluyor. Seyrelme kaybı büyük.'
        : this.x > en.x ? 'Çok koruyorsun: Y yolcusu beklendiği kadar gelmiyor, korunan koltuklar boş uçuyor. Bozulma kaybı büyük.'
        : 'İki kaybın toplamının en küçük olduğu yerdesin.';
      return;
    }
    g.olcek(0, 70, 0, this.RY * 1.05, 'korunan koltuk (x)', '', undefined, n => `${Math.round(n)}$`);
    g.katman.replaceChildren();
    const egri = xs.map(x => [x, this.RY * this.pAsar(x)] as [number, number]);
    g.yol(egri.filter(([x]) => x <= enIyi), 'k-alan-isaret', true);
    g.yol(egri, 'k-isaret');
    g.yol([[0, this.RB], [70, this.RB]], 'k-hat');
    svg('text', { x: g.x(70), y: g.y(this.RB) - 6, 'text-anchor': 'end' }, g.katman).textContent = `B ücreti ${this.RB} $`;
    svg('text', { x: g.x(enIyi) + 10, y: g.y(this.RY * 0.92) }, g.katman).textContent = 'Y ücreti × P(Y talebi > x)';
    g.dikey(enIyi, 'k-soluk', `en iyi ${enIyi}`);
    svg('circle', { cx: g.x(this.x), cy: g.y(this.RY * this.pAsar(this.x)), r: 7, class: 'k-dolu-vurgu' }, g.katman);
    const gelir = (x: number) => this.RY * this.eMin(x) + this.RB * Math.min(this.C - x, 200);
    this.oku([`${enIyi}`, `${this.x}`, `${this.C - this.x}`, para(gelir(this.x) - gelir(enIyi))]);
    this.metin.textContent = `Kural: x'inci koltuğu Y için tutmanın beklenen değeri (eğri) B'ye satmanın kesin değerinden (düz çizgi) büyük olduğu sürece koru. Eğri çizginin altına indiği yer, ${enIyi}. koltuk, koruma seviyesi. Oran değişmedikçe ücretlerin kendisi bu noktayı oynatmaz.`;
  }

  private gazete() {
    const g = this.g, p = this.RY, c = 1, sd = this.sd();
    const kk = (p - c) / p;
    const enIyi = Math.round(this.mu + sd * normInv(kk));
    const kar = (q: number) => { let s = 0; for (let k = 0; k < q; k++) s += 1 - normCdf((k + 0.5 - this.mu) / sd); return p * s - c * q; };
    const xs = Array.from({ length: 111 }, (_, i) => 50 + i);
    const veri = xs.map(q => [q, kar(q)] as [number, number]);
    const ymax = Math.max(...veri.map(d => d[1])) * 1.1;
    g.olcek(50, 160, Math.min(0, ...veri.map(d => d[1])), ymax, 'sipariş', 'beklenen kâr');
    g.katman.replaceChildren();
    g.yol(veri, 'k-isaret');
    g.dikey(enIyi, 'k-soluk', `en iyi ${enIyi}`);
    svg('circle', { cx: g.x(this.x), cy: g.y(kar(this.x)), r: 7, class: 'k-dolu-vurgu' }, g.katman);
    this.oku([kk.toFixed(2), `${enIyi}`, `${kar(enIyi).toFixed(0)} $`, `${kar(this.x).toFixed(0)} $`]);
    this.metin.textContent = `Bir gazete fazla alınırsa ${c} $ çöpe gider, eksik alınırsa ${(p - c).toFixed(1)} $ kâr kaçar. Talebin %${Math.round(kk * 100)}'ini karşılayacak kadar sipariş en iyisi: ortalama 100 iken ${enIyi}. Havayolunun koltuk koruması aynı mantık.`;
  }

  private emsr() {
    const s = this.serit!; s.replaceChildren();
    const sinif = [{ ad: 'Y', f: 800, mu: 15 }, { ad: 'B', f: 560, mu: 20 }, { ad: 'M', f: 400, mu: 25 }, { ad: 'Q', f: 250, mu: 40 }];
    const koruma: number[] = [];
    for (let j = 1; j < sinif.length; j++) {
      const ust = sinif.slice(0, j);
      const muT = ust.reduce((a, c) => a + c.mu, 0);
      const sdT = Math.sqrt(ust.reduce((a, c) => a + (c.mu * this.cv) ** 2, 0));
      const fOrt = ust.reduce((a, c) => a + c.f * c.mu, 0) / muT;
      koruma.push(Math.max(0, Math.round(muT + sdT * normInv(1 - sinif[j].f / fOrt))));
    }
    const C = 100, w = 600 / C;
    const sinirlar = [0, ...koruma, C];
    sinif.forEach((c, i) => {
      const a = Math.min(C, sinirlar[i]), b = Math.min(C, i === 3 ? C : sinirlar[i + 1]);
      if (b <= a) return;
      const r = svg('rect', { x: 10 + a * w, y: 30, width: (b - a) * w - 2, height: 44, rx: 4, class: i === 0 ? 'k-dolu-vurgu' : 'k-dolu-isaret' }, s);
      r.style.opacity = String(1 - i * 0.2);
      r.classList.add('k-gecis');
      svg('text', { x: 10 + (a + (b - a) / 2) * w, y: 58, 'text-anchor': 'middle', class: 'k-dolu-zemin' }, s).textContent = c.ad;
    });
    koruma.forEach((k, i) => {
      svg('text', { x: 10 + Math.min(C, k) * w, y: 94, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = `${k}`;
      svg('text', { x: 10 + Math.min(C, k) * w, y: 22, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = ['Y', 'Y+B', 'Y+B+M'][i];
    });
    svg('text', { x: 10, y: 114, class: 'k-kucuk' }, s).textContent = sinif.map(c => `${c.ad} ${c.f}$ ort. ${c.mu}`).join(' · ');
    this.oku(koruma.map(String).concat(`${Math.max(0, C - koruma[2])}`));
    this.metin.textContent = `100 koltukluk kabinde her çizgi, üstündeki sınıflar için saklanan toplam koltuk. Belirsizlik artınca çizgiler kayıyor: alttaki sınıfın ücreti üsttekilerin ortalamasına yakınsa koruma azalıyor, uzaksa artıyor. Q'ya kalan: ${Math.max(0, C - koruma[2])}.`;
  }
}

customElements.define('c-koruma', Koruma);
