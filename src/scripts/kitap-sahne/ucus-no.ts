/**
 * F01 uçuş numarası ve uçak. Varyantlar:
 * - gauge: tek uçuş numarası, aktarma noktasında uçak değişiyor (change of gauge).
 * - direkt (varsayılan): "direkt" uçuş ara iniş yapabilir, "nonstop" yapmaz.
 */
import { Sahne, el, svg } from './ortak';

class UcusNo extends Sahne {
  private v: 'gauge' | 'direkt' = 'direkt';
  private nonstop = false;
  private s!: SVGSVGElement;
  private ucak!: SVGGElement;
  private ikinci!: SVGGElement;
  private metin!: HTMLParagraphElement;
  private t = 0;

  protected kur() {
    this.v = this.getAttribute('varyant') === 'gauge' ? 'gauge' : 'direkt';
    if (this.v === 'direkt') {
      const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
      this.secim('Uçuş', [['direkt', 'Direkt (ara inişli)'], ['nonstop', 'Nonstop']], 'direkt', v => { this.nonstop = v === 'nonstop'; this.t = 0; this.yerlestir(); this.girdi(); }, k);
    }
    this.s = svg('svg', { viewBox: '0 0 620 190', role: 'img', 'aria-label': 'Tek uçuş numarasıyla iki bacak' }, this.kok);
    const S = [[60, 130], [310, 150], [560, 110]];
    const ad = this.v === 'gauge' ? ['IST', 'JFK', 'LAX'] : ['IST', 'ESB', 'DIY'];
    svg('path', { d: `M${S[0]} Q185 60 ${S[1]}`, class: 'k-cizgi', id: this.kimlik('a') }, this.s);
    svg('path', { d: `M${S[1]} Q435 60 ${S[2]}`, class: 'k-cizgi' }, this.s);
    svg('path', { d: `M${S[0]} Q310 -10 ${S[2]}`, class: 'k-soluk' }, this.s);
    S.forEach(([x, y], i) => {
      svg('circle', { cx: x, cy: y, r: 7, class: 'k-dolu-metin' }, this.s);
      svg('text', { x, y: y + 26, 'text-anchor': 'middle' }, this.s).textContent = ad[i];
    });
    svg('text', { x: 310, y: 24, 'text-anchor': 'middle', class: 'k-vurgu-yazi' }, this.s).textContent = 'Tek uçuş numarası: XX 100';
    const ucakCiz = (olcek: number) => {
      const g = svg('g', {}, this.s);
      const i = svg('g', { transform: `scale(${olcek})` }, g);
      svg('path', { d: 'M14 0 L-8 -12 L-3 0 L-8 12 Z', class: 'k-dolu-metin' }, i);
      svg('path', { d: 'M-5 0 L-13 -5 L-13 5 Z', class: 'k-dolu-metin' }, i);
      return g;
    };
    this.ucak = ucakCiz(this.v === 'gauge' ? 1.5 : 1.1);
    this.ikinci = ucakCiz(0.95);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.yerlestir();
  }

  protected girdi() { this.dongu(dt => { this.t += dt; this.yerlestir(); return true; }); }

  private yerlestir() {
    const yollar = [...this.s.querySelectorAll('path')].slice(0, 3) as SVGPathElement[];
    const nokta = (p: SVGPathElement, u: number) => {
      const L = p.getTotalLength(), a = p.getPointAtLength(u * L), b = p.getPointAtLength(Math.min(L, u * L + 1));
      return `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`;
    };
    const tur = 6, x = this.t % tur;
    const yum = (u: number) => u * u * (3 - 2 * u);
    if (this.v === 'direkt' && this.nonstop) {
      this.ucak.setAttribute('transform', nokta(yollar[2], yum(Math.min(1, x / 4.5))));
      this.ikinci.style.display = 'none';
      this.metin.textContent = 'Nonstop: kalkıştan varışa hiç inmiyor. Bir bacak, bir segment.';
      return;
    }
    const u = x < 2.2 ? yum(x / 2.2) : x < 3.2 ? 1 : x < 5.4 ? yum((x - 3.2) / 2.2) : 1;
    const ikinciBacak = x >= 3.2;
    if (this.v === 'gauge') {
      this.ucak.style.display = ikinciBacak ? 'none' : '';
      this.ikinci.style.display = ikinciBacak ? '' : 'none';
      (ikinciBacak ? this.ikinci : this.ucak).setAttribute('transform', nokta(yollar[ikinciBacak ? 1 : 0], u));
      this.metin.textContent = 'Change of gauge: biletteki uçuş numarası tek, ama JFK\'de geniş gövdeden dar gövdeye geçiliyor. Yolcu uçak değiştiriyor, numara değişmiyor; satış ekranı bunu direkt uçuş gibi gösterebilir.';
    } else {
      this.ikinci.style.display = 'none';
      this.ucak.setAttribute('transform', nokta(yollar[ikinciBacak ? 1 : 0], u));
      this.metin.textContent = 'Direkt uçuş: aynı numara, aynı uçak, ama ESB\'de ara iniş var. Yolcu inmiyor; yine de iki bacak uçuluyor. Nonstop ile karıştırılıyor.';
    }
  }
}

customElements.define('c-ucus-no', UcusNo);
