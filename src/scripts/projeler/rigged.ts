/**
 * <c-rigged>: RIGGED'in tahmin turunun küçük bir kopyası. Düzenek donmuş
 * halde görünüyor, okur "çalışır" ya da "çalışmaz" diyor, sonra simülasyon
 * sabit adımlarla oynuyor. Fizik fizik.ts'de, burada yalnızca çizim ve düğmeler.
 */
import { dil } from './dil';
import { DUZENEKLER, DUNYA, ADIM, TOP_YARICAP, baslat, adim, kapDuvarlari, type Durum } from './fizik';

const T = dil({
  soru: 'Top kaba girer mi?', evet: 'Girer', hayir: 'Girmez', sonraki: 'Sıradaki düzenek →',
  duzenek: 'Düzenek', bildigin: 'Bildiğin', girdi: 'Top kaba girdi', kacti: 'Top kaçtı', bildin: 'bildin.', yanildin: 'yanıldın.',
  sn: 'saniye', adim: 'adım', bekliyor: (ad: string) => `${ad} düzeneği: top yukarıda, kap aşağıda. Henüz çalışmadı.`,
  calisti: (ad: string, g: boolean) => `${ad} düzeneği çalıştı: ${g ? 'top kaba girdi' : 'top kaçtı'}.`,
  ad: (a: string) => a,
}, {
  soru: 'Will the ball land in the cup?', evet: 'Yes', hayir: 'No', sonraki: 'Next contraption →',
  duzenek: 'Contraption', bildigin: 'Correct', girdi: 'The ball landed in the cup', kacti: 'The ball missed', bildin: 'you got it.', yanildin: 'you were wrong.',
  sn: 'seconds', adim: 'steps', bekliyor: (ad: string) => `${ad} contraption: ball at the top, cup at the bottom. Not run yet.`,
  calisti: (ad: string, g: boolean) => `${ad} contraption ran: ${g ? 'the ball landed in the cup' : 'the ball missed'}.`,
  ad: (a: string) => ({ Merdiven: 'Stairs', Tampon: 'Bumper', Atlama: 'Jump', Huni: 'Funnel' } as Record<string, string>)[a] ?? a,
});

const renk = (ad: string) => getComputedStyle(document.documentElement).getPropertyValue(ad).trim();

class Rigged extends HTMLElement {
  private sira = 0;
  private skor = 0;
  private tur = 0;
  private durum!: Durum;
  private iz: [number, number][] = [];
  private tahmin: boolean | null = null;
  private raf = 0;
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="rg">
        <p class="rg-ust"><span data-ad></span><span data-skor aria-live="polite"></span></p>
        <canvas role="img"></canvas>
        <p class="rg-soru" data-soru>${T.soru}</p>
        <div class="rg-dugmeler" data-dugmeler>
          <button type="button" data-evet>${T.evet}</button>
          <button type="button" data-hayir>${T.hayir}</button>
        </div>
        <p class="rg-sonuc" data-sonuc aria-live="polite" hidden></p>
        <button type="button" class="rg-sonraki" data-sonraki hidden>${T.sonraki}</button>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = { ad: q('ad'), skor: q('skor'), soru: q('soru'), dugmeler: q('dugmeler'), sonuc: q('sonuc'), sonraki: q('sonraki') };
    this.canvas = this.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    q('evet').addEventListener('click', () => this.oyna(true));
    q('hayir').addEventListener('click', () => this.oyna(false));
    this.$.sonraki.addEventListener('click', () => { this.sira = (this.sira + 1) % DUZENEKLER.length; this.kur(); });
    new ResizeObserver(() => this.ciz()).observe(this.canvas);
    new MutationObserver(() => this.ciz()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    this.kur();
  }

  disconnectedCallback() { cancelAnimationFrame(this.raf); }

  private get d() { return DUZENEKLER[this.sira]; }

  private kur() {
    cancelAnimationFrame(this.raf);
    this.durum = baslat(this.d);
    this.iz = [];
    this.tahmin = null;
    this.$.ad.textContent = `${T.duzenek} ${this.sira + 1}/${DUZENEKLER.length} · ${T.ad(this.d.ad)}`;
    this.$.skor.textContent = this.tur ? `${T.bildigin}: ${this.skor}/${this.tur}` : '';
    this.$.dugmeler.hidden = false;
    this.$.soru.hidden = false;
    this.$.sonuc.hidden = true;
    this.$.sonraki.hidden = true;
    this.canvas.setAttribute('aria-label', T.bekliyor(T.ad(this.d.ad)));
    this.ciz();
  }

  private oyna(evet: boolean) {
    this.tahmin = evet;
    this.$.dugmeler.hidden = true;
    this.$.soru.hidden = true;
    const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (azHareket) {
      while (!this.durum.bitti) { this.durum = adim(this.d, this.durum); this.iz.push([this.durum.x, this.durum.y]); }
      this.bitir();
      return;
    }
    let birikim = 0, son = performance.now();
    const kare = (t: number) => {
      birikim += Math.min(0.1, (t - son) / 1000); son = t;
      while (birikim >= ADIM && !this.durum.bitti) {
        this.durum = adim(this.d, this.durum);
        this.iz.push([this.durum.x, this.durum.y]);
        birikim -= ADIM;
      }
      this.ciz();
      if (this.durum.bitti) this.bitir(); else this.raf = requestAnimationFrame(kare);
    };
    this.raf = requestAnimationFrame(kare);
  }

  private bitir() {
    const girdi = this.durum.bitti === 'girdi';
    const bildi = girdi === this.tahmin;
    this.tur++; if (bildi) this.skor++;
    this.$.sonuc.textContent = `${girdi ? T.girdi : T.kacti}, ${bildi ? T.bildin : T.yanildin} ${this.durum.t.toFixed(2)} ${T.sn}, ${Math.round(this.durum.t / ADIM)} ${T.adim}.`;
    this.$.sonuc.dataset.bildi = String(bildi);
    this.$.sonuc.hidden = false;
    this.$.sonraki.hidden = false;
    this.$.skor.textContent = `${T.bildigin}: ${this.skor}/${this.tur}`;
    this.canvas.setAttribute('aria-label', T.calisti(T.ad(this.d.ad), girdi));
    this.ciz();
  }

  private ciz() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = this.canvas.clientWidth || 600, H = W * (DUNYA.h / DUNYA.w);
    this.canvas.style.height = H + 'px';
    this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
    const c = this.ctx, k = (W / DUNYA.w) * dpr;
    c.setTransform(k, 0, 0, k, 0, 0);
    const p = { bg: renk('--c-surface'), text: renk('--c-text'), muted: renk('--c-muted'), border: renk('--c-border'), accent: renk('--c-accent'), mark: renk('--c-mark') };
    c.fillStyle = p.bg; c.fillRect(0, 0, DUNYA.w, DUNYA.h);
    // Ölçekli kâğıt: hafif nokta ızgarası
    c.fillStyle = p.border;
    for (let x = 15; x < DUNYA.w; x += 30) for (let y = 15; y < DUNYA.h; y += 30) c.fillRect(x - 1, y - 1, 2, 2);

    c.lineCap = 'round';
    c.strokeStyle = p.text; c.lineWidth = 6;
    for (const s of this.d.rampalar) { c.beginPath(); c.moveTo(...s.a); c.lineTo(...s.b); c.stroke(); }
    c.strokeStyle = p.mark; c.lineWidth = 5;
    c.beginPath();
    const kap = kapDuvarlari(this.d.hedef);
    c.moveTo(...kap[0].a); for (const s of kap) c.lineTo(...s.b); c.stroke();
    c.fillStyle = p.accent;
    for (const t of this.d.tamponlar) {
      c.beginPath(); c.arc(t.x, t.y, t.r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = p.bg; c.lineWidth = 2; c.beginPath(); c.arc(t.x, t.y, t.r * 0.55, 0, Math.PI * 2); c.stroke();
    }
    // İz
    c.fillStyle = p.muted;
    this.iz.forEach(([x, y], i) => { if (i % 3 === 0) { c.globalAlpha = 0.15 + 0.5 * (i / this.iz.length); c.beginPath(); c.arc(x, y, 2, 0, Math.PI * 2); c.fill(); } });
    c.globalAlpha = 1;
    c.fillStyle = p.accent;
    c.beginPath(); c.arc(this.durum.x, this.durum.y, TOP_YARICAP, 0, Math.PI * 2); c.fill();
    if (this.tahmin === null) {
      // Donmuş hal: topun gideceği ilk yön
      c.strokeStyle = p.accent; c.lineWidth = 2; c.setLineDash([4, 5]);
      const yon = this.durum.vx < 0 ? -1 : 1;
      c.beginPath(); c.moveTo(this.durum.x + 12 * yon, this.durum.y); c.lineTo(this.durum.x + 34 * yon, this.durum.y + 10); c.stroke();
      c.setLineDash([]);
    }
  }
}

customElements.define('c-rigged', Rigged);
