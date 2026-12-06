/**
 * F11 26 harflik rezervasyon sınıfı (RBD) sınırı. Varyantlar:
 * - tasma (varsayılan): fiyat seviyesi × marka sayısı kadar harf gerekiyor;
 *   26'yı aşan seviyeler dışarıda kalıyor. Dual RBD açılınca iki harfli
 *   çiftlerle aynı 26 harf çok daha fazla seviye taşıyor.
 * - sayac: harflerin yanında müsaitlik sayacı (Y9 B5 ...); sattıkça düşüyor,
 *   0 olan harf ve iç içe altındakiler kapanıyor.
 */
import { Sahne, el } from './ortak';

const HARF = 'FJCDIZWYBMHKLQTVXSNOGEUARP'.split('');

class RbdHarf extends Sahne {
  private seviye = 13; private marka = 4; private dual = false;
  private izgara!: HTMLDivElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private sayac: number[] = [];

  protected kur() {
    if (this.getAttribute('varyant') === 'sayac') return this.kurSayac();
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici('Fiyat seviyesi', 4, 20, 1, this.seviye, v => `${v}`, v => { this.seviye = v; this.ciz(); }, k);
    this.kaydirici('Marka (Basic, Standard ...)', 1, 5, 1, this.marka, v => `${v}`, v => { this.marka = v; this.ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement;
    a.append('Dual RBD (iki harfli çiftler)');
    c.addEventListener('change', () => { this.dual = c.checked; this.ciz(); });
    this.izgara = el('div', { class: 'ks-klavye', role: 'img', 'aria-label': '26 harf' }, '', this.kok);
    this.oku = this.okumalar(['Gereken kod', 'Kullanılabilir', 'Dışarıda kalan']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  private ciz() {
    const gerek = this.seviye * this.marka;
    const kapasite = this.dual ? 26 * 25 : 26;
    this.izgara.replaceChildren();
    HARF.forEach((h, i) => {
      const d = el('span', { class: 'ks-tus' }, h, this.izgara);
      const dolu = this.dual ? i < Math.min(26, Math.ceil(Math.sqrt(gerek)) + 1) : i < gerek;
      if (dolu) d.toggleAttribute('data-dolu', true);
      d.style.transitionDelay = `${i * 15}ms`;
    });
    const tasan = Math.max(0, gerek - kapasite);
    for (let i = 0; i < Math.min(tasan, 30); i++) el('span', { class: 'ks-tus ks-tasan' }, '?', this.izgara);
    this.oku([`${gerek}`, `${kapasite}`, `${tasan}`]);
    this.metin.textContent = tasan
      ? `${this.seviye} fiyat seviyesi ve ${this.marka} marka için ${gerek} kod lazım ama klavyede 26 harf var. ${tasan} seviye ya birleştirilecek ya da hiç satılamayacak. Dual RBD'yi aç.`
      : this.dual ? `İki harfli çiftlerle (birincil + ikincil harf) aynı 26 harf ${kapasite} kombinasyon taşıyor; ${gerek} seviye rahat sığıyor. Bedeli, her sistemin çifti doğru okuması.`
      : `${gerek} kod 26 harfe sığıyor. Marka ya da seviye ekledikçe klavyenin bitişini izle.`;
  }

  private kurSayac() {
    const ad = ['Y', 'B', 'M', 'H', 'Q', 'V'];
    this.sayac = [9, 7, 5, 4, 3, 2];
    this.izgara = el('div', { class: 'ks-gds', 'aria-live': 'polite' }, '', this.kok);
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    ad.forEach((h, i) => this.dugme(`${h} sat`, () => {
      if (this.sayac[i] <= 0) return;
      // İç içe: bir satış kendi ve altındaki sınıfların sayacından düşer.
      for (let j = i; j < ad.length; j++) this.sayac[j] = Math.max(0, Math.min(this.sayac[j], this.sayac[i] - 1));
      for (let j = 0; j < i; j++) this.sayac[j] = Math.max(0, this.sayac[j] - (this.sayac[j] > this.sayac[i] ? 1 : 0));
      ciz();
    }, k));
    this.dugme('Baştan', () => { this.sayac = [9, 7, 5, 4, 3, 2]; ciz(); }, k);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      this.izgara.replaceChildren();
      el('span', { class: 'ks-gds-k' }, 'AVAIL', this.izgara);
      ad.forEach((h, i) => el('span', { class: this.sayac[i] ? '' : 'ks-kapali' }, `${h}${this.sayac[i]}`, this.izgara));
      const kap = ad.filter((_, i) => !this.sayac[i]);
      this.metin.textContent = kap.length ? `${kap.join(', ')} kapandı (0). Sayaç 9'dan büyükse ekranda yine 9 görünür; ajans gerçek sayıyı bilmez.` : 'Bir sınıftan sat: sayaç düşüyor, 0 olunca o harf kapanıyor. Pahalı sınıftan satış ucuz sınıfların sayacını da aşağı çekebiliyor.';
    };
    ciz();
  }
}

customElements.define('c-rbd-harf', RbdHarf);
