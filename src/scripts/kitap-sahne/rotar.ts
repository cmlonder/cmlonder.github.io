/**
 * F05 rötar zinciri. Bir uçak günde dört bacak uçuyor; ilk uçuşa verilen
 * gecikme her dönüşteki tamponla emiliyor ya da sonraki bacaklara taşınıyor.
 * "Yedek uçak" açıkken üçüncü bacaktan itibaren zincir kesiliyor (IRROPS kurtarma).
 */
import { Sahne, el, svg } from './ortak';

const BACAK = [
  { ad: 'IST-ADB', kalkis: 7 * 60, sure: 70 },
  { ad: 'ADB-IST', kalkis: 9 * 60 + 5, sure: 70 },
  { ad: 'IST-AYT', kalkis: 11 * 60 + 10, sure: 80 },
  { ad: 'AYT-IST', kalkis: 13 * 60 + 25, sure: 80 },
];

class Rotar extends Sahne {
  private gecikme = 30; private tampon = 15; private yedek = false;
  private s!: SVGSVGElement;
  private bloklar: SVGGElement[] = [];
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;

  protected kur() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici('İlk uçuşun rötarı', 0, 120, 5, this.gecikme, v => `${v} dk`, v => { this.gecikme = v; this.ciz(); }, k);
    this.kaydirici('Dönüşlerdeki tampon', 0, 45, 5, this.tampon, v => `${v} dk`, v => { this.tampon = v; this.ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement;
    a.append('Yedek uçak devreye girsin');
    c.addEventListener('change', () => { this.yedek = c.checked; this.ciz(); });
    this.s = svg('svg', { viewBox: '0 0 620 200', role: 'img', 'aria-label': 'Dört bacaklık günün planı ve gerçekleşen' }, this.kok);
    const x = (m: number) => 80 + ((m - 6.5 * 60) / (9.5 * 60)) * 520;
    for (let h = 7; h <= 15; h++) {
      svg('line', { x1: x(h * 60), x2: x(h * 60), y1: 10, y2: 176, class: 'k-cizgi' }, this.s).style.opacity = '.45';
      svg('text', { x: x(h * 60), y: 192, 'text-anchor': 'middle', class: 'k-kucuk' }, this.s).textContent = `${h}:00`;
    }
    svg('text', { x: 0, y: 46, class: 'k-kucuk' }, this.s).textContent = 'Plan';
    svg('text', { x: 0, y: 116, class: 'k-kucuk' }, this.s).textContent = 'Gerçekleşen';
    BACAK.forEach(b => {
      svg('rect', { x: x(b.kalkis), y: 30, width: x(b.kalkis + b.sure) - x(b.kalkis), height: 24, rx: 4, class: 'k-zemin' }, this.s).style.stroke = 'var(--c-border)';
      svg('text', { x: x(b.kalkis) + 5, y: 46, class: 'k-kucuk' }, this.s).textContent = b.ad;
      const g = svg('g', { class: 'k-gecis' }, this.s);
      svg('rect', { x: x(b.kalkis), y: 96, width: x(b.kalkis + b.sure) - x(b.kalkis), height: 28, rx: 4, class: 'k-dolu-isaret' }, g);
      svg('text', { x: x(b.kalkis) + 5, y: 115, class: 'k-dolu-zemin' }, g).textContent = b.ad;
      svg('text', { x: x(b.kalkis) + 2, y: 146, class: 'k-kucuk' }, g);
      this.bloklar.push(g);
    });
    this.oku = this.okumalar(['Toplam rötar', 'Son uçuşun rötarı', 'Etkilenen bacak']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  private ciz() {
    const olcek = 520 / (9.5 * 60);
    let d = this.gecikme, top = 0, etk = 0;
    const gec: number[] = [];
    BACAK.forEach((_, i) => {
      if (i > 0) d = Math.max(0, d - this.tampon);
      if (this.yedek && i >= 2) d = 0;
      gec.push(d); top += d; if (d > 0) etk++;
    });
    this.bloklar.forEach((g, i) => {
      g.style.transform = `translateX(${gec[i] * olcek}px)`;
      const r = g.querySelector('rect')!;
      r.setAttribute('class', gec[i] > 0 ? 'k-dolu-vurgu' : 'k-dolu-isaret');
      g.querySelectorAll('text')[1].textContent = gec[i] > 0 ? `+${gec[i]} dk` : '';
    });
    this.oku([`${top} dk`, `${gec[3]} dk`, `${etk} / 4`]);
    this.metin.textContent = this.yedek
      ? 'Yedek uçak öğleden sonraki iki bacağı devralıyor; zincir ikinci bacakta kesiliyor. Maliyeti, o yedeği yerde boş bekletmek.'
      : gec[3] > 0 ? `${this.tampon} dakikalık tampon ${this.gecikme} dakikayı eritmeye yetmiyor; rötar gün boyu taşınıyor ve son uçuş ${gec[3]} dakika geç. Kısa turnaround verimli ama kırılgan.`
      : 'Tampon rötarı yutuyor: gün planına dönülüyor. Tamponu kısaltınca kartopunu izle.';
  }
}

customElements.define('c-rotar', Rotar);
