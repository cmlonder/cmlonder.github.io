/**
 * F13 çok kollu haydut. Gizli satın alma oranları olan kollar (paket ya da
 * fiyat), 1000 ziyaretçi. Her politika aynı ziyaretçi akışını görür (ortak
 * rastgele sayılar), fark yalnızca kol seçiminden gelir. Grafik "kaçırılan
 * gelir": en iyi kolu baştan bilseydin kazanacağın ile kazandığın arasındaki fark.
 *
 * Varyantlar: ab (A/B testi ve haydut), algoritma (naive, ε, UCB, Thompson),
 * baglam (bağlamsal haydut), fiyat (fiyat kolları ve sabit fiyat),
 * degisen (tercih değişince ε=0 takılır).
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu, para } from './ortak';
import { ikon } from './belgeler';

type Pol = 'ab' | 'greedy' | 'egreedy' | 'ucb' | 'thompson' | 'sabit' | 'tek' | 'baglamsal';
type Ortam = { kollar: { ad: string; ikonAd: string }[]; p: (t: number, c: number) => number[]; r: number[]; baglam?: string[] };
type Iz = { sec: Int8Array; ok: Uint8Array; pisman: Float64Array; gelir: Float64Array };

const N = 1000;

function gauss(r: () => number) { return Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r()); }
function gamma(r: () => number, a: number): number {
  if (a < 1) return gamma(r, a + 1) * Math.pow(r() || 1e-9, 1 / a);
  const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number, v: number;
    do { x = gauss(r); v = 1 + c * x; } while (v <= 0);
    v = v * v * v;
    const u = r();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}
const betaOrnek = (r: () => number, a: number, b: number) => { const x = gamma(r, a); return x / (x + gamma(r, b)); };

function lnBeta(a: number, b: number) {
  const lg = (z: number) => { // Stirling yeterli: a, b >= 1
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
    let s = 1.000000000190015; for (const k of c) s += k / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  };
  return lg(a) + lg(b) - lg(a + b);
}

const ORTAM: Record<string, Ortam> = {
  paket: {
    kollar: [{ ad: 'Bagajlı', ikonAd: 'bavul' }, { ad: 'Koltuk + yemek', ikonAd: 'koltuk' }, { ad: 'Esnek', ikonAd: 'degis' }],
    p: () => [0.05, 0.07, 0.1], r: [40, 40, 45],
  },
  fiyat: {
    kollar: [{ ad: '20 $', ikonAd: 'bavul' }, { ad: '25 $', ikonAd: 'bavul' }, { ad: '30 $', ikonAd: 'bavul' }, { ad: '40 $', ikonAd: 'bavul' }],
    p: () => [0.3, 0.25, 0.23, 0.12], r: [20, 25, 30, 40],
  },
  baglam: {
    kollar: [{ ad: 'Esnek + lounge', ikonAd: 'fincan' }, { ad: 'Bagaj + koltuk', ikonAd: 'bavul' }, { ad: 'Wi-Fi', ikonAd: 'wifi' }],
    p: (_t, c) => c === 0 ? [0.14, 0.04, 0.08] : [0.03, 0.12, 0.05], r: [45, 40, 20],
    baglam: ['İş', 'Tatil'],
  },
  degisen: {
    kollar: [{ ad: 'Koltuk', ikonAd: 'koltuk' }, { ad: 'Bagaj', ikonAd: 'bavul' }, { ad: 'Wi-Fi', ikonAd: 'wifi' }],
    p: t => t < N / 2 ? [0.12, 0.06, 0.05] : [0.04, 0.13, 0.05], r: [30, 30, 30],
  },
};

const POL_AD: Record<Pol, string> = {
  ab: 'A/B testi', greedy: 'Naive (ε = 0)', egreedy: 'ε-greedy', ucb: 'UCB', thompson: 'Thompson',
  sabit: 'Sabit 25 $', tek: 'Tek haydut', baglamsal: 'Bağlamsal haydut',
};
const POL_SINIF: Record<Pol, string> = {
  ab: 'k-hat', greedy: 'k-soluk', egreedy: 'k-isaret', ucb: 'k-hat', thompson: 'k-vurgu', sabit: 'k-hat', tek: 'k-isaret', baglamsal: 'k-vurgu',
};
const LEJANT: Record<string, string> = { 'k-hat': 'l-onayli', 'k-soluk': 'l-ns', 'k-isaret': 'l-gs', 'k-vurgu': 'l-db' };

function simule(o: Ortam, pol: Pol, tohum: number, eps: number, unut: boolean): Iz {
  const cevre = tohumlu(tohum), karar = tohumlu(tohum * 31 + pol.length * 7 + 1);
  const K = o.kollar.length, C = o.baglam ? 2 : 1;
  const ayri = pol === 'baglamsal';
  const n = Array.from({ length: C }, () => new Array(K).fill(0));
  const s = Array.from({ length: C }, () => new Array(K).fill(0));
  const q = Array.from({ length: C }, () => new Array(K).fill(0));
  const rMax = Math.max(...o.r);
  const iz: Iz = { sec: new Int8Array(N), ok: new Uint8Array(N), pisman: new Float64Array(N), gelir: new Float64Array(N) };
  let pis = 0, gel = 0, abKazanan = -1;
  const ort = (c: number, k: number) => unut ? q[c][k] : (n[c][k] ? s[c][k] / n[c][k] : 0);
  const enIyi = (c: number) => { let b = 0; for (let k = 1; k < K; k++) if (ort(c, k) * o.r[k] > ort(c, b) * o.r[b]) b = k; return b; };
  for (let t = 0; t < N; t++) {
    const u = cevre(), cu = cevre();
    const c = o.baglam ? (cu < 0.4 ? 0 : 1) : 0;
    const cs = ayri ? c : 0;
    const p = o.p(t, c);
    let k = 0;
    const toplam = n[cs].reduce((a, b) => a + b, 0);
    if (pol === 'sabit') k = 1;
    else if (pol === 'ab') {
      if (t < N / 2) k = t % K;
      else { if (abKazanan < 0) abKazanan = enIyi(0); k = abKazanan; }
    } else if (toplam < K && pol !== 'thompson' && pol !== 'tek' && pol !== 'baglamsal') k = toplam;
    else if (pol === 'greedy') k = enIyi(cs);
    else if (pol === 'egreedy') k = karar() < eps ? Math.floor(karar() * K) : enIyi(cs);
    else if (pol === 'ucb') {
      let b = -1;
      for (let j = 0; j < K; j++) {
        const v = ort(cs, j) * o.r[j] / rMax + Math.sqrt(2 * Math.log(toplam + 1) / n[cs][j]) * 0.35;
        if (v > b) { b = v; k = j; }
      }
    } else {
      let b = -1;
      for (let j = 0; j < K; j++) { const v = betaOrnek(karar, 1 + s[cs][j], 1 + n[cs][j] - s[cs][j]) * o.r[j]; if (v > b) { b = v; k = j; } }
    }
    const x = u < p[k] ? 1 : 0;
    n[cs][k]++; s[cs][k] += x; q[cs][k] += 0.04 * (x - q[cs][k]);
    const ev = p.map((pp, j) => pp * o.r[j]);
    pis += Math.max(...ev) - ev[k]; gel += x * o.r[k];
    iz.sec[t] = k; iz.ok[t] = x | (c << 1); iz.pisman[t] = pis; iz.gelir[t] = gel;
  }
  return iz;
}

class Haydut extends Sahne {
  private varyant = 'ab';
  private o!: Ortam;
  private tohum = 3;
  private eps = 0.1;
  private odak: Pol = 'thompson';
  private baglam = 0;
  private izler = new Map<Pol, Iz>();
  private t = 0; private sonCek = 0;
  private g!: ReturnType<typeof grafik>;
  private kartlar: { kok: HTMLElement; mini: SVGSVGElement; pay: HTMLElement; sayi: HTMLElement; tahmin: HTMLElement }[] = [];
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;
  private lejant!: HTMLUListElement;
  private oynatB!: HTMLButtonElement;

  private politikalar(): Pol[] {
    switch (this.varyant) {
      case 'algoritma': return ['greedy', 'egreedy', 'ucb', 'thompson'];
      case 'baglam': return ['tek', 'baglamsal'];
      case 'fiyat': return ['sabit', 'thompson'];
      case 'degisen': return ['greedy', 'egreedy'];
      default: return ['ab', 'thompson'];
    }
  }

  protected kur() {
    this.varyant = this.getAttribute('varyant') ?? 'ab';
    this.tohum = sayiNit(this, 'tohum', 3);
    this.o = ORTAM[this.varyant === 'fiyat' ? 'fiyat' : this.varyant === 'baglam' ? 'baglam' : this.varyant === 'degisen' ? 'degisen' : 'paket'];
    this.odak = this.politikalar()[this.politikalar().length - 1];
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    if (this.varyant === 'algoritma') {
      this.secim<Pol>('Kartlarda gösterilen algoritma', [['greedy', 'Naive'], ['egreedy', 'ε-greedy'], ['ucb', 'UCB'], ['thompson', 'Thompson']], this.odak, v => { this.odak = v; this.ciz(); }, k);
    }
    if (this.varyant === 'algoritma' || this.varyant === 'degisen') {
      this.kaydirici('Keşif payı ε', 0, 0.4, 0.01, this.eps, v => `%${Math.round(v * 100)}`, v => { this.eps = v; this.hesapla(); this.oynat(); }, k);
    }
    if (this.varyant === 'baglam') {
      this.secim<string>('Bağlam', [['0', 'İş yolcusu'], ['1', 'Tatil yolcusu']], '0', v => { this.baglam = Number(v); this.ciz(); }, k);
    }
    this.oynatB = this.dugme('Yeni 1000 ziyaretçi', () => { this.tohum++; this.hesapla(); this.oynat(); }, k, 'ks-dugme ks-birincil');

    const kollar = el('div', { class: 'kh-kollar' }, '', this.kok);
    this.o.kollar.forEach(kol => {
      const kart = el('div', { class: 'kh-kol' }, '', kollar);
      const ust = el('div', { class: 'kh-ust' }, '', kart);
      ust.append(ikon(kol.ikonAd));
      el('b', {}, kol.ad, ust);
      const kolu = svg('svg', { class: 'kh-kolu', viewBox: '0 0 16 40', 'aria-hidden': 'true' }, ust);
      svg('line', { x1: 8, y1: 34, x2: 8, y2: 8, class: 'k-hat' }, kolu);
      svg('circle', { cx: 8, cy: 7, r: 5, class: 'k-dolu-vurgu' }, kolu);
      const mini = svg('svg', { viewBox: '0 0 160 44', class: 'kh-mini', 'aria-hidden': 'true' }, kart);
      const tahmin = el('small', { class: 'kh-tahmin' }, '', kart);
      const payK = el('div', { class: 'kh-pay' }, '', kart);
      const pay = el('i', {}, '', payK);
      const sayi = el('b', {}, '', payK);
      this.kartlar.push({ kok: kart, mini, pay, sayi, tahmin });
    });
    this.g = grafik(this.kok, { h: 230, etiket: 'Politikaların biriken kaçırılan geliri' });
    this.lejant = el('ul', { class: 'ks-lejant' }, '', this.kok);
    this.oku = this.okumalar(['Ziyaretçi', 'Satış', 'Kaçırılan gelir', 'En iyi kola giden']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.hesapla();
    this.ciz();
  }

  protected girdi() { if (this.t < N) this.oynat(); }

  private hesapla() {
    this.izler.clear();
    for (const p of this.politikalar()) this.izler.set(p, simule(this.o, p, this.tohum, p === 'greedy' ? 0 : this.eps, this.varyant === 'degisen'));
    this.lejant.replaceChildren();
    for (const p of this.politikalar()) {
      const li = el('li', {}, '', this.lejant);
      el('i', { class: LEJANT[POL_SINIF[p]] }, '', li);
      li.append(p === 'egreedy' ? `ε-greedy (%${Math.round(this.eps * 100)})` : POL_AD[p]);
    }
  }

  private oynat() {
    this.t = 0; this.sonCek = 0;
    this.dongu(dt => {
      this.t = Math.min(N, this.t + dt * 150);
      this.ciz();
      return this.t < N;
    });
  }

  private ciz() {
    const t = Math.max(1, Math.floor(this.t));
    const pols = this.politikalar();
    const iz = this.izler.get(this.odak)!;
    const K = this.o.kollar.length;
    const ust = Math.max(...pols.map(p => this.izler.get(p)!.pisman[N - 1]), 50);
    const g = this.g;
    g.olcek(0, N, 0, ust * 1.08, 'ziyaretçi', 'kaçırılan gelir', undefined, n => `${Math.round(n)}$`, 4);
    g.katman.replaceChildren();
    if (this.varyant === 'ab') g.dikey(N / 2, 'k-soluk', 'test bitti');
    if (this.varyant === 'degisen') g.dikey(N / 2, 'k-soluk', 'tercih değişti');
    for (const p of pols) {
      const z = this.izler.get(p)!, nokta: [number, number][] = [[0, 0]];
      for (let i = 9; i < t; i += 10) nokta.push([i + 1, z.pisman[i]]);
      nokta.push([t, z.pisman[t - 1]]);
      const yol = g.yol(nokta, POL_SINIF[p]);
      if (p === this.odak) yol.style.strokeWidth = '4';
      svg('circle', { cx: g.x(t), cy: g.y(z.pisman[t - 1]), r: 5, class: POL_SINIF[p] === 'k-vurgu' ? 'k-dolu-vurgu' : POL_SINIF[p] === 'k-isaret' ? 'k-dolu-isaret' : 'k-dolu-metin' }, g.katman);
    }
    // Kartlar: odaktaki politikanın kollara bakışı, gösterilen bağlamda.
    const n = new Array(K).fill(0), s = new Array(K).fill(0);
    let satis = 0;
    for (let i = 0; i < t; i++) {
      const c = iz.ok[i] >> 1, ok = iz.ok[i] & 1;
      satis += ok;
      if (this.o.baglam && c !== this.baglam) continue;
      n[iz.sec[i]]++; s[iz.sec[i]] += ok;
    }
    const top = n.reduce((a, b) => a + b, 0) || 1;
    const p0 = this.o.p(Math.min(t, N - 1), this.baglam);
    const ev = p0.map((p, j) => p * this.o.r[j]);
    const best = ev.indexOf(Math.max(...ev));
    const bitti = t >= N;
    const xMax = Math.max(...p0) * 1.8;
    this.kartlar.forEach((kart, j) => {
      kart.pay.style.transform = `scaleX(${n[j] / top})`;
      kart.sayi.textContent = `${n[j]} kişi · ${s[j]} satış`;
      const a = 1 + s[j], b = 1 + n[j] - s[j], ort = s[j] / (n[j] || 1);
      const m = kart.mini; m.replaceChildren();
      svg('line', { x1: 0, x2: 160, y1: 40, y2: 40, class: 'k-cizgi' }, m);
      const X = (v: number) => Math.min(160, v / xMax * 160);
      if (this.odak === 'thompson' || this.odak === 'baglamsal' || this.odak === 'tek') {
        const yog: number[] = [];
        for (let i = 0; i <= 60; i++) {
          const v = (i + 0.5) / 60 * xMax;
          yog.push(Math.exp((a - 1) * Math.log(v) + (b - 1) * Math.log(1 - v) - lnBeta(a, b)));
        }
        const yMax = Math.max(...yog, 1e-9);
        const d = yog.map((y, i) => `${i ? 'L' : 'M'}${X((i + 0.5) / 60 * xMax).toFixed(1)} ${(40 - y / yMax * 34).toFixed(1)}`).join(' ');
        svg('path', { d: `${d} L160 40 L0 40 Z`, class: 'k-alan-vurgu' }, m);
        svg('path', { d, class: 'k-vurgu' }, m).style.strokeWidth = '2';
        kart.tahmin.textContent = `inanç: Beta(${a}, ${b})`;
      } else {
        const gen = this.odak === 'ucb' ? Math.sqrt(2 * Math.log(top + 1) / (n[j] || 1)) * 0.35 * Math.max(...this.o.r) / this.o.r[j] : 0;
        if (gen) svg('line', { x1: X(Math.max(0, ort - gen)), x2: X(ort + gen), y1: 22, y2: 22, class: 'k-isaret' }, m);
        svg('circle', { cx: X(ort), cy: 22, r: 6, class: 'k-dolu-metin' }, m);
        kart.tahmin.textContent = `tahmin %${(ort * 100).toFixed(1)}${gen ? ` ± ${(gen * 100).toFixed(1)}` : ''}`;
      }
      if (bitti) {
        svg('line', { x1: X(p0[j]), x2: X(p0[j]), y1: 2, y2: 40, class: 'k-soluk' }, m);
        svg('text', { x: Math.min(X(p0[j]) + 3, 120), y: 12, class: 'k-kucuk' }, m).textContent = `gerçek %${Math.round(p0[j] * 100)}`;
      }
      kart.kok.toggleAttribute('data-en-iyi', bitti && j === best);
    });
    // Kol çekme dokunuşu: o an seçilen kolun kolu iner, en fazla 5 kez/sn.
    if (!bitti && this.t - this.sonCek > 30) {
      this.sonCek = this.t;
      const kk = this.kartlar[iz.sec[t - 1]].kok;
      kk.removeAttribute('data-cek'); void kk.offsetWidth; kk.setAttribute('data-cek', '');
    }
    const z = iz;
    const enIyiPay = n[best] / top;
    this.oku([`${t}`, `${satis}`, para(z.pisman[t - 1]), `%${Math.round(enIyiPay * 100)}`]);
    this.metin.textContent = this.yorum(bitti);
  }

  private yorum(bitti: boolean) {
    const pis = (p: Pol) => this.izler.get(p)!.pisman[N - 1];
    if (!bitti) return 'Ziyaretçiler geliyor. Her ziyaretçide politika bir kol seçiyor; kolun gizli satın alma oranı sonucu belirliyor.';
    switch (this.varyant) {
      case 'algoritma': {
        const sira = this.politikalar().sort((a, b) => pis(a) - pis(b));
        return `Bu tohumda en az kaçıran ${POL_AD[sira[0]]} (${para(pis(sira[0]))}), en çok kaçıran ${POL_AD[sira[3]]} (${para(pis(sira[3]))}). Naive yöntem ilk şanslı kola yapışabiliyor; tohumu değiştirince bunu görürsün.`;
      }
      case 'baglam': return `Tek haydut iş ve tatil yolcusunu aynı kefeye koyduğu için ortalama bir kazanana yakınsadı ve ${para(pis('tek'))} kaçırdı. Bağlamsal haydut iki segmentte iki ayrı kazanan buldu: ${para(pis('baglamsal'))}. Bağlam düğmesiyle kartlardaki kazananın yer değiştirdiğine bak.`;
      case 'fiyat': return `Sabit 25 $ politikası her ziyaretçide aynı kayıpla devam ediyor (${para(pis('sabit'))}). Haydut dört fiyatı deneyip 30 $ civarına yakınsadı, bedeli ${para(pis('thompson'))}.`;
      case 'degisen': return `Tercih ortada değişti. ε = 0 olan öğrenici bir daha keşfetmediği için eski kazananda kaldı (${para(pis('greedy'))}); ε-greedy ara ara denediği için yeni kazananı yakaladı (${para(pis('egreedy'))}).`;
      default: return `A/B testi 500 ziyaretçi boyunca trafiği eşit böldü ve kötü kollara da ödedi: ${para(pis('ab'))}. Haydut kazanmaya başlayan kola trafiği erkenden kaydırdı, bedeli ${para(pis('thompson'))}.`;
    }
  }
}

customElements.define('c-haydut', Haydut);
