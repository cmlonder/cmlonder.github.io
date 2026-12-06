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
  private sahnelendi = false;
  private gozcu?: IntersectionObserver;
  private raf = 0;

  connectedCallback() {
    // Kitap akışı (book-flow.ts) her slayt değişiminde bölümleri yeniden
    // `append` ediyor: eleman sökülüp geri takılıyor. Kurulum bir kez, gözcü
    // her bağlanışta yeniden; yoksa ilk taşımadan sonra sahne hiç başlamaz.
    if (!this.kuruldu) {
      this.kuruldu = true;
      this.replaceChildren();
      this.kok = el('div', { class: 'ks-kok', role: 'group', 'aria-label': this.getAttribute('description') ?? '' }, '', this);
      this.kur();
    }
    this.gozcu?.disconnect();
    this.gorunur = false;
    this.gozcu = new IntersectionObserver(([g]) => {
      const once = this.gorunur;
      this.gorunur = g.isIntersecting;
      if (this.gorunur && !once) {
        if (!this.sahnelendi) { this.sahnelendi = true; this.sahneyeGir(); }
        this.girdi();
      }
      if (!this.gorunur) this.durdur();
    }, { threshold: 0.25 });
    this.gozcu.observe(this);
  }

  disconnectedCallback() { this.gozcu?.disconnect(); this.durdur(); }

  /**
   * İlk görünüşte bütün sahneler için ortak giriş. Sahne sayfa yüklenirken
   * ekran dışında kuruluyor; CSS ile yazılmış açılış animasyonları okur oraya
   * varmadan bitiyordu. Bitmiş olanlar baştan oynar, çizimin parçaları da sırayla
   * belirir (yalnızca opacity, Web Animations; mevcut CSS animasyonunu ezmez).
   */
  private sahneyeGir() {
    if (azHareket() || !this.kok.animate) return;
    for (const a of this.kok.getAnimations({ subtree: true })) {
      if (a.playState === 'finished') { a.currentTime = 0; a.play(); }
    }
    const bloklar = [...this.kok.children].filter(c => c.tagName.toLowerCase() !== 'svg');
    bloklar.forEach((b, i) => b.animate(
      [{ opacity: 0, transform: 'translateY(6px)', offset: 0 }],
      { duration: 420, delay: 60 * i, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' },
    ));
    for (const s of this.kok.querySelectorAll<SVGSVGElement>('svg')) {
      if (s.getBoundingClientRect().width < 80 || s.parentElement?.closest('svg')) continue;
      let parca = [...s.children].filter(c => !/^(defs|style|title|desc)$/i.test(c.tagName));
      if (parca.length < 6) parca = parca.flatMap(c => c.tagName.toLowerCase() === 'g' && c.children.length ? [...c.children] : [c]);
      parca = parca.slice(0, 90);
      const ara = Math.min(28, 760 / Math.max(parca.length, 1));
      parca.forEach((p, i) => p.animate(
        [{ opacity: 0, offset: 0 }],
        { duration: 360, delay: 120 + ara * i, easing: 'ease-out', fill: 'backwards' },
      ));
    }
  }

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

/** Nitelikten sayı oku. */
export const sayiNit = (e: Element, ad: string, v: number) => {
  const n = Number(e.getAttribute(ad));
  return Number.isFinite(n) && e.hasAttribute(ad) ? n : v;
};

/**
 * Basit eksenli çizim alanı. Ölçek değişince `olcek()` yeniden çağrılır,
 * çizimler `katman` içine her seferinde baştan basılır.
 */
export function grafik(parent: Element, o: { w?: number; h?: number; sol?: number; alt?: number; etiket?: string }) {
  const W = o.w ?? 620, H = o.h ?? 260, L = o.sol ?? 52, B = o.alt ?? 30, T = 14, R = 14;
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': o.etiket ?? '' }, parent);
  const eksen = svg('g', {}, s);
  const katman = svg('g', {}, s);
  const ust = svg('g', {}, s);
  let x0 = 0, x1 = 1, y0 = 0, y1 = 1;
  const g = {
    svg: s, katman, ust, W, H, L, B, T, R,
    x: (v: number) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - R),
    y: (v: number) => H - B - ((v - y0) / (y1 - y0 || 1)) * (H - B - T),
    olcek(ax0: number, ax1: number, ay0: number, ay1: number, xAd = '', yAd = '', xBicim = (n: number) => String(Math.round(n)), yBicim = (n: number) => String(Math.round(n)), adim = 5) {
      x0 = ax0; x1 = ax1; y0 = ay0; y1 = ay1;
      eksen.replaceChildren();
      svg('path', { d: `M${L} ${T} V${H - B} H${W - R}`, class: 'k-cizgi' }, eksen);
      for (let i = 0; i <= adim; i++) {
        const xv = x0 + (x1 - x0) * i / adim, yv = y0 + (y1 - y0) * i / adim;
        svg('text', { x: g.x(xv), y: H - B + 16, 'text-anchor': 'middle', class: 'k-kucuk' }, eksen).textContent = xBicim(xv);
        if (i) {
          svg('text', { x: L - 6, y: g.y(yv) + 4, 'text-anchor': 'end', class: 'k-kucuk' }, eksen).textContent = yBicim(yv);
          svg('line', { x1: L, x2: W - R, y1: g.y(yv), y2: g.y(yv), class: 'k-cizgi' }, eksen).style.opacity = '.45';
        }
      }
      if (xAd) svg('text', { x: W - R, y: H - B - 6, 'text-anchor': 'end', class: 'k-kucuk' }, eksen).textContent = xAd;
      if (yAd) svg('text', { x: L + 6, y: T + 4, class: 'k-kucuk' }, eksen).textContent = yAd;
    },
    /** Nokta dizisinden yol. */
    yol(noktalar: [number, number][], sinif: string, kapali = false) {
      const d = noktalar.map(([a, b], i) => `${i ? 'L' : 'M'}${g.x(a).toFixed(1)} ${g.y(b).toFixed(1)}`).join(' ');
      const p = svg('path', { d: kapali ? `${d} L${g.x(noktalar[noktalar.length - 1][0])} ${g.y(y0)} L${g.x(noktalar[0][0])} ${g.y(y0)} Z` : d, class: sinif }, katman);
      return p;
    },
    dikey(xv: number, sinif = 'k-vurgu', yazi = '') {
      svg('line', { x1: g.x(xv), x2: g.x(xv), y1: T, y2: H - B, class: sinif }, katman);
      if (yazi) svg('text', { x: g.x(xv) + 5, y: T + 12, class: 'k-vurgu-yazi' }, katman).textContent = yazi;
    },
  };
  return g;
}

/** Standart normal birikimli dağılım (Abramowitz-Stegun). */
export function normCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
/** Standart normal ters dağılım (yaklaşık, Acklam'ın sadeleştirmesi). */
export function normInv(p: number) {
  let lo = -8, hi = 8;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (normCdf(m) < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
