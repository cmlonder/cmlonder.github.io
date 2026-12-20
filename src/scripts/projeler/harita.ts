/**
 * <c-harita>: Harita'nın çekirdek hamlesi. Kendi sınırından başlayıp rakibin
 * toprağına bir tümsek çiziyorsun, uçları birleştiren doğru şekli kapatıyor.
 * Para atılıyor: tura gelirse çizdiğin yer senin, yazı gelirse aynı şeklin
 * o doğruya göre aynası kadar toprağın rakibe geçiyor. Şans çizimin
 * büyüklüğüne bağlı (küçükte tura %65, büyükte %35), oyundaki kural gibi.
 * Harita hücrelerden oluşuyor; alan hesabı hücre saymak.
 */
import { EN } from './dil';

const S = 48, Y = 34;           // hücre ızgarası
const HAMLE = 5;                // oyuncu başına
const ondalik = (n: number) => (EN ? n.toFixed(1) : n.toFixed(1).replace('.', ','));
const yuzde = (n: string | number) => (EN ? `${n}%` : `%${n}`);
const renk = (ad: string) => getComputedStyle(document.documentElement).getPropertyValue(ad).trim();
type N = [number, number];

function icinde(p: N, poli: N[]) {
  let ic = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i], [xj, yj] = poli[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}

function aynala(p: N, a: N, b: N): N {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1);
  const q: N = [a[0] + t * dx, a[1] + t * dy];
  return [2 * q[0] - p[0], 2 * q[1] - p[1]];
}

class Harita extends HTMLElement {
  private sahip = new Uint8Array(S * Y);   // 1 sen, 2 rakip
  private iz: N[] = [];
  private ciziyor = false;
  private sira = 0;                         // yapılan hamle (ikisi birlikte)
  private kilit = false;
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="hr">
        <p class="hr-ust"><span data-pay></span><span data-hamle></span></p>
        <canvas role="img" aria-label="${EN ? 'Two countries on squared paper: you on the left, your rival on the right. Draw an arc from your border towards the rival.' : 'Kareli kâğıtta iki ülke: solda sen, sağda rakip. Kendi sınırından rakibe doğru bir yay çiz.'}"></canvas>
        <p class="hr-not" data-not aria-live="polite"></p>
        <button type="button" data-yeni hidden>${EN ? 'New map' : 'Yeni harita'}</button>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = { pay: q('pay'), hamle: q('hamle'), not: q('not'), yeni: q('yeni') };
    this.canvas = this.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.$.yeni.addEventListener('click', () => this.kur());
    this.canvas.addEventListener('pointerdown', (e) => this.bas(e));
    this.canvas.addEventListener('pointermove', (e) => this.surukle(e));
    this.canvas.addEventListener('pointerup', () => this.birak());
    this.canvas.addEventListener('pointercancel', () => { this.ciziyor = false; this.iz = []; this.ciz(); });
    new ResizeObserver(() => this.ciz()).observe(this.canvas);
    new MutationObserver(() => this.ciz()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    this.kur();
  }

  private kur() {
    // Dalgalı bir sınır: sol yarı sen, sağ yarı rakip.
    const faz = Math.random() * 6;
    for (let y = 0; y < Y; y++) {
      const sinir = S / 2 + Math.sin(y / 4 + faz) * 3 + Math.sin(y / 1.7 + faz * 2);
      for (let x = 0; x < S; x++) this.sahip[y * S + x] = x < sinir ? 1 : 2;
    }
    this.sira = 0;
    this.kilit = false;
    this.iz = [];
    this.$.yeni.hidden = true;
    this.$.not.textContent = EN ? 'Start from the thick border, draw an arc towards the rival and come back to the border.' : 'Kalın sınırdan başla, rakibe doğru bir yay çizip yine sınıra dön.';
    this.ciz();
  }

  private hucre(e: PointerEvent): N {
    const r = this.canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * Y];
  }

  private sahibi(p: N) {
    const x = Math.floor(p[0]), y = Math.floor(p[1]);
    return x < 0 || y < 0 || x >= S || y >= Y ? 0 : this.sahip[y * S + x];
  }

  /** Noktanın 1,5 hücre yakınında kendi toprağın var mı: sınırdan başlamış sayılır. */
  private sinirda(p: N, kim: number) {
    for (let dy = -1.5; dy <= 1.5; dy += .75) for (let dx = -1.5; dx <= 1.5; dx += .75) {
      if (this.sahibi([p[0] + dx, p[1] + dy]) === kim) return true;
    }
    return false;
  }

  private bas(e: PointerEvent) {
    if (this.kilit || this.sira >= HAMLE * 2) return;
    const p = this.hucre(e);
    if (!this.sinirda(p, 1)) { this.$.not.textContent = EN ? 'You have to start from the edge of your own land.' : 'Kendi topraklarının kenarından başlamalısın.'; return; }
    this.canvas.setPointerCapture(e.pointerId);
    this.ciziyor = true;
    this.iz = [p];
  }

  private surukle(e: PointerEvent) {
    if (!this.ciziyor) return;
    const p = this.hucre(e), son = this.iz[this.iz.length - 1];
    if (Math.hypot(p[0] - son[0], p[1] - son[1]) < .35) return;
    this.iz.push(p);
    const h = this.hesap(this.iz, 1);
    this.$.not.textContent = h.alan.length
      ? EN ? `Heads chance ${Math.round(h.sans * 100)}% · heads: +${ondalik(h.kazanc)}% · tails: −${ondalik(h.kayip)}%` : `Tura şansı %${Math.round(h.sans * 100)} · tura: +%${ondalik(h.kazanc)} · yazı: −%${ondalik(h.kayip)}`
      : (EN ? "Draw towards the rival's land." : 'Rakibin toprağına doğru çiz.');
    this.ciz();
  }

  private birak() {
    if (!this.ciziyor) return;
    this.ciziyor = false;
    const iz = this.iz;
    const h = this.hesap(iz, 1);
    if (iz.length < 4 || !h.alan.length || !this.sinirda(iz[iz.length - 1], 1)) {
      this.$.not.textContent = EN ? (h.alan.length ? 'The line has to end on your own border again.' : "Draw towards the rival's land.") : (h.alan.length ? 'Çizgi yine kendi sınırında bitmeli.' : 'Rakibin toprağına doğru çiz.');
      this.iz = [];
      this.ciz();
      return;
    }
    this.oyna(1, iz, () => this.rakip());
  }

  /** Şeklin kapladığı hücreler, aynası ve şans. kim: hamleyi yapan. */
  private hesap(iz: N[], kim: number) {
    const a = iz[0], b = iz[iz.length - 1];
    const alan: number[] = [], ayna: number[] = [];
    if (iz.length < 3) return { alan, ayna, sans: .5, kazanc: 0, kayip: 0 };
    for (let y = 0; y < Y; y++) for (let x = 0; x < S; x++) {
      const m: N = [x + .5, y + .5];
      if (!icinde(m, iz)) continue;
      const i = y * S + x;
      if (this.sahip[i] !== kim) alan.push(i);
      const [ax, ay] = aynala(m, a, b);
      const j = Math.floor(ay) * S + Math.floor(ax);
      if (ax >= 0 && ay >= 0 && ax < S && ay < Y && this.sahip[j] === kim) ayna.push(j);
    }
    const oran = alan.length / (S * Y);
    const sans = Math.max(.35, Math.min(.65, .65 - ((oran - .01) / .11) * .3));
    return { alan, ayna, sans, kazanc: (alan.length / (S * Y)) * 100, kayip: (ayna.length / (S * Y)) * 100 };
  }

  private oyna(kim: number, iz: N[], sonra: () => void) {
    this.kilit = true;
    this.iz = iz;
    const h = this.hesap(iz, kim);
    const tura = Math.random() < h.sans;
    this.$.not.textContent = EN ? `${kim === 1 ? 'You' : 'The rival'} drew, the coin is spinning…` : `${kim === 1 ? 'Sen' : 'Rakip'} çizdi, para dönüyor…`;
    this.ciz();
    const hiz = matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 900;
    setTimeout(() => {
      if (tura) for (const i of h.alan) this.sahip[i] = kim;
      else for (const i of h.ayna) this.sahip[i] = 3 - kim;
      this.sira++;
      this.$.not.textContent = EN
        ? (tura
          ? `Heads (${Math.round(h.sans * 100)}% chance): the drawn area goes to ${kim === 1 ? 'you' : 'the rival'}.`
          : `Tails (${Math.round(h.sans * 100)}% chance): land the size of the shape's mirror went to ${kim === 1 ? 'the rival' : 'you'}.`)
        : tura
        ? `Tura (şans %${Math.round(h.sans * 100)}): çizdiği yer ${kim === 1 ? 'senin' : 'rakibin'}.`
        : `Yazı (şans %${Math.round(h.sans * 100)}): şeklin aynası kadar toprak ${kim === 1 ? 'rakibe' : 'sana'} geçti.`;
      this.iz = [];
      this.ciz();
      setTimeout(sonra, hiz);
    }, hiz);
  }

  /** Rakip: sınırının rastgele bir yerinden sana doğru yarım daire çiziyor. */
  private rakip() {
    if (this.sira >= HAMLE * 2) return this.bitir();
    const sinir: N[] = [];
    for (let y = 2; y < Y - 2; y++) for (let x = 1; x < S; x++) {
      if (this.sahip[y * S + x] === 2 && this.sahip[y * S + x - 1] === 1) sinir.push([x, y + .5]);
    }
    if (!sinir.length) return this.bitir();
    const [cx, cy] = sinir[Math.floor(Math.random() * sinir.length)];
    const r = Math.random() < .4 ? 5 + Math.random() * 3 : 2.5 + Math.random() * 2;
    const iz: N[] = [];
    for (let k = 0; k <= 16; k++) {
      const t = -Math.PI / 2 + (Math.PI * k) / 16;
      iz.push([cx - Math.cos(t) * r * 1.1, cy + Math.sin(t) * r]);
    }
    this.oyna(2, iz, () => {
      this.kilit = false;
      if (this.sira >= HAMLE * 2) return this.bitir();
      this.$.not.textContent += EN ? ' Your turn.' : ' Sıra sende.';
      this.ciz();
    });
  }

  private bitir() {
    this.kilit = true;
    const sen = this.pay();
    this.$.not.textContent = EN
      ? (sen > 50 ? `Done, you won with ${sen.toFixed(0)}%.` : sen === 50 ? "Done, it's a tie." : `Done, the rival won with ${(100 - sen).toFixed(0)}%.`)
      : sen > 50 ? `Bitti, %${sen.toFixed(0)} ile kazandın.` : sen === 50 ? 'Bitti, berabere.' : `Bitti, rakip %${(100 - sen).toFixed(0)} ile kazandı.`;
    this.$.yeni.hidden = false;
    this.ciz();
  }

  private pay() {
    let n = 0;
    for (const s of this.sahip) if (s === 1) n++;
    return (n / (S * Y)) * 100;
  }

  private ciz() {
    const c = this.canvas, dpr = devicePixelRatio || 1;
    const w = c.clientWidth || 300, h = (w * Y) / S;
    c.style.height = `${h}px`;
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const x = this.ctx, k = (w / S) * dpr;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = renk('--c-surface');
    x.fillRect(0, 0, c.width, c.height);
    // kareli kâğıt
    x.strokeStyle = renk('--c-border');
    x.lineWidth = 1;
    x.beginPath();
    for (let i = 0; i <= S; i += 2) { x.moveTo(i * k, 0); x.lineTo(i * k, c.height); }
    for (let i = 0; i <= Y; i += 2) { x.moveTo(0, i * k); x.lineTo(c.width, i * k); }
    x.stroke();
    // ülkeler: boya kalemi tarama
    const renkler = ['', renk('--c-accent'), renk('--c-mark-ink')];
    for (const kim of [1, 2]) {
      x.save();
      x.beginPath();
      for (let i = 0; i < S * Y; i++) if (this.sahip[i] === kim) x.rect((i % S) * k, Math.floor(i / S) * k, k + .5, k + .5);
      x.clip();
      x.globalAlpha = .1;
      x.fillStyle = renkler[kim];
      x.fillRect(0, 0, c.width, c.height);
      x.globalAlpha = .45;
      x.strokeStyle = renkler[kim];
      x.lineWidth = dpr;
      x.beginPath();
      // ülkeler ters yönlere taranıyor; renk görmeyen de ayırt etsin
      for (let d = -c.height; d < c.width + c.height; d += 7 * dpr) {
        if (kim === 1) { x.moveTo(d, c.height); x.lineTo(d + c.height, 0); }
        else { x.moveTo(d, 0); x.lineTo(d + c.height, c.height); }
      }
      x.stroke();
      x.restore();
    }
    // sınır: komşu hücrenin sahibi farklıysa kalın çizgi
    x.strokeStyle = renk('--c-text');
    x.lineWidth = 2 * dpr;
    x.lineCap = 'round';
    x.beginPath();
    for (let y = 0; y < Y; y++) for (let i = 0; i < S; i++) {
      const s = this.sahip[y * S + i];
      if (i + 1 < S && this.sahip[y * S + i + 1] !== s) { x.moveTo((i + 1) * k, y * k); x.lineTo((i + 1) * k, (y + 1) * k); }
      if (y + 1 < Y && this.sahip[(y + 1) * S + i] !== s) { x.moveTo(i * k, (y + 1) * k); x.lineTo((i + 1) * k, (y + 1) * k); }
    }
    x.stroke();
    // çizim ve aynası
    if (this.iz.length > 1) {
      const a = this.iz[0], b = this.iz[this.iz.length - 1];
      x.setLineDash([4 * dpr, 4 * dpr]);
      x.lineWidth = 1.5 * dpr;
      x.strokeStyle = renk('--c-muted');
      x.beginPath();
      this.iz.forEach((p, i) => { const m = aynala(p, a, b); i ? x.lineTo(m[0] * k, m[1] * k) : x.moveTo(m[0] * k, m[1] * k); });
      x.stroke();
      x.setLineDash([]);
      x.lineWidth = 2.5 * dpr;
      x.strokeStyle = renk('--c-accent');
      x.beginPath();
      this.iz.forEach((p, i) => (i ? x.lineTo(p[0] * k, p[1] * k) : x.moveTo(p[0] * k, p[1] * k)));
      x.stroke();
    }
    const sen = this.pay();
    this.$.pay.innerHTML = `<b class="hr-sen">${EN ? 'You' : 'Sen'} ${yuzde(ondalik(sen))}</b> · <b class="hr-rakip">${EN ? 'Rival' : 'Rakip'} ${yuzde(ondalik(100 - sen))}</b>`;
    this.$.hamle.textContent = `${EN ? 'Move' : 'Hamle'} ${Math.min(HAMLE, Math.floor(this.sira / 2) + 1)} / ${HAMLE}`;
  }
}

customElements.define('c-harita', Harita);
export {};
