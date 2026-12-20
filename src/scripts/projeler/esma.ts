/**
 * <c-esma>: Esma'nın ana ekranındaki "günün ismi" kartı ve zikirmatik.
 * Kart dokununca dönüp anlamı gösteriyor, oklar 99 isim arasında geziyor.
 * Altındaki 33 tane tesbih tanesi her dokunuşta bir ilerliyor. İsimler ve
 * anlamları uygulamanın kendi verisinden (Diyanet kaynaklı names.ts); 8 Ara 2026'da
 * Diyanet'in Dinimiz İslam listesi ve TDV İslâm Ansiklopedisi ile tek tek
 * karşılaştırıldı, 14 anlam o kaynaklara göre düzeltildi.
 */
import ISIMLER from '../../data/esma-isimler.json';
import { EN } from './dil';

const GUN = Math.floor(Date.now() / 864e5) % ISIMLER.length;
const kac = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
// Nida hali: "Yâ" ile çağrılınca harf-i tarif düşer; iki tamlama isim
// Arapçadaki çekimiyle söylenir (يا مالكَ الملك، يا ذا الجلال والإكرام).
const NIDA: Record<string, string> = {
  "Mâlikü'l-Mülk": "Yâ Mâlike'l-Mülk",
  "Zü'l-Celâli ve'l-İkrâm": "Yâ Ze'l-Celâli ve'l-İkrâm",
};
const yaYa = (t: string) => NIDA[t] ?? `Yâ ${t.replace(/^(El|Er|Es|Ez|Et|Ed|En|Eş)-/, '')}`;

class Esma extends HTMLElement {
  private i = GUN;
  private sayi = 0;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="es">
        <button type="button" class="es-kart" data-kart aria-live="polite">
          <span class="es-yuz es-on"><small data-ust></small><span class="es-ar" lang="ar" dir="rtl" data-ar></span><b data-tr></b></span>
          <span class="es-yuz es-arka"><small data-ust2></small><span data-anlam lang="tr"></span></span>
        </button>
        <div class="es-gez">
          <button type="button" data-geri aria-label="${EN ? 'Previous name' : 'Önceki isim'}">←</button>
          <span data-no></span>
          <button type="button" data-ileri aria-label="${EN ? 'Next name' : 'Sonraki isim'}">→</button>
        </div>
        <div class="es-tesbih">
          <ol data-taneler aria-hidden="true">${'<li></li>'.repeat(33)}</ol>
          <button type="button" data-zikir></button>
        </div>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = { kart: q('kart'), ust: q('ust'), ust2: q('ust2'), ar: q('ar'), tr: q('tr'), anlam: q('anlam'), no: q('no'), taneler: q('taneler'), zikir: q('zikir') };
    this.$.kart.addEventListener('click', () => this.$.kart.classList.toggle('donuk'));
    q('geri').addEventListener('click', () => this.git(-1));
    q('ileri').addEventListener('click', () => this.git(1));
    this.$.zikir.addEventListener('click', () => this.zikir());
    this.ciz();
  }

  private git(d: number) {
    this.i = (this.i + d + ISIMLER.length) % ISIMLER.length;
    this.sayi = 0;
    this.$.kart.classList.remove('donuk');
    this.ciz();
  }

  private zikir() {
    this.sayi = this.sayi >= 33 ? 1 : this.sayi + 1;
    this.ciz();
    if (this.sayi === 33 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.$.taneler.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 420 });
    }
  }

  private ciz() {
    const [ar, tr, anlam] = ISIMLER[this.i];
    const ust = this.i === GUN ? (EN ? 'Name of the day' : 'Günün ismi') : (EN ? `Name ${this.i + 1}` : `${this.i + 1}. isim`);
    this.$.ust.textContent = ust;
    this.$.ust2.textContent = tr;
    this.$.ar.textContent = ar;
    this.$.tr.textContent = tr;
    this.$.anlam.innerHTML = kac(anlam);
    this.$.kart.setAttribute('aria-label', `${tr}. ${EN ? 'Meaning (Turkish)' : 'Anlamı'}: ${anlam}`);
    this.$.no.textContent = `${this.i + 1} / 99`;
    this.$.taneler.querySelectorAll('li').forEach((li, n) => li.toggleAttribute('data-dolu', n < this.sayi));
    this.$.zikir.textContent = `${tr === 'Allah' ? 'Allah' : yaYa(tr)} · ${this.sayi} / 33`;
  }
}

customElements.define('c-esma', Esma);
export {};
