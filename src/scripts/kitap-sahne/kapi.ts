/**
 * c042: kapıda biniş. Onaylı rezervasyonlar (B), gelmeyenler (NS), bağlantıyı
 * kaçıranlar (MC), go-show (GS), standby (SB) ve kayıtsız binenler (NR)
 * 24 koltuklu bir kabine sırayla yerleşiyor. Önce onaylı yolcu ve NR, sonra
 * go-show, en son standby; onaylı yolcu sığmazsa indirilir (DB).
 * Her "sonraki uçuş" yeni bir tohum: aynı ayar aynı sonucu verir.
 */
import { Sahne, svg, el, tohumlu } from './ortak';

const C = 24;
type Tur = 'onayli' | 'nr' | 'gs' | 'sb';
type Kisi = { tur: Tur; yer: 'koltuk' | 'gelmedi' | 'kaldi'; db?: boolean; mc?: boolean };

export function ucus(B: number, nsOran: number, SB: number, tohum: number) {
  const r = tohumlu(tohum * 7919 + 17);
  let NS = 0, MC = 0;
  for (let i = 0; i < B; i++) {
    const x = r();
    if (x < nsOran) NS++;
    else if (x > 0.95) MC++;
  }
  const GS = r() < 0.5 ? 0 : r() < 0.6 ? 1 : 2;
  const NR = r() < 0.3 ? 1 : 0;
  const gelen = B - NS - MC;
  const PB = Math.min(B + GS + SB - NS + NR - MC, C);
  return { B, NS, MC, GS, SB, NR, gelen, PB, DB: Math.max(0, gelen + NR - C) };
}

class Kapi extends Sahne {
  private B = 26;
  private ns = 0.12;
  private SB = 3;
  /** 6. tohum ilk uçuşu tipik gösteriyor (beklenen kadar no-show). */
  private tohum = 6;
  private katman!: SVGGElement;
  private formul!: HTMLParagraphElement;
  private oku!: (v: string[]) => void;
  private ucusNo!: HTMLSpanElement;
  private bekleyen = 0;

  protected kur() {
    const kontrol = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const yenile = () => { cancelAnimationFrame(this.bekleyen); this.bekleyen = requestAnimationFrame(() => this.ciz()); };
    this.kaydirici('Satılan rezervasyon (B)', 16, 32, 1, this.B, v => `${v}`, v => { this.B = v; yenile(); }, kontrol);
    this.kaydirici('Gelmeme oranı', 0, 30, 1, this.ns * 100, v => `%${v}`, v => { this.ns = v / 100; yenile(); }, kontrol);
    this.kaydirici('Standby listesi (SB)', 0, 8, 1, this.SB, v => `${v}`, v => { this.SB = v; yenile(); }, kontrol);
    const satir = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.dugme('Sonraki uçuş', () => { this.tohum++; this.ciz(); }, satir);
    this.ucusNo = el('span', { class: 'ks-not' }, '', satir);

    const lejant = el('ul', { class: 'ks-lejant' }, '', this.kok);
    for (const [s, ad] of [['l-onayli', 'Onaylı yolcu'], ['l-nr', 'Kayıtsız (NR)'], ['l-gs', 'Go-show'], ['l-sb', 'Standby'], ['l-db', 'İndirilen (DB)'], ['l-ns', 'Gelmedi ya da bağlantıyı kaçırdı']]) {
      const li = el('li', {}, '', lejant); el('i', { class: s }, '', li); li.append(ad);
    }

    const s = svg('svg', { viewBox: '0 44 620 266', role: 'img', 'aria-label': '24 koltuklu kabin ve kapı' }, this.kok);
    // Gövde: üstten bakış, burun sağda.
    svg('path', { d: 'M150 60 H520 Q600 60 610 130 Q600 200 520 200 H150 Q120 200 112 130 Q120 60 150 60 Z', class: 'k-zemin' }, s).style.stroke = 'var(--c-border)';
    svg('rect', { x: 0, y: 112, width: 90, height: 36, rx: 8, class: 'k-zemin' }, s);
    svg('text', { x: 45, y: 135, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = 'kapı';
    svg('path', { d: 'M90 130 H140', class: 'k-cizgi' }, s);
    for (let i = 0; i < C; i++) {
      const [x, y] = this.koltuk(i);
      svg('rect', { x: x - 11, y: y - 11, width: 22, height: 22, rx: 5, class: 'k-yuzey' }, s).style.stroke = 'var(--c-muted)';
    }
    svg('text', { x: 150, y: 232, class: 'k-kucuk' }, s).textContent = 'Gelmedi (NS) ve bağlantıyı kaçırdı (MC)';
    svg('text', { x: 150, y: 278, class: 'k-kucuk' }, s).textContent = 'Uçağa binemedi';
    this.katman = svg('g', {}, s);

    this.formul = el('p', { class: 'ks-formul', 'aria-live': 'polite' }, '', this.kok);
    this.oku = this.okumalar(['Binen (PB)', 'Boş koltuk', 'İndirilen (DB)', 'Yerde kalan', 'Katılım oranı']);
    this.ciz();
  }

  protected girdi() { this.ciz(); }

  private koltuk(i: number): [number, number] {
    const sira = Math.floor(i / 4), k = i % 4;
    return [180 + sira * 52, [88, 112, 148, 172][k]];
  }

  private ciz() {
    const u = ucus(this.B, this.ns, this.SB, this.tohum);
    this.ucusNo.textContent = `Uçuş ${this.tohum - 5}: ${u.GS} go-show, ${u.NR} kayıtsız yolcu, ${u.MC} bağlantı kaçırma`;
    const kisiler: Kisi[] = [];
    const sira: Kisi[] = [
      ...Array.from({ length: u.gelen }, (): Kisi => ({ tur: 'onayli', yer: 'koltuk' })),
      ...Array.from({ length: u.NR }, (): Kisi => ({ tur: 'nr', yer: 'koltuk' })),
      ...Array.from({ length: u.GS }, (): Kisi => ({ tur: 'gs', yer: 'koltuk' })),
      ...Array.from({ length: u.SB }, (): Kisi => ({ tur: 'sb', yer: 'koltuk' })),
    ];
    sira.forEach((k, i) => {
      if (i >= C) { k.yer = 'kaldi'; k.db = k.tur === 'onayli' || k.tur === 'nr'; }
      kisiler.push(k);
    });
    for (let i = 0; i < u.NS + u.MC; i++) kisiler.push({ tur: 'onayli', yer: 'gelmedi', mc: i >= u.NS });

    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.katman.replaceChildren();
    let koltuk = 0, gelmedi = 0, kaldi = 0;
    kisiler.forEach((k, i) => {
      let x: number, y: number;
      if (k.yer === 'koltuk') [x, y] = this.koltuk(koltuk++);
      else if (k.yer === 'gelmedi') { x = 160 + gelmedi++ * 22; y = 252; }
      else { x = 160 + kaldi++ * 22; y = 296; }
      const g = svg('g', { class: 'k-gecis' }, this.katman);
      const sinif = k.yer === 'gelmedi' ? 'k-soluk' : k.db ? 'k-dolu-vurgu' : k.tur === 'sb' ? 'k-vurgu' : k.tur === 'gs' ? 'k-dolu-isaret' : k.tur === 'nr' ? 'k-dolu-soluk' : 'k-dolu-metin';
      const c = svg('circle', { r: k.tur === 'sb' && !k.db && k.yer !== 'gelmedi' ? 6 : 7, class: sinif }, g);
      if (k.yer === 'gelmedi') { c.style.strokeDasharray = '3 3'; c.style.opacity = '1'; }
      if (k.tur === 'sb' && k.yer !== 'gelmedi' && !k.db) c.style.strokeWidth = '3';
      if (k.mc) svg('text', { y: -11, 'text-anchor': 'middle', class: 'k-kucuk' }, g).textContent = 'MC';
      g.style.transform = az ? `translate(${x}px, ${y}px)` : 'translate(45px, 130px)';
      g.style.opacity = az ? '1' : '0';
      if (!az) {
        g.style.transitionDelay = `${i * 45}ms`;
        requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transform = `translate(${x}px, ${y}px)`; g.style.opacity = '1'; }));
      }
    });

    const yerde = Math.max(0, u.gelen + u.NR + u.GS + u.SB - C) - u.DB;
    this.formul.innerHTML = '';
    this.formul.append(`PB = min(${u.B} + ${u.GS} + ${u.SB} − ${u.NS} + ${u.NR} − ${u.MC}, ${C}) = `);
    el('b', {}, String(u.PB), this.formul);
    this.oku([String(u.PB), String(C - u.PB), String(u.DB), String(yerde), `%${Math.round(u.gelen / u.B * 100)}`]);
  }
}

customElements.define('c-kapi', Kapi);
