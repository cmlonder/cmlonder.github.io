/**
 * F05 aktarma süresi. Gelen ve giden uçuşu saat çizelgesinde kaydır; aradaki
 * süre minimum bağlantı süresinin (MCT) altındaysa güzergâh satılamaz, üst
 * sınırı aşarsa "bağlantı" sayılmaz. Varyant `self`: bagajını alıp yeniden
 * check-in yapan yolcu için gereken süreye bagaj ve kontrol adımları eklenir.
 */
import { Sahne, el, svg, sayiNit } from './ortak';

const TUR = {
  ii: { ad: 'İç-iç', mct: 45, alt: 60, ust: 240 },
  id: { ad: 'İç-dış', mct: 75, alt: 120, ust: 360 },
  dd: { ad: 'Dış-dış', mct: 90, alt: 120, ust: 480 },
} as const;
type Tur = keyof typeof TUR;

class Baglanti extends Sahne {
  private tur: Tur = 'id';
  private gelis = 9 * 60; private gidis = 10 * 60 + 30;
  private self = false;
  private s!: SVGSVGElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private t = 1;

  protected kur() {
    this.self = this.getAttribute('varyant') === 'self';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.secim<Tur>('Aktarma tipi', [['ii', TUR.ii.ad], ['id', TUR.id.ad], ['dd', TUR.dd.ad]], 'id', v => { this.tur = v; this.ciz(); }, k);
    const saat = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    this.kaydirici('Gelen uçuşun inişi', 6 * 60, 14 * 60, 5, this.gelis, saat, v => { this.gelis = v; this.ciz(); }, k);
    this.kaydirici('Giden uçuşun kalkışı', 7 * 60, 20 * 60, 5, this.gidis, saat, v => { this.gidis = v; this.ciz(); }, k);
    this.s = svg('svg', { viewBox: '0 0 620 150', role: 'img', 'aria-label': 'Aktarma zaman çizelgesi' }, this.kok);
    this.oku = this.okumalar(['Bağlantı süresi', this.self ? 'Gereken (self-transfer)' : 'MCT', 'Geçerli pencere', 'Durum']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  protected girdi() { this.t = 0; this.dongu(dt => { this.t = Math.min(1, this.t + dt / 2.5); this.ciz(); return this.t < 1; }); }

  private ciz() {
    const T = TUR[this.tur];
    const gereken = this.self ? T.mct + 35 + 40 : T.mct;
    const sure = this.gidis - this.gelis;
    const x = (m: number) => 20 + ((m - 5 * 60) / (16 * 60)) * 580;
    const s = this.s; s.replaceChildren();
    for (let h = 6; h <= 20; h += 2) {
      svg('line', { x1: x(h * 60), x2: x(h * 60), y1: 20, y2: 118, class: 'k-cizgi' }, s).style.opacity = '.5';
      svg('text', { x: x(h * 60), y: 136, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = `${h}:00`;
    }
    // Geçerli pencere ve MCT bölgesi
    svg('rect', { x: x(this.gelis + T.alt), y: 66, width: Math.max(0, x(this.gelis + T.ust) - x(this.gelis + T.alt)), height: 14, rx: 3, class: 'k-alan-isaret' }, s);
    svg('rect', { x: x(this.gelis), y: 66, width: x(this.gelis + gereken) - x(this.gelis), height: 14, rx: 3, class: 'k-alan-vurgu' }, s);
    svg('text', { x: x(this.gelis + gereken) + 4, y: 77, class: 'k-kucuk' }, s).textContent = this.self ? 'bagaj + check-in + MCT' : `MCT ${T.mct} dk`;
    // Uçuş blokları
    svg('rect', { x: x(this.gelis - 150), y: 30, width: x(this.gelis) - x(this.gelis - 150), height: 22, rx: 5, class: 'k-dolu-isaret' }, s);
    svg('text', { x: x(this.gelis) - 6, y: 46, 'text-anchor': 'end', class: 'k-dolu-zemin' }, s).textContent = 'gelen';
    const tamam = sure >= gereken && sure <= T.ust;
    svg('rect', { x: x(this.gidis), y: 92, width: x(this.gidis + 180) - x(this.gidis), height: 22, rx: 5, class: tamam ? 'k-dolu-isaret' : 'k-dolu-vurgu' }, s);
    svg('text', { x: x(this.gidis) + 6, y: 108, class: 'k-dolu-zemin' }, s).textContent = 'giden';
    // Yolcu, gelen kapıdan giden kapıya yürüyor
    const yuru = this.gelis + gereken * this.t;
    const g = svg('g', { transform: `translate(${x(Math.min(yuru, this.gidis + 30))} 86)` }, s);
    svg('circle', { cy: -6, r: 4, class: 'k-dolu-metin' }, g);
    svg('path', { d: 'M-5 8 Q0 -3 5 8 Z', class: 'k-dolu-metin' }, g);
    const durum = sure < gereken ? 'Kaçırır' : sure > T.ust ? 'Bağlantı değil' : 'Satılabilir';
    this.oku([`${sure} dk`, `${gereken} dk`, `${T.alt / 60}-${T.ust / 60} sa`, durum]);
    this.metin.textContent = sure < gereken
      ? `Yolcu giden kapıya ${gereken} dakikada yetişebiliyor, uçuş ${sure} dakika sonra kalkıyor. Bu güzergâh sistemde hiç teklif edilmemeli.`
      : sure > T.ust ? `${Math.round(sure / 60)} saati aşan bekleme ${T.ad} aktarma için bağlantı sayılmıyor; bilet iki ayrı yolculuk gibi fiyatlanır.`
      : `Bağlantı geçerli: ${sure - gereken} dakika pay var. ${this.self ? 'Self-transfer yolcusu bagajını alıp yeniden verdiği için kendi payını hesaplamak zorunda.' : ''}`;
  }
}

customElements.define('c-baglanti', Baglanti);
