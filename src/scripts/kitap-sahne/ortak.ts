/**
 * Kitap sahneleri için küçük DOM/SVG tabanı. Canvas yok: SVG renkleri
 * doğrudan token'dan (CSS sınıfı) alıyor, tema değişince kendiliğinden döner.
 *
 * Kurallar (DESIGN.md): hareket yalnızca opacity/transform, ekrana girince
 * başlar, `prefers-reduced-motion`'da son kare gösterilir; rastgelelik
 * tohumlu, `Date.now` yok; her düğme 44px ve aria ile.
 */
export const NS = 'http://www.w3.org/2000/svg';

/** `svg('circle', {cx: 1, class: 'ks-mark'})` */
export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.appendChild(node);
  return node;
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = '', parent?: Element) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  parent?.appendChild(node);
  return node;
}

/** Tohumlu, deterministik rastgele (mulberry32). */
export function tohumlu(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const para = (n: number) => `${Math.round(n).toLocaleString('tr-TR')} $`;
export const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let sayac = 0;

export abstract class Sahne extends HTMLElement {
  protected kok!: HTMLDivElement;
  protected gorunur = false;
  private kuruldu = false;
  private gozcu?: IntersectionObserver;
  private raf = 0;

  connectedCallback() {
    if (this.kuruldu) return;
    this.kuruldu = true;
    this.replaceChildren();
    this.kok = el('div', { class: 'ks-kok', role: 'group', 'aria-label': this.getAttribute('description') ?? '' }, '', this);
    this.kur();
    this.gozcu = new IntersectionObserver(([g]) => {
      const once = this.gorunur;
      this.gorunur = g.isIntersecting;
      if (this.gorunur && !once) this.girdi();
      if (!this.gorunur) this.durdur();
    }, { threshold: 0.25 });
    this.gozcu.observe(this);
  }

  disconnectedCallback() { this.gozcu?.disconnect(); this.durdur(); }

  /** Alt sınıf DOM'u kurar. */
  protected abstract kur(): void;
  /** Ekrana her girişte çağrılır; varsayılan: hiçbir şey. */
  protected girdi() {}

  /** Görünürken her karede `kare(t)` çağırır; t saniye, sahneye özel saat. */
  protected dongu(kare: (dt: number) => boolean | void) {
    this.durdur();
    if (azHareket()) { kare(1e6); return; }
    let son = 0;
    const adim = (zaman: number) => {
      const dt = son ? Math.min((zaman - son) / 1000, 0.05) : 0;
      son = zaman;
      if (kare(dt) === false || !this.gorunur) { this.raf = 0; return; }
      this.raf = requestAnimationFrame(adim);
    };
    this.raf = requestAnimationFrame(adim);
  }

  protected durdur() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; }

  protected kimlik(ek: string) { return `ks${++sayac}-${ek}`; }

  /** Aynı anda bir tanesi basılı duran düğme grubu. */
  protected secim<T extends string>(etiket: string, secenekler: [T, string][], deger: T, degisti: (v: T) => void, parent: Element = this.kok) {
    const grup = el('div', { class: 'ks-secim', role: 'group', 'aria-label': etiket }, '', parent);
    const dugmeler = secenekler.map(([v, ad]) => {
      const b = el('button', { type: 'button', 'aria-pressed': String(v === deger), 'data-v': v }, ad, grup);
      b.addEventListener('click', () => {
        dugmeler.forEach(d => d.setAttribute('aria-pressed', String(d === b)));
        degisti(v);
      });
      return b;
    });
    return { grup, sec: (v: T) => dugmeler.forEach(d => d.setAttribute('aria-pressed', String(d.dataset.v === v))) };
  }

  protected kaydirici(etiket: string, min: number, max: number, adim: number, deger: number, bicim: (v: number) => string, degisti: (v: number) => void, parent: Element = this.kok) {
    const id = this.kimlik('k');
    const kutu = el('div', { class: 'ks-kaydirici' }, '', parent);
    const lab = el('label', { for: id }, '', kutu);
    el('span', {}, etiket, lab);
    const cikti = el('output', { for: id }, bicim(deger), lab);
    const girdi = el('input', { id, type: 'range', min: String(min), max: String(max), step: String(adim), value: String(deger) }, '', kutu) as HTMLInputElement;
    girdi.addEventListener('input', () => { const v = Number(girdi.value); cikti.textContent = bicim(v); degisti(v); });
    return girdi;
  }

  /** Büyük rakamlı okuma şeridi; dönen fonksiyon değerleri günceller. */
  protected okumalar(adlar: string[], parent: Element = this.kok) {
    const dl = el('dl', { class: 'ks-okuma', 'aria-live': 'polite' }, '', parent);
    const dd = adlar.map(ad => { const d = el('div', {}, '', dl); el('dt', {}, ad, d); return el('dd', {}, '', d); });
    return (degerler: string[]) => degerler.forEach((v, i) => { if (dd[i].textContent !== v) dd[i].textContent = v; });
  }

  protected dugme(ad: string, tik: () => void, parent: Element = this.kok, sinif = 'ks-dugme') {
    const b = el('button', { type: 'button', class: sinif }, ad, parent);
    b.addEventListener('click', tik);
    return b;
  }
}
