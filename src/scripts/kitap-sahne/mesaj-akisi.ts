/**
 * F14 dağıtım mesajları. Varyantlar:
 * - akis (varsayılan): GDS ve NDC akışı adım adım; fiyatın hangi şeritte
 *   hesaplandığı vurgulu.
 * - bicim: aynı istek TTY, EDIFACT, NDC XML ve JSON olarak; bayt sayısı.
 * - kanal: rezervasyonun geçtiği duraklar ve işlem başı maliyet (örnek değerler).
 */
import { Sahne, el, svg } from './ortak';
import { ikon } from './belgeler';

type Adim = { a: number; b: number; ne: string; fiyat?: number };
const SERIT = ['Ajans', 'GDS / aracı', 'ATPCO', 'Havayolu'];
const AKIS: Record<'gds' | 'ndc', Adim[]> = {
  gds: [
    { a: 3, b: 2, ne: 'Havayolu ücretleri ve kuralları ATPCO\'ya dosyalar (günler önce)' },
    { a: 2, b: 1, ne: 'ATPCO ücretleri GDS\'lere dağıtır' },
    { a: 0, b: 1, ne: 'Ajans IST-LHR arar' },
    { a: 1, b: 3, ne: 'GDS havayolu envanterine yalnızca "hangi sınıf açık" diye sorar' },
    { a: 3, b: 1, ne: 'Cevap: Y9 B4 M0' },
    { a: 1, b: 1, ne: 'Fiyatı GDS hesaplar: dosyalı ücret + açık sınıf', fiyat: 1 },
    { a: 1, b: 0, ne: 'Ajans fiyatlı seçenekleri görür' },
  ],
  ndc: [
    { a: 0, b: 1, ne: 'Ajans AirShopping isteği gönderir' },
    { a: 1, b: 3, ne: 'Aracı isteği olduğu gibi havayoluna iletir' },
    { a: 3, b: 3, ne: 'Fiyatı havayolunun teklif motoru üretir: ücret, paket, yolcuya göre', fiyat: 3 },
    { a: 3, b: 0, ne: 'Offer döner: fiyat, bagaj, koltuk, geçerlilik süresi' },
    { a: 0, b: 3, ne: 'Ajans OrderCreate gönderir' },
    { a: 3, b: 0, ne: 'Order döner; kayıt havayolunda' },
  ],
};

const BICIM: [string, string][] = [
  ['TTY (AIRIMP)', 'QK HDQRMXX\n.MOWRM1A 121200\nXX101Y12MAR ISTLHR NN1\n1YOLCU/ORNEK MR'],
  ['EDIFACT', "UNH+1+PAOREQ:96:2:IA'\nORG+1A:MUC+12345675:IST'\nODI'\nTVL+120326:0810+IST+LHR+XX+101:Y'\nRPI+1+NN'\nUNT+6+1'"],
  ['NDC XML', '<IATA_AirShoppingRQ>\n <Request>\n  <FlightRequest>\n   <OriginDestRequest>\n    <OriginCode>IST</OriginCode>\n    <DestCode>LHR</DestCode>\n    <TravelDate>2026-03-12</TravelDate>\n   </OriginDestRequest>\n  </FlightRequest>\n  <PaxList><Pax><PTC>ADT</PTC></Pax></PaxList>\n </Request>\n</IATA_AirShoppingRQ>'],
  ['JSON', '{"origin":"IST","destination":"LHR",\n "date":"2026-03-12",\n "passengers":[{"type":"ADT"}]}'],
];

const KANAL = [
  { ad: 'GDS', duraklar: ['Ajans', 'GDS', 'ATPCO', 'Havayolu'], maliyet: 12 },
  { ad: 'NDC aggregator', duraklar: ['Ajans', 'Aggregator', 'Havayolu'], maliyet: 6 },
  { ad: 'Direct connect', duraklar: ['Ajans', 'Havayolu'], maliyet: 2 },
  { ad: 'Havayolu sitesi', duraklar: ['Yolcu', 'Havayolu'], maliyet: 1 },
];

class MesajAkisi extends Sahne {
  private mod: 'gds' | 'ndc' = 'gds';
  private adim = 0; private t = 0;
  private s!: SVGSVGElement;
  private zarf!: SVGGElement;
  private metin!: HTMLParagraphElement;
  private liste!: HTMLOListElement;

  protected kur() {
    const v = this.getAttribute('varyant');
    if (v === 'bicim') return this.bicim();
    if (v === 'kanal') return this.kanal();
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.secim('Akış', [['gds', 'GDS ve ATPCO'], ['ndc', 'NDC']], 'gds', m => { this.mod = m as 'gds' | 'ndc'; this.bastan(); }, k);
    this.dugme('Tekrar oynat', () => this.bastan(), k);
    this.s = svg('svg', { viewBox: '0 0 620 230', role: 'img', 'aria-label': 'Dört şeritli mesaj akışı' }, this.kok);
    SERIT.forEach((ad, i) => {
      const x = 80 + i * 153;
      svg('line', { x1: x, x2: x, y1: 40, y2: 222, class: 'k-cizgi' }, this.s);
      svg('rect', { x: x - 62, y: 6, width: 124, height: 26, rx: 6, class: 'k-zemin', 'data-serit': i }, this.s);
      svg('text', { x, y: 24, 'text-anchor': 'middle' }, this.s).textContent = ad;
    });
    this.zarf = svg('g', {}, this.s);
    svg('rect', { x: -11, y: -8, width: 22, height: 16, rx: 2, class: 'k-dolu-vurgu' }, this.zarf);
    svg('path', { d: 'M-11 -8 L0 1 L11 -8', class: 'k-hat' }, this.zarf).style.stroke = 'var(--c-bg)';
    this.liste = el('ol', { class: 'ks-adimlar' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.bastan();
  }

  private bastan() {
    this.adim = 0; this.t = 0;
    this.s.querySelectorAll('.ks-ok-cizgi').forEach(e => e.remove());
    this.liste.replaceChildren(...AKIS[this.mod].map(a => el('li', {}, a.ne)));
    this.s.querySelectorAll('[data-serit]').forEach(r => r.setAttribute('class', 'k-zemin'));
    this.metin.textContent = this.mod === 'gds' ? 'Klasik dağıtımda fiyat havayolunun dışında, GDS\'te birleşiyor.' : 'NDC\'de aracı yalnızca boru; fiyatı ve paketi havayolu üretiyor.';
    if (this.gorunur) this.girdi(); else this.son();
  }

  private son() { this.adim = AKIS[this.mod].length; this.ciz(1); }

  protected girdi() {
    if (!this.zarf) return; // bicim ve kanal varyantlarında akış yok
    this.dongu(dt => {
      this.t += dt / 1.3;
      if (this.t >= 1) { this.ciz(1); this.adim++; this.t = 0; if (this.adim >= AKIS[this.mod].length) return false; }
      this.ciz(this.t);
      return true;
    });
  }

  private ciz(u: number) {
    const ad = AKIS[this.mod];
    const i = Math.min(this.adim, ad.length - 1);
    const a = ad[i], x = (n: number) => 80 + n * 153;
    const y = 56 + i * 24;
    const yum = u * u * (3 - 2 * u);
    const kendi = a.a === a.b;
    const zx = kendi ? x(a.a) + Math.sin(yum * Math.PI) * 30 : x(a.a) + (x(a.b) - x(a.a)) * yum;
    this.zarf.setAttribute('transform', `translate(${zx} ${y})`);
    if (u >= 1 && !this.s.querySelector(`[data-ok="${i}"]`)) {
      const c = svg('line', { x1: x(a.a), x2: kendi ? x(a.a) + 30 : x(a.b), y1: y, y2: y, class: `ks-ok-cizgi ${a.fiyat !== undefined ? 'k-vurgu' : 'k-isaret'}`, 'data-ok': i }, this.s);
      c.style.strokeWidth = '2';
      if (a.fiyat !== undefined) this.s.querySelector(`[data-serit="${a.fiyat}"]`)?.setAttribute('class', 'k-alan-vurgu');
    }
    [...this.liste.children].forEach((li, j) => { li.toggleAttribute('data-on', j === i); li.toggleAttribute('data-bitti', j < this.adim); });
  }

  private bicim() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kod = el('pre', { class: 'b-pnr ks-kod' }, '', this.kok);
    const cubuk = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    const enBuyuk = Math.max(...BICIM.map(b => new TextEncoder().encode(b[1]).length));
    BICIM.forEach(([ad, m]) => {
      const n = new TextEncoder().encode(m).length;
      const r = el('div', { class: 'ks-cubuk' }, '', cubuk);
      el('span', {}, ad, r);
      const b = el('i', {}, '', r); b.style.transform = `scaleX(${n / enBuyuk})`;
      el('b', {}, `${n} bayt`, r);
    });
    this.metin = el('p', { class: 'ks-metin-kutu' }, 'Aynı istek: 12 Mart, IST-LHR, bir yetişkin. Teletype ve EDIFACT birkaç satırlık şifreli kod; XML her alanı adıyla taşıdığı için kat kat büyük ama okunabilir ve zengin içerik taşıyabiliyor.', this.kok);
    this.secim('Biçim', BICIM.map(([ad], i) => [String(i), ad] as [string, string]), '0', v => { kod.textContent = BICIM[Number(v)][1]; }, k);
    kod.textContent = BICIM[0][1];
  }

  private kanal() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const yol = el('div', { class: 'ks-duraklar' }, '', this.kok);
    const oku = this.okumalar(['Durak', 'İşlem başı maliyet (örnek)', 'Havayoluna kalan (300 $ bilette)']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = (i: number) => {
      const c = KANAL[i];
      yol.replaceChildren();
      c.duraklar.forEach((d, j) => {
        const s = el('div', { class: 'ks-durak' }, '', yol);
        s.append(ikon(d === 'Havayolu' ? 'ucak' : d === 'Yolcu' ? 'kisi' : d === 'Ajans' ? 'bilet' : 'zarf'));
        el('span', {}, d, s);
        s.style.animationDelay = `${j * 120}ms`;
      });
      oku([`${c.duraklar.length}`, `${c.maliyet} $`, `${300 - c.maliyet} $`]);
      this.metin.textContent = `${c.ad}: mesaj ${c.duraklar.length - 1} kez el değiştiriyor. Her durak hem gecikme hem ücret; havayolu katmanları atladıkça işlem başı maliyet düşüyor.`;
    };
    this.secim('Kanal', KANAL.map((c, i) => [String(i), c.ad] as [string, string]), '0', v => ciz(Number(v)), k);
    ciz(0);
  }
}

customElements.define('c-mesaj-akisi', MesajAkisi);
