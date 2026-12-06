/**
 * F07 iç içe sınıf kotaları. 100 koltuk, dört sınıf. İç içe modda pahalı
 * sınıf ucuz sınıfların koltuklarını da kullanabiliyor; ayrık kotada her
 * sınıf kendi kutusunda kalıyor. Talepler erken ucuz, geç pahalı geliyor
 * (tohumlu). Ekranda GDS'teki gibi müsaitlik satırı: Y9 B9 M4 Q0.
 */
import { Sahne, el, svg, sayiNit, tohumlu, para } from './ortak';

const SINIF = [
  { ad: 'Y', f: 420 }, { ad: 'B', f: 300 }, { ad: 'M', f: 180 }, { ad: 'Q', f: 90 },
];
type Mod = 'ic' | 'ayrik';

class Nesting extends Sahne {
  private mod: Mod = 'ic';
  private yetki = [100, 75, 50, 30];
  private ayrik = [20, 25, 25, 30];
  private satis: number[] = [0, 0, 0, 0];
  private koltuklar: number[] = [];
  private i = 0; private bekle = 0; private spill = 0; private yukari = 0;
  private talepler: { s: number; yukari: boolean }[] = [];
  private kabin!: SVGSVGElement;
  private gds!: HTMLDivElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;

  protected kur() {
    const r = tohumlu(sayiNit(this, 'tohum', 7));
    for (let k = 0; k < 150; k++) {
      const t = k / 150;
      const x = r() + t * 0.9;
      const s = x < 0.55 ? 3 : x < 0.95 ? 2 : x < 1.35 ? 1 : 0;
      this.talepler.push({ s, yukari: r() < 0.35 });
    }
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.secim<Mod>('Kota yapısı', [['ic', 'İç içe'], ['ayrik', 'Ayrık kotalar']], 'ic', v => { this.mod = v; this.sifirla(); this.girdi(); }, k);
    this.kaydirici('Q sınıfının kotası', 5, 45, 1, this.yetki[3], v => `${v} koltuk`, v => { this.yetki[3] = v; this.ayrik[3] = v; this.ayrik[0] = 100 - v - 50; this.sifirla(); this.girdi(); }, k);
    this.dugme('Baştan', () => { this.sifirla(); this.girdi(); }, k);
    this.gds = el('div', { class: 'ks-gds', 'aria-live': 'polite' }, '', this.kok);
    this.kabin = svg('svg', { viewBox: '0 0 620 92', role: 'img', 'aria-label': '100 koltuk ve sınıf kotaları' }, this.kok);
    this.oku = this.okumalar(['Gelir', 'Reddedilen (spill)', 'Üst sınıfa geçen', 'Boş koltuk']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.sifirla();
  }

  private sifirla() { this.satis = [0, 0, 0, 0]; this.koltuklar = []; this.i = 0; this.spill = 0; this.yukari = 0; this.ciz(); }

  private musait(s: number) {
    const top = this.satis.reduce((a, b) => a + b, 0);
    if (this.mod === 'ayrik') return this.ayrik[s] - this.satis[s];
    // İç içe: sınıf s ve altındakilerin satışı yetkisini aşamaz; kabin de dolmamalı.
    let alt = 0; for (let j = s; j < 4; j++) alt += this.satis[j];
    return Math.max(0, Math.min(this.yetki[s] - alt, 100 - top));
  }

  protected girdi() {
    this.dongu(dt => {
      this.bekle -= dt; if (this.bekle > 0) return true;
      this.bekle = 0.07;
      if (this.i >= this.talepler.length) { this.ciz(true); return false; }
      const t = this.talepler[this.i++];
      let s = t.s;
      if (this.musait(s) <= 0 && t.yukari && s > 0 && this.musait(s - 1) > 0) { s--; this.yukari++; }
      if (this.musait(s) > 0) { this.satis[s]++; this.koltuklar.push(s); } else this.spill++;
      this.ciz();
      return true;
    });
  }

  private ciz(bitti = false) {
    this.gds.replaceChildren();
    el('span', { class: 'ks-gds-k' }, 'XX 214 12MAR IST AYT', this.gds);
    SINIF.forEach((c, i) => {
      const m = this.musait(i);
      el('span', { class: m > 0 ? '' : 'ks-kapali' }, `${c.ad}${Math.min(9, m)}`, this.gds);
    });
    const s = this.kabin; s.replaceChildren();
    const w = 6;
    for (let k = 0; k < 100; k++) {
      const sinif = this.koltuklar[k];
      const r = svg('rect', { x: 10 + k * w, y: 20, width: w - 1.2, height: 34, rx: 1.5, class: sinif === undefined ? 'k-zemin' : sinif === 0 ? 'k-dolu-vurgu' : 'k-dolu-isaret' }, s);
      if (sinif !== undefined && sinif > 0) r.style.opacity = String(1 - (sinif - 1) * 0.28);
    }
    // Kota çizgileri
    const sinir = this.mod === 'ic' ? this.yetki.slice(1) : [this.ayrik[0], this.ayrik[0] + this.ayrik[1], this.ayrik[0] + this.ayrik[1] + this.ayrik[2]];
    sinir.forEach((b, i) => {
      const x = 10 + (this.mod === 'ic' ? this.yetki[i + 1] : b) * w;
      svg('line', { x1: x, x2: x, y1: 12, y2: 62, class: 'k-hat' }, s).style.strokeWidth = '1.5';
      svg('text', { x: x + 3, y: 76, class: 'k-kucuk' }, s).textContent = this.mod === 'ic' ? `${['B-Q', 'M+Q', 'Q'][i]} ≤ ${this.yetki[i + 1]}` : `${SINIF[i + 1].ad} →`;
    });
    const gelir = this.satis.reduce((a, n, i) => a + n * SINIF[i].f, 0);
    const bos = 100 - this.satis.reduce((a, b) => a + b, 0);
    this.oku([para(gelir), `${this.spill}`, `${this.yukari}`, `${bos}`]);
    if (bitti) this.metin.textContent = this.mod === 'ic'
      ? `İç içe kotada pahalı sınıf hiçbir zaman ucuz sınıf yüzünden geri çevrilmiyor: Q'nun kotası dolunca Q kapanıyor, ama Y her boş koltuğu kullanabiliyor. ${bos} koltuk boş, ${this.spill} talep reddedildi.`
      : `Ayrık kotada her sınıf kendi kutusunda: Y kutusu dolunca uçakta boş koltuk olsa bile Y yolcusu reddediliyor. ${bos} koltuk boş kaldı ama ${this.spill} talep geri döndü. İç içe moda geçip karşılaştır.`;
    else this.metin.textContent = 'Talepler geliyor: önce ucuz sınıflar, kalkışa doğru pahalı sınıflar. Üstteki satır, ajansın ekranında görünen müsaitlik.';
  }
}

customElements.define('c-nesting', Nesting);
