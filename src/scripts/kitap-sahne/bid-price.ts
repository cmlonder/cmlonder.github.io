/**
 * F09 teklif fiyatı (bid price). Varyantlar:
 * - esik (varsayılan): talepler tek tek geliyor; ücret, son koltuğun fırsat
 *   maliyetinden (eşik) yüksekse satılıyor, uçak doldukça eşik yükseliyor.
 * - ag: O&D talebi, geçtiği bacakların eşiklerinin toplamını aşarsa kabul
 *   (net katkı). `bacaklar` niteliği: "LAX-DFW,DFW-BOS" ya da otel geceleri.
 * - grup: grup ücreti, yerinden edeceği bireysel satışların değerini aşıyor mu.
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu, para } from './ortak';

type Varyant = 'esik' | 'ag' | 'grup';

class BidPrice extends Sahne {
  private v: Varyant = 'esik';
  private C = 100; private F = 400; private birim = 'koltuk';
  private satilan = 0; private kabul = 0; private red = 0; private gelir = 0; private i = 0; private bekle = 0;
  private r = tohumlu(1);
  private g?: ReturnType<typeof grafik>;
  private kabin?: SVGSVGElement;
  private kart?: HTMLDivElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private bacak: { ad: string; doluluk: number }[] = [];
  private ucret = 500; private grupN = 20; private grupF = 220; private dolulukG = 60;

  private bp(s: number) { return Math.round(20 + this.F * (s / this.C) ** 2.5); }

  protected kur() {
    this.v = (this.getAttribute('varyant') as Varyant) || 'esik';
    this.birim = this.getAttribute('birim') ?? 'koltuk';
    this.r = tohumlu(sayiNit(this, 'tohum', 1));
    if (this.v === 'ag') return this.kurAg();
    if (this.v === 'grup') return this.kurGrup();
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.dugme('Baştan', () => { this.sifirla(); this.girdi(); }, k);
    this.kart = el('div', { class: 'ks-talep', 'aria-live': 'polite' }, '', k);
    this.g = grafik(this.kok, { h: 210, etiket: 'Satılan koltuğa göre eşik' });
    this.kabin = svg('svg', { viewBox: '0 0 620 46', role: 'img', 'aria-label': `${this.C} ${this.birim}` }, this.kok);
    this.oku = this.okumalar(['Satılan', 'Şu anki eşik', 'Kabul / red', 'Gelir']);
    this.metin = el('p', { class: 'ks-metin-kutu' }, `Her talep bir ücret getiriyor. Eşik, kalan son ${this.birim}un beklenen değeri: doldukça artıyor, ucuz talep geri çevriliyor.`, this.kok);
    this.sifirla();
  }

  private sifirla() {
    this.satilan = this.kabul = this.red = this.gelir = this.i = 0;
    this.r = tohumlu(sayiNit(this, 'tohum', 1));
    this.cizEsik();
  }

  protected girdi() {
    if (this.v !== 'esik') return;
    this.dongu(dt => {
      this.bekle -= dt;
      if (this.bekle > 0) return true;
      this.bekle = 0.32;
      if (this.i >= 140 || this.satilan >= this.C) return false;
      this.i++;
      const f = Math.round(60 + this.r() ** 1.6 * this.F * 1.1);
      const esik = this.bp(this.satilan);
      const ok = f >= esik;
      if (ok) { this.satilan++; this.kabul++; this.gelir += f; } else this.red++;
      this.kart!.replaceChildren();
      el('b', {}, `${f} $`, this.kart!);
      el('span', { class: ok ? 'ks-ok' : 'ks-red' }, ok ? ' satıldı' : ` reddedildi, eşik ${esik} $`, this.kart!);
      this.kart!.style.animation = 'none'; void this.kart!.offsetWidth; this.kart!.style.animation = '';
      this.cizEsik();
      return true;
    });
  }

  private cizEsik() {
    const g = this.g!;
    g.olcek(0, this.C, 0, this.F + 40, `satılan ${this.birim}`, 'eşik', undefined, n => `${Math.round(n)}$`);
    g.katman.replaceChildren();
    const noktalar = Array.from({ length: this.C + 1 }, (_, s) => [s, this.bp(s)] as [number, number]);
    g.yol(noktalar.slice(0, this.satilan + 1), 'k-alan-isaret', true);
    g.yol(noktalar, 'k-isaret');
    svg('circle', { cx: g.x(this.satilan), cy: g.y(this.bp(this.satilan)), r: 7, class: 'k-dolu-vurgu' }, g.katman);
    const k = this.kabin!; k.replaceChildren();
    const w = 600 / this.C;
    for (let s = 0; s < this.C; s++) svg('rect', { x: 10 + s * w, y: 8, width: Math.max(1, w - 1.5), height: 30, rx: 1.5, class: s < this.satilan ? 'k-dolu-isaret' : 'k-zemin' }, k);
    this.oku([`${this.satilan}`, `${this.bp(this.satilan)} $`, `${this.kabul} / ${this.red}`, para(this.gelir)]);
  }

  private kurAg() {
    const adlar = (this.getAttribute('bacaklar') ?? 'LAX-DFW,DFW-BOS').split(',');
    this.bacak = adlar.map((ad, i) => ({ ad, doluluk: [70, 85, 55][i % 3] }));
    this.ucret = sayiNit(this, 'ucret', 500);
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici(`${adlar[0].split('-')[0]}-${adlar[adlar.length - 1].split('-').pop()} ücreti`, 100, 1000, 10, this.ucret, v => `${v} $`, v => { this.ucret = v; this.cizAg(); }, k);
    this.bacak.forEach(b => this.kaydirici(`${b.ad} doluluğu`, 30, 100, 1, b.doluluk, v => `%${v}`, v => { b.doluluk = v; this.cizAg(); }, k));
    this.kabin = svg('svg', { viewBox: '0 0 620 160', role: 'img', 'aria-label': 'Ücret ve bacak eşikleri' }, this.kok);
    this.oku = this.okumalar(['Ücret', 'Eşiklerin toplamı', 'Net katkı', 'Karar']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.cizAg();
  }

  private cizAg() {
    const s = this.kabin!; s.replaceChildren();
    const bp = this.bacak.map(b => Math.round(20 + 420 * (b.doluluk / 100) ** 3));
    const top = bp.reduce((a, b) => a + b, 0), net = this.ucret - top;
    const olc = 580 / Math.max(1000, this.ucret, top);
    svg('text', { x: 10, y: 22, class: 'k-kucuk' }, s).textContent = 'Ücret';
    const u = svg('rect', { x: 10, y: 30, width: this.ucret * olc, height: 32, rx: 4, class: 'k-dolu-isaret k-gecis' }, s);
    u.style.opacity = '.85';
    svg('text', { x: 10, y: 98, class: 'k-kucuk' }, s).textContent = 'Geçtiği bacakların eşikleri';
    let x = 10;
    bp.forEach((b, i) => {
      svg('rect', { x, y: 106, width: Math.max(2, b * olc - 2), height: 32, rx: 4, class: 'k-dolu-vurgu' }, s).style.opacity = String(1 - i * 0.25);
      if (b * olc > 44) svg('text', { x: x + 6, y: 127, class: 'k-dolu-zemin' }, s).textContent = `${b}$`;
      svg('text', { x: x + 2, y: 150, class: 'k-kucuk' }, s).textContent = this.bacak[i].ad;
      x += b * olc;
    });
    svg('line', { x1: 10 + top * olc, x2: 10 + top * olc, y1: 24, y2: 142, class: 'k-hat' }, s).style.strokeDasharray = '4 4';
    this.oku([para(this.ucret), para(top), para(net), net >= 0 ? 'Sat' : 'Kapat']);
    this.metin.textContent = net >= 0
      ? `Ücret, geçtiği ${this.bacak.length} bacağın eşiklerinin toplamını ${para(net)} aşıyor: bu talep ağa net katkı bırakıyor, satılır.`
      : `Bacaklar dolu, eşiklerin toplamı ücreti ${para(-net)} aşıyor. Bu talebi almak, bacaklarda daha değerli yolcuların yerini almak demek.`;
  }

  private kurGrup() {
    this.F = 380;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici('Grup büyüklüğü', 5, 40, 1, this.grupN, v => `${v} kişi`, v => { this.grupN = v; this.cizGrup(); }, k);
    this.kaydirici('Kişi başı grup ücreti', 80, 400, 10, this.grupF, v => `${v} $`, v => { this.grupF = v; this.cizGrup(); }, k);
    this.kaydirici('Şu anki doluluk', 0, 90, 1, this.dolulukG, v => `%${v}`, v => { this.dolulukG = v; this.cizGrup(); }, k);
    this.g = grafik(this.kok, { h: 210, etiket: 'Grubun yerinden edeceği koltukların eşikleri' });
    this.oku = this.okumalar(['Grup geliri', 'Yerinden edilen değer', 'Fark', 'Karar']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.cizGrup();
  }

  private cizGrup() {
    const g = this.g!, bas = Math.round(this.dolulukG), son = Math.min(this.C, bas + this.grupN);
    g.olcek(0, this.C, 0, this.F + 40, 'satılan koltuk', 'eşik', undefined, n => `${Math.round(n)}$`);
    g.katman.replaceChildren();
    const nok = Array.from({ length: this.C + 1 }, (_, s) => [s, this.bp(s)] as [number, number]);
    g.yol(nok.slice(bas, son + 1), 'k-alan-vurgu', true);
    g.yol(nok, 'k-isaret');
    g.yol([[bas, this.grupF], [son, this.grupF]], 'k-hat');
    svg('text', { x: g.x(son) + 6, y: g.y(this.grupF) + 4 }, g.katman).textContent = 'grup ücreti';
    let yer = 0; for (let s = bas; s < son; s++) yer += this.bp(s);
    const gelir = this.grupF * (son - bas), fark = gelir - yer;
    this.oku([para(gelir), para(yer), para(fark), fark >= 0 ? 'Kabul' : 'Pazarlık']);
    this.metin.textContent = `Grup, ${bas}. koltuktan ${son}. koltuğa kadar yer kaplıyor. Taralı alan, o koltuklara gelecek bireysel yolcuların beklenen değeri. Grup ücreti ${fark >= 0 ? 'bu alanın üstünde, grup kârlı' : 'bunun altında; uçak boşken kabul edilebilir, doluyken zarar'}.`;
  }
}

customElements.define('c-bid-price', BidPrice);
