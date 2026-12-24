/**
 * Indie Oyun Bülteni'nin mini oyunu: <radar-oyun>.
 *
 * Bültenin piksel yaratığı (lib/radar.ts yaratikCiz) oyuncu oluyor.
 * Wishlist kalplerini topla, bug'lardan zıpla. Beş seviye, bir indie
 * oyunun yolculuğu: Prototip, Demo, Next Fest, Erken Erişim, Lansman.
 *
 * Kendiliğinden başlamaz; okur "Oyna"ya basınca canvas açılır. Ekrandan
 * çıkınca durur. Renkler CSS değişkenlerinden (tokens.css) okunur.
 * Kontrol: boşluk / yukarı ok / dokunma = zıpla (havada bir kez daha).
 */

import { dil, EN } from './projeler/dil';

type Hucre = { x: number; y: number; k: 'govde' | 'golge' | 'goz' };
type Nesne = { x: number; y: number; w: number; h: number; tur: 'bug' | 'kalp' | 'troll'; faz: number; alindi?: boolean };

const W = 600, H = 210, ZEMIN = 178, PX = 2.8;
const SEVIYELER = [
  { ad: dil('Prototip', 'Prototype'), hedef: 8 },
  { ad: 'Demo', hedef: 12 },
  { ad: 'Next Fest', hedef: 16 },
  { ad: dil('Erken Erişim', 'Early Access'), hedef: 20 },
  { ad: dil('Lansman', 'Launch'), hedef: 25 },
];
const BUG = ['..x....x..', '...x..x...', '..xxxxxx..', '.xx.xx.xx.', 'xxxxxxxxxx', 'x.xxxxxx.x', '..x....x..', '.x......x.'];
const KALP = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
const TROLL = ['..xxxx..', '.xxxxxx.', 'xx.xx.xx', 'xxxxxxxx', '.x.x.x.x'];

class RadarOyun extends HTMLElement {
  private cv!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private sprite: Hucre[] = [];
  private renk: Record<string, string> = {};
  private durum: 'bekliyor' | 'oynuyor' | 'ara' | 'bitti' | 'kazandi' = 'bekliyor';
  private seviye = 0;
  private toplanan = 0;
  private toplam = 0;
  private can = 3;
  private y = ZEMIN; private vy = 0; private ziplama = 0;
  private dokunulmaz = 0;
  private nesneler: Nesne[] = [];
  private sonrakiBug = 1; private sonrakiKalp = 0.5;
  private kayma = 0;
  private araSure = 0;
  private mesaj = '';
  private raf = 0; private onceki = 0; private biriken = 0;
  private gorunur = true;
  private daglar: number[] = [];
  private yildizlar: { x: number; y: number }[] = [];
  private tohum = 1;

  connectedCallback() {
    this.sprite = JSON.parse(this.dataset.sprite ?? '[]');
    for (const ch of this.dataset.ad ?? 'oyun') this.tohum = (this.tohum * 31 + ch.charCodeAt(0)) >>> 0;
    this.cv = this.querySelector('canvas')!;
    this.ctx = this.cv.getContext('2d')!;
    this.cv.width = W * 2; this.cv.height = H * 2;
    this.ctx.scale(2, 2);
    for (let i = 0; i < 40; i++) this.daglar.push(Math.round((ZEMIN - 30 - this.rnd() * 45) / 6) * 6);
    for (let i = 0; i < 40; i++) this.yildizlar.push({ x: this.rnd() * W, y: this.rnd() * (ZEMIN - 60) });

    this.querySelector('.oyna')?.addEventListener('click', (e) => { e.preventDefault(); this.basla(); });
    this.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); this.dokun(); });
    this.addEventListener('keydown', (e) => {
      if (this.durum === 'bekliyor') return;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'Enter') { e.preventDefault(); this.dokun(); }
      if (e.key === 'Escape') this.kapat();
    });
    new IntersectionObserver(([g]) => {
      this.gorunur = g.isIntersecting;
      if (this.gorunur && this.durum !== 'bekliyor') this.dongu();
    }).observe(this);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.renkleriOku());
    new MutationObserver(() => this.renkleriOku()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  private rnd() { this.tohum = (Math.imul(this.tohum, 1664525) + 1013904223) >>> 0; return this.tohum / 2 ** 32; }

  private renkleriOku() {
    const s = getComputedStyle(this);
    const al = (ad: string) => s.getPropertyValue(ad).trim();
    this.renk = { seri: al('--seri'), koyu: al('--radar-koyu'), koyu2: al('--radar-koyu-2'), acik: al('--radar-acik'), kalp: al('--c-s5'), dag: al('--c-s1'), golge: al('--c-s2') };
  }

  private basla() {
    this.renkleriOku();
    this.classList.add('acik');
    this.cv.focus({ preventScroll: true });
    this.seviye = 0; this.toplam = 0;
    this.seviyeKur();
    this.dongu();
  }

  private kapat() {
    this.durum = 'bekliyor';
    this.classList.remove('acik');
    cancelAnimationFrame(this.raf);
  }

  private seviyeKur() {
    this.toplanan = 0; this.can = 3; this.nesneler = [];
    this.y = ZEMIN; this.vy = 0; this.ziplama = 0; this.dokunulmaz = 0;
    this.sonrakiBug = 1.2; this.sonrakiKalp = 0.4;
    this.durum = 'ara'; this.araSure = 1.6;
    this.mesaj = `${dil('SEVİYE', 'LEVEL')} ${this.seviye + 1} · ${SEVIYELER[this.seviye].ad.toLocaleUpperCase(EN ? 'en-GB' : 'tr-TR')}`;
  }

  private dokun() {
    if (this.durum === 'oynuyor') {
      if (this.ziplama < 2) { this.vy = this.ziplama ? -520 : -640; this.ziplama++; }
    } else if (this.durum === 'bitti') {
      this.seviyeKur();
    } else if (this.durum === 'kazandi') {
      this.seviye = 0; this.toplam = 0; this.seviyeKur();
    } else if (this.durum === 'ara') {
      this.araSure = Math.min(this.araSure, 0.2);
    }
  }

  private dongu() {
    cancelAnimationFrame(this.raf);
    this.onceki = performance.now();
    const kare = (t: number) => {
      if (!this.gorunur || this.durum === 'bekliyor') return;
      this.biriken += Math.min(0.1, (t - this.onceki) / 1000);
      this.onceki = t;
      while (this.biriken >= 1 / 120) { this.adim(1 / 120); this.biriken -= 1 / 120; }
      this.ciz();
      this.raf = requestAnimationFrame(kare);
    };
    this.raf = requestAnimationFrame(kare);
  }

  private hiz() { return 190 + this.seviye * 38; }

  private adim(dt: number) {
    this.kayma += this.hiz() * dt * (this.durum === 'oynuyor' ? 1 : 0.25);
    if (this.durum === 'ara') {
      this.araSure -= dt;
      if (this.araSure <= 0) this.durum = 'oynuyor';
      return;
    }
    if (this.durum !== 'oynuyor') return;

    // Oyuncu.
    this.vy += 1900 * dt; this.y += this.vy * dt;
    if (this.y >= ZEMIN) { this.y = ZEMIN; this.vy = 0; this.ziplama = 0; }
    this.dokunulmaz = Math.max(0, this.dokunulmaz - dt);

    // Üretim.
    const sik = 1 + this.seviye * 0.18;
    this.sonrakiBug -= dt; this.sonrakiKalp -= dt;
    if (this.sonrakiBug <= 0) {
      const troll = this.seviye >= 2 && this.rnd() < 0.3;
      this.nesneler.push(troll
        ? { x: W + 10, y: ZEMIN - 62 - this.rnd() * 20, w: 8 * 3, h: 5 * 3, tur: 'troll', faz: this.rnd() * 6 }
        : { x: W + 10, y: ZEMIN - 8 * 2.6, w: 10 * 2.6, h: 8 * 2.6, tur: 'bug', faz: 0 });
      this.sonrakiBug = (1.3 + this.rnd() * 1.4) / sik;
    }
    if (this.sonrakiKalp <= 0) {
      this.nesneler.push({ x: W + 10, y: ZEMIN - 34 - this.rnd() * 70, w: 7 * 2.4, h: 6 * 2.4, tur: 'kalp', faz: this.rnd() * 6 });
      this.sonrakiKalp = 0.55 + this.rnd() * 0.8;
    }

    // Hareket ve çarpışma.
    const v = this.hiz();
    const oy = { x: 70, y: this.y - 12 * PX, w: 13 * PX, h: 12 * PX };
    for (const n of this.nesneler) {
      n.x -= (n.tur === 'troll' ? v * 1.25 : v) * dt;
      n.faz += dt * 4;
      if (n.alindi) continue;
      const ny = n.tur === 'bug' ? n.y : n.y + Math.sin(n.faz) * 6;
      const pay = 5;
      const temas = oy.x + pay < n.x + n.w && oy.x + oy.w - pay > n.x && oy.y + pay < ny + n.h && oy.y + oy.h - pay > ny;
      if (!temas) continue;
      if (n.tur === 'kalp') {
        n.alindi = true; this.toplanan++; this.toplam++;
        if (this.toplanan >= SEVIYELER[this.seviye].hedef) this.seviyeBitti();
      } else if (this.dokunulmaz <= 0) {
        n.alindi = true; this.can--; this.dokunulmaz = 1.2;
        if (this.can <= 0) {
          this.durum = 'bitti';
          this.mesaj = n.tur === 'bug' ? dil('BUG! LANSMAN ERTELENDİ', 'BUG! LAUNCH DELAYED') : dil('TROLL YORUMLAR KAZANDI', 'THE TROLLS WON');
        }
      }
    }
    this.nesneler = this.nesneler.filter((n) => n.x > -40 && !(n.alindi && n.tur === 'kalp'));
  }

  private seviyeBitti() {
    if (this.seviye === SEVIYELER.length - 1) {
      this.durum = 'kazandi';
      this.mesaj = dil('OYUN ÇIKTI!', 'GAME SHIPPED!');
      return;
    }
    this.seviye++;
    this.seviyeKur();
  }

  private bitmap(desen: string[], x: number, y: number, px: number, renk: string) {
    const c = this.ctx; c.fillStyle = renk;
    desen.forEach((satir, j) => [...satir].forEach((ch, i) => { if (ch === 'x') c.fillRect(Math.round(x + i * px), Math.round(y + j * px), Math.ceil(px), Math.ceil(px)); }));
  }

  private yazi(metin: string, x: number, y: number, boy: number, renk: string, hiza: CanvasTextAlign = 'left') {
    const c = this.ctx;
    c.font = `700 ${boy}px ui-monospace, 'SF Mono', Menlo, Consolas, monospace`;
    c.textAlign = hiza; c.fillStyle = renk; c.fillText(metin, x, y);
  }

  private ciz() {
    const c = this.ctx, R = this.renk;
    c.fillStyle = R.koyu; c.fillRect(0, 0, W, H);

    // Yıldızlar ve dağlar (paralaks).
    c.fillStyle = R.acik; c.globalAlpha = 0.6;
    for (const s of this.yildizlar) c.fillRect(Math.round((s.x - this.kayma * 0.05 + W * 10) % W), Math.round(s.y), 2, 2);
    c.globalAlpha = 0.5; c.fillStyle = R.dag;
    const dw = 24, ofs = (this.kayma * 0.3) % dw, bas = Math.floor(this.kayma * 0.3 / dw);
    for (let i = 0; i < W / dw + 2; i++) {
      const h = this.daglar[(bas + i) % this.daglar.length];
      c.fillRect(i * dw - ofs, h, dw, ZEMIN - h);
    }
    c.globalAlpha = 1;

    // Zemin.
    c.fillStyle = R.seri; c.fillRect(0, ZEMIN, W, H - ZEMIN);
    c.fillStyle = R.koyu; c.globalAlpha = 0.25;
    for (let x = -(this.kayma % 24); x < W; x += 24) c.fillRect(x, ZEMIN + 8, 10, 4);
    c.globalAlpha = 1;

    // Nesneler.
    for (const n of this.nesneler) {
      if (n.alindi) continue;
      if (n.tur === 'bug') this.bitmap(BUG, n.x, n.y, 2.6, R.golge);
      else if (n.tur === 'troll') this.bitmap(TROLL, n.x, n.y + Math.sin(n.faz) * 6, 3, R.acik);
      else this.bitmap(KALP, n.x, n.y + Math.sin(n.faz) * 6, 2.4, R.kalp);
    }

    // Oyuncu (dokunulmazken yanıp söner).
    if (this.dokunulmaz <= 0 || Math.floor(this.dokunulmaz * 10) % 2 === 0) {
      const oy = this.y - 12 * PX;
      for (const p of this.sprite) {
        c.fillStyle = p.k === 'goz' ? R.acik : p.k === 'golge' ? R.golge : R.seri;
        c.fillRect(Math.round(70 + p.x * PX), Math.round(oy + p.y * PX), Math.ceil(PX), Math.ceil(PX));
      }
    }

    // Gösterge.
    const sv = SEVIYELER[this.seviye];
    this.yazi(`${this.seviye + 1}/${SEVIYELER.length} ${sv.ad.toLocaleUpperCase('tr-TR')}`, 14, 22, 12, R.acik);
    this.bitmap(KALP, W - 118, 11, 1.8, R.kalp);
    this.yazi(`${this.toplanan}/${sv.hedef} wishlist`, W - 100, 22, 12, R.acik);
    for (let i = 0; i < 3; i++) { c.globalAlpha = i < this.can ? 1 : 0.2; this.bitmap(KALP, 14 + i * 18, 32, 1.6, R.seri); }
    c.globalAlpha = 1;
    // İlerleme çubuğu.
    c.fillStyle = R.koyu2; c.fillRect(14, 50, 120, 4);
    c.fillStyle = R.kalp; c.fillRect(14, 50, 120 * Math.min(1, this.toplanan / sv.hedef), 4);

    if (this.durum !== 'oynuyor') {
      c.fillStyle = R.koyu; c.globalAlpha = 0.72; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      this.yazi(this.mesaj, W / 2, H / 2 - 6, 22, R.acik, 'center');
      const alt = this.durum === 'ara' ? dil(`hedef ${sv.hedef} wishlist`, `goal: ${sv.hedef} wishlists`)
        : dil(`${this.toplam} wishlist toplandı`, `${this.toplam} wishlists collected`);
      this.yazi(alt, W / 2, H / 2 + 20, 12, R.seri, 'center');
    }
  }
}

customElements.define('radar-oyun', RadarOyun);
