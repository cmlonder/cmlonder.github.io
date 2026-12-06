/**
 * c034: bacak, segment, O&D hizmeti ve pazar aynı dört şehirde.
 * Kitaptaki tablonun ağı: LAX, DFW, LHR, BOS. 1 numaralı uçuş LAX-DFW-LHR.
 */
import { Sahne, svg, el } from './ortak';

type Sekme = 'bacak' | 'segment' | 'od' | 'pazar';
type Nokta = [number, number];
const SEHIR: Record<string, Nokta> = { LAX: [70, 205], DFW: [255, 228], BOS: [420, 92], LHR: [560, 70] };

/** İki şehir arası yukarı kavisli eğri. */
function kavis(a: Nokta, b: Nokta, k = 0.18) {
  const [x1, y1] = a, [x2, y2] = b;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L;
  const yon = ny < 0 ? 1 : -1;
  return `Q${mx + nx * L * k * yon} ${my + ny * L * k * yon} ${x2} ${y2}`;
}
const d = (...adlar: string[]) => adlar.slice(1).reduce((s, ad, i) => `${s} ${kavis(SEHIR[adlar[i]], SEHIR[ad])}`, `M${SEHIR[adlar[0]].join(' ')}`);

const METIN: Record<Sekme, string> = {
  bacak: 'Bacak, uçağın iki şehir arasında hiç inmeden yaptığı uçuş. Bu ağda üç bacak var; uçak hangi numarayla satılırsa satılsın bacak aynı kalır.',
  segment: '1 numaralı uçuş LAX-DFW-LHR. Uçak iki bacak uçuyor ama aynı numarayla üç segment satılıyor: LAX-DFW, DFW-LHR ve DFW\'de inmeden devam eden LAX-LHR.',
  od: 'O&D hizmeti yolcunun gerçekten yaptığı yolculuk, aktarma noktası dahil. Bu yolcu LAX\'ten kalkıyor, DFW\'de uçak değiştiriyor, BOS\'ta iniyor.',
  pazar: 'Pazar, aynı kalkış ve varışa giden bütün O&D hizmetlerinin toplamı. LAX-BOS pazarında DFW aktarmalı yol da, varsa direkt uçuş da var; ücret bu seviyede konuşulur.',
};
const CIP: Record<Sekme, string[]> = {
  bacak: ['LAX-DFW', 'DFW-LHR', 'DFW-BOS'],
  segment: ['LAX-DFW', 'DFW-LHR', 'LAX-LHR'],
  od: ['LAX › DFW › BOS'],
  pazar: ['LAX › DFW › BOS', 'LAX › BOS direkt'],
};

class AgTerimleri extends Sahne {
  private sekme: Sekme = 'bacak';
  private t = 0;
  private yol: Record<string, SVGPathElement> = {};
  private ucak!: SVGGElement;
  private yolcu!: SVGGElement;
  private ikinci!: SVGGElement;
  private etiket!: SVGTextElement;
  private metin!: HTMLParagraphElement;
  private cipler!: HTMLUListElement;

  protected kur() {
    const kontrol = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.secim<Sekme>('Hangi terim', [['bacak', 'Bacak'], ['segment', 'Segment'], ['od', 'O&D'], ['pazar', 'Pazar']], 'bacak', v => this.goster(v), kontrol);

    const s = svg('svg', { viewBox: '0 0 620 290', role: 'img', 'aria-label': 'Dört şehirli uçuş ağı' }, this.kok);
    // Okyanus: BOS ile LHR arası düz bir alan, harita hissi için yeter.
    svg('rect', { x: 470, y: 0, width: 150, height: 290, rx: 14, class: 'k-zemin' }, s);
    svg('text', { x: 545, y: 270, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = 'Atlantik';

    const tanimlar: Record<string, string> = {
      'LAX-DFW': d('LAX', 'DFW'), 'DFW-LHR': d('DFW', 'LHR'), 'DFW-BOS': d('DFW', 'BOS'),
      'LAX-LHR': d('LAX', 'DFW', 'LHR'), 'LAX-BOS': d('LAX', 'DFW', 'BOS'), 'direkt': d('LAX', 'BOS'),
    };
    for (const ad of ['LAX-DFW', 'DFW-LHR', 'DFW-BOS']) svg('path', { d: tanimlar[ad], class: 'k-cizgi' }, s);
    for (const [ad, yol] of Object.entries(tanimlar)) this.yol[ad] = svg('path', { d: yol, class: 'k-gecis', opacity: 0 }, s);

    for (const [ad, [x, y]] of Object.entries(SEHIR)) {
      svg('circle', { cx: x, cy: y, r: 9, class: 'k-dolu-zemin' }, s);
      svg('circle', { cx: x, cy: y, r: 6, class: 'k-dolu-metin' }, s);
      const t = svg('text', { x, y: y + (ad === 'DFW' ? 30 : -16), 'text-anchor': 'middle' }, s);
      t.textContent = ad;
    }
    this.etiket = svg('text', { x: 310, y: 30, 'text-anchor': 'middle', class: 'k-vurgu-yazi' }, s);

    const ucakCiz = (g: SVGGElement) => {
      svg('path', { d: 'M11 0 L-6 -9 L-2 0 L-6 9 Z', class: 'k-dolu-metin' }, g);
      svg('path', { d: 'M-4 0 L-10 -4 L-10 4 Z', class: 'k-dolu-metin' }, g);
      return g;
    };
    this.ucak = ucakCiz(svg('g', {}, s));
    const yolcuCiz = (g: SVGGElement) => {
      svg('circle', { r: 11, class: 'k-dolu-zemin' }, g);
      svg('circle', { cy: -3, r: 3.2, class: 'k-dolu-vurgu' }, g);
      svg('path', { d: 'M-5 7 Q0 -2 5 7 Z', class: 'k-dolu-vurgu' }, g);
      return g;
    };
    this.yolcu = yolcuCiz(svg('g', {}, s));
    this.ikinci = yolcuCiz(svg('g', {}, s));

    this.cipler = el('ul', { class: 'ks-cipler', 'aria-label': 'Görünen öğeler' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.goster('bacak');
  }

  private goster(v: Sekme) {
    this.sekme = v;
    this.t = 0;
    this.metin.textContent = METIN[v];
    this.cipler.replaceChildren(...CIP[v].map(c => el('li', {}, c)));
    const acik: Record<Sekme, [string, string][]> = {
      bacak: [['LAX-DFW', 'k-isaret'], ['DFW-LHR', 'k-isaret'], ['DFW-BOS', 'k-isaret']],
      segment: [['LAX-LHR', 'k-isaret']],
      od: [['LAX-BOS', 'k-vurgu']],
      pazar: [['LAX-BOS', 'k-vurgu'], ['direkt', 'k-vurgu']],
    };
    for (const [ad, p] of Object.entries(this.yol)) {
      const a = acik[v].find(([n]) => n === ad);
      p.setAttribute('opacity', a ? '1' : '0');
      p.setAttribute('class', `k-gecis ${a?.[1] ?? 'k-cizgi'}`);
      p.style.strokeDasharray = ad === 'direkt' ? '7 7' : '';
    }
    this.etiket.textContent = v === 'pazar' ? 'LAX-BOS pazarı = 2 O&D hizmeti' : v === 'segment' ? '1 uçuş numarası, 2 bacak, 3 segment' : '';
    this.yolcu.style.display = v === 'od' || v === 'pazar' ? '' : 'none';
    this.ikinci.style.display = v === 'pazar' ? '' : 'none';
    this.ucak.style.display = v === 'bacak' || v === 'segment' ? '' : 'none';
    this.kare(0);
    if (this.gorunur) this.dongu(dt => this.kare(dt));
  }

  protected girdi() { this.dongu(dt => this.kare(dt)); }

  private koy(g: SVGGElement, ad: string, u: number, don = true) {
    const p = this.yol[ad], L = p.getTotalLength(), q = Math.max(0, Math.min(1, u));
    const a = p.getPointAtLength(q * L), b = p.getPointAtLength(Math.min(L, q * L + 1));
    const aci = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    g.setAttribute('transform', `translate(${a.x} ${a.y})${don ? ` rotate(${aci})` : ''}`);
  }

  private yak(i: number) { [...this.cipler.children].forEach((c, j) => c.toggleAttribute('data-on', j === i)); }

  private kare(dt: number) {
    this.t += dt;
    const t = this.t, v = this.sekme;
    const yumusak = (x: number) => x * x * (3 - 2 * x);
    if (v === 'bacak' || v === 'segment') {
      const tur = 2.2, i = Math.floor(t / tur) % 3, u = Math.min(1, (t % tur) / 1.8);
      const ad = CIP[v][i];
      this.koy(this.ucak, ad, yumusak(u));
      this.yak(i);
      if (v === 'segment') {
        for (const s of ['LAX-DFW', 'DFW-LHR', 'LAX-LHR']) this.yol[s].setAttribute('class', `k-gecis ${s === ad ? 'k-vurgu' : 'k-isaret'}`);
        for (const s of ['LAX-DFW', 'DFW-LHR']) this.yol[s].setAttribute('opacity', s === ad ? '1' : '0');
      }
    } else {
      // Yolcu: LAX-DFW, DFW'de bekleme, DFW-BOS, varışta bekleme.
      const tur = 5.2, x = t % tur;
      const f = this.yol['LAX-DFW'].getTotalLength() / this.yol['LAX-BOS'].getTotalLength();
      const u = x < 1.8 ? yumusak(x / 1.8) * f : x < 2.6 ? f : x < 4.4 ? f + yumusak((x - 2.6) / 1.8) * (1 - f) : 1;
      this.koy(this.yolcu, 'LAX-BOS', u, false);
      this.yak(0);
      if (v === 'pazar') {
        this.koy(this.ikinci, 'direkt', x < 4.4 ? yumusak(Math.min(1, x / 3.4)) : 1, false);
        [...this.cipler.children].forEach(c => c.toggleAttribute('data-on', true));
      }
    }
  }
}

customElements.define('c-ag-terimleri', AgTerimleri);
