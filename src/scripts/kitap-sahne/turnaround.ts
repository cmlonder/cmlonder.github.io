/**
 * c065: kayıtlı bagaj azalınca dönüş (turnaround) neden kısalıyor.
 * 180 koltuklu dar gövde. Yolcu zinciri: indirme, temizlik, biniş. Bagaj
 * zinciri: boşaltma, yükleme, ambar kapanışı. Dönüş, ikisinden geç biteni
 * artı kapı kapama ve itme hazırlığı. Süreler sektörde dolaşan yuvarlak
 * değerler; amaç oranı göstermek, bir havalimanını ölçmek değil.
 */
import { Sahne, svg, el } from './ortak';

const YOLCU = 180, HIZ = 10, GUN = 1020, UCUS = 90, MAKS = 60;
const X0 = 150, X1 = 604, dk = (m: number) => X0 + (m / MAKS) * (X1 - X0);

export function donus(oran: number, ikiKapi: boolean) {
  const bagaj = Math.round(YOLCU * oran * 1.1);
  const indir = ikiKapi ? 5 : 8, temiz = 8, bin = ikiKapi ? 11 : 17;
  const bosalt = bagaj / HIZ, yukle = bagaj / HIZ;
  const yolcuBiter = indir + temiz + bin;
  const bagajBiter = 2 + bosalt + yukle + 2;
  const kapat = Math.max(yolcuBiter, bagajBiter);
  const satirlar: { ad: string; bas: number; sure: number; zincir: 'yolcu' | 'bagaj' | 'yan' | 'son' }[] = [
    { ad: 'Yolcu indirme', bas: 0, sure: indir, zincir: 'yolcu' },
    { ad: 'Kabin temizliği', bas: indir, sure: temiz, zincir: 'yolcu' },
    { ad: 'Yolcu binişi', bas: indir + temiz, sure: bin, zincir: 'yolcu' },
    { ad: 'Bagaj boşaltma', bas: 2, sure: bosalt, zincir: 'bagaj' },
    { ad: 'Bagaj yükleme', bas: 2 + bosalt, sure: yukle + 2, zincir: 'bagaj' },
    { ad: 'Yakıt', bas: 3, sure: 12, zincir: 'yan' },
    { ad: 'İkram', bas: 2, sure: 10, zincir: 'yan' },
    { ad: 'Kapılar ve itme', bas: kapat, sure: 3, zincir: 'son' },
  ];
  const tat = kapat + 3;
  return { bagaj, satirlar, tat, kritik: bagajBiter > yolcuBiter ? 'bagaj' : 'yolcu', sefer: Math.floor((GUN + tat) / (UCUS + tat)) };
}

class Turnaround extends Sahne {
  private oran = 0.6;
  private ikiKapi = false;
  private cubuk: SVGRectElement[] = [];
  private gunKatman!: SVGGElement;
  private tarayici!: SVGGElement;
  private taramaYazi!: SVGTextElement;
  private bitisCizgi!: SVGLineElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private t = 0;
  private tat = 0;

  protected kur() {
    const kontrol = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici('Bagaj veren yolcu', 0, 100, 5, this.oran * 100, v => `%${v}`, v => { this.oran = v / 100; this.ciz(); }, kontrol);
    this.secim('Biniş kapısı', [['tek', 'Tek kapı'], ['iki', 'Ön ve arka kapı']], 'tek', v => { this.ikiKapi = v === 'iki'; this.ciz(); }, kontrol);

    const s = svg('svg', { viewBox: '0 0 620 370', role: 'img', 'aria-label': 'Dönüş işlerinin zaman çizelgesi ve bir günün seferleri' }, this.kok);
    for (let m = 0; m <= MAKS; m += 10) {
      svg('line', { x1: dk(m), x2: dk(m), y1: 14, y2: 258, class: 'k-cizgi' }, s).style.strokeWidth = '1';
      svg('text', { x: dk(m), y: 10, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = `${m} dk`;
    }
    donus(0, false).satirlar.forEach((r, i) => {
      const y = 26 + i * 29;
      svg('text', { x: 0, y: y + 14, class: 'k-satir' }, s).textContent = r.ad;
      const c = svg('rect', { x: 0, y, width: 1, height: 18, class: 'k-gecis' }, s);
      c.style.transformBox = 'view-box';
      c.style.transformOrigin = '0 0';
      this.cubuk.push(c);
    });
    this.bitisCizgi = svg('line', { y1: 14, y2: 258, class: 'k-vurgu' }, s);
    this.bitisCizgi.style.strokeWidth = '2';
    this.bitisCizgi.style.strokeDasharray = '4 4';
    this.bitisCizgi.classList.add('k-gecis');
    this.tarayici = svg('g', {}, s);
    svg('line', { y1: 14, y2: 258, class: 'k-hat' }, this.tarayici).style.strokeWidth = '1.5';
    this.taramaYazi = svg('text', { y: 270, 'text-anchor': 'middle' }, this.tarayici);

    svg('text', { x: 0, y: 312, class: 'k-satir' }, s).textContent = 'Bir gün, 17 saat';
    svg('text', { x: 0, y: 330, class: 'k-kucuk' }, s).textContent = '90 dk uçuşlar';
    this.gunKatman = svg('g', {}, s);

    this.oku = this.okumalar(['Dönüş süresi', 'Kritik yol', 'Kayıtlı bagaj', 'Günlük sefer']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  protected girdi() {
    this.t = 0;
    this.dongu(dt => {
      this.t += dt * 12;
      const m = Math.min(this.t, this.tat);
      this.tarayici.style.transform = `translateX(${dk(m)}px)`;
      this.taramaYazi.textContent = `${Math.round(m)} dk`;
      return this.t < this.tat;
    });
  }

  private ciz() {
    const d = donus(this.oran, this.ikiKapi);
    this.tat = d.tat;
    d.satirlar.forEach((r, i) => {
      const c = this.cubuk[i];
      const kritik = r.zincir === d.kritik || r.zincir === 'son';
      c.setAttribute('class', `k-gecis ${kritik ? 'k-dolu-vurgu' : r.zincir === 'yan' ? 'k-dolu-soluk' : 'k-dolu-isaret'}`);
      c.style.opacity = r.sure > 0 ? '1' : '0';
      c.style.transform = `translate(${dk(r.bas)}px, 0) scaleX(${Math.max(0.01, dk(r.sure) - X0)})`;
    });
    this.bitisCizgi.style.transform = `translateX(${dk(d.tat)}px)`;
    if (!this.gorunur || this.t >= this.tat) {
      this.tarayici.style.transform = `translateX(${dk(d.tat)}px)`;
      this.taramaYazi.textContent = `${Math.round(d.tat)} dk`;
      this.t = d.tat;
    }

    // Günün şeridi: uçuş blokları ve aralarındaki dönüşler.
    this.gunKatman.replaceChildren();
    const g0 = X0, g1 = X1, olcek = (g1 - g0) / GUN;
    svg('rect', { x: g0, y: 300, width: g1 - g0, height: 34, rx: 4, class: 'k-zemin' }, this.gunKatman);
    for (let i = 0; i < d.sefer; i++) {
      const bas = i * (UCUS + d.tat);
      svg('rect', { x: g0 + bas * olcek, y: 304, width: UCUS * olcek, height: 26, rx: 3, class: 'k-dolu-isaret' }, this.gunKatman);
    }
    svg('text', { x: g1, y: 352, 'text-anchor': 'end', class: 'k-kucuk' }, this.gunKatman).textContent = `${d.sefer} sefer sığıyor`;

    this.oku([`${Math.round(d.tat)} dk`, d.kritik === 'bagaj' ? 'Bagaj' : 'Yolcu', `${d.bagaj}`, `${d.sefer}`]);
    this.metin.textContent = d.kritik === 'bagaj'
      ? `Bagaj zinciri yolcu zincirinden uzun sürüyor: ${d.bagaj} bavul önce boşaltılıp sonra yükleniyor, uçak bavulu bekliyor. Bagaj veren yolcu azaldıkça bu çubuklar kısalıyor.`
      : `Artık yolcu zinciri belirliyor: indirme, temizlik ve biniş. Bagaj azaltmak buradan sonra dönüşü kısaltmıyor${this.ikiKapi ? '' : ', ama ön ve arka kapıdan biniş kısaltıyor'}.`;
  }
}

customElements.define('c-turnaround', Turnaround);
