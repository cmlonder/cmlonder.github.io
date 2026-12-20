/**
 * <c-quota>: quotaboard'un "ne zaman biter, ne zaman dolar" şeritleri ve
 * yedek zinciri. Saati ileri sarıyorsun; Geliştirici ajanı kendi modelinin
 * kotasını bu hızla harcıyor, kota bitince zincirdeki sıradaki yere geçiyor,
 * kendi kotası dolunca geri dönüyor. Başlangıç değerleri 7 Aralık gecesi
 * panodaki okumadan (Claude %60, Codex %62, Antigravity hesap1 %13).
 */
import { dil, EN } from './dil';
const T = dil({
  pencere: '5 saatlik pencere', haftalik: 'haftalık', hesap: 'hesap1 · haftalık',
  doldu: (a: string) => `${a} doldu`, dondu: 'Geliştirici kendi modeline döndü',
  bitti: (a: string, e: string | null) => `${a} bitti${e ? `, Geliştirici ${e} geçti` : ', yer kalmadı'}`,
  oynat: '▶ Oynat', durdur: '❚❚ Durdur', sar: 'Saati ileri sar', gelistirici: 'Geliştirici: ', kendi: 'kendi · ',
  simdi: 'şimdi', sa: (h: string) => `+${h.replace('.', ',')} sa`, ipucu: 'Saati ileri sar: kim ne zaman biter, ajan nereye geçer.',
}, {
  pencere: '5-hour window', haftalik: 'weekly', hesap: 'account 1 · weekly',
  doldu: (a: string) => `${a} refilled`, dondu: 'Developer went back to its own model',
  bitti: (a: string, e: string | null) => `${a} ran out${e ? `, Developer moved to ${e}` : ', nowhere left to go'}`,
  oynat: '▶ Play', durdur: '❚❚ Pause', sar: 'Move the clock forward', gelistirici: 'Developer: ', kendi: 'own · ',
  simdi: 'now', sa: (h: string) => `+${h} h`, ipucu: 'Move the clock forward: who runs out when, and where the agent goes.',
});

type Kota = { ad: string; e: string; alt: string; kalan: number; hiz: number; yenile: number; periyot: number };

const KOTALAR: Kota[] = [
  { ad: 'Claude', e: EN ? 'Claude' : "Claude'a", alt: T.pencere, kalan: 60, hiz: 22, yenile: 3.5, periyot: 5 },
  { ad: 'Codex', e: EN ? 'Codex' : "Codex'e", alt: T.haftalik, kalan: 62, hiz: 6, yenile: 130, periyot: 168 },
  { ad: 'Antigravity', e: EN ? 'Antigravity' : "Antigravity'ye", alt: T.hesap, kalan: 13, hiz: 5, yenile: 31, periyot: 168 },
];
const UFUK = 24;   // saat
const ADIM = .1;

type An = { saat: number; kalan: number[]; aktif: number; olay: string[] };

/** 0'dan h saatine kadar adım adım: kim harcıyor, kim boş, kim doldu. */
function simule(h: number): An {
  const kalan = KOTALAR.map((k) => k.kalan);
  const sonraki = KOTALAR.map((k) => k.yenile);
  let aktif = 0;
  const olay: string[] = [];
  const saat = (t: number) => {
    const d = new Date(2026, 11, 7, 1, 30); d.setMinutes(d.getMinutes() + Math.round(t * 60));
    return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };
  for (let t = 0; t < h - 1e-9; t += ADIM) {
    KOTALAR.forEach((k, i) => {
      if (t >= sonraki[i]) {
        kalan[i] = 100; sonraki[i] += k.periyot;
        olay.push(`${saat(t)} ${T.doldu(k.ad)}`);
      }
    });
    if (aktif !== 0 && kalan[0] > 20) { olay.push(`${saat(t)} ${T.dondu}`); aktif = 0; }
    kalan[aktif] = Math.max(0, kalan[aktif] - KOTALAR[aktif].hiz * ADIM);
    if (kalan[aktif] === 0) {
      const yeni = KOTALAR.findIndex((_, i) => i !== aktif && kalan[i] > 0);
      olay.push(`${saat(t)} ${T.bitti(KOTALAR[aktif].ad, yeni >= 0 ? KOTALAR[yeni].e : null)}`);
      if (yeni >= 0) aktif = yeni;
    }
  }
  return { saat: h, kalan, aktif, olay };
}

class Quota extends HTMLElement {
  private h = 0;
  private raf = 0;
  private $!: Record<string, HTMLElement>;
  private input!: HTMLInputElement;

  connectedCallback() {
    this.innerHTML = `
      <div class="qb">
        <ul class="qb-seritler">${KOTALAR.map((k, i) => `
          <li data-i="${i}">
            <span class="qb-ad"><b>${k.ad}</b><small>${k.alt}</small></span>
            <span class="qb-serit"><i></i></span>
            <span class="qb-yuzde"></span>
          </li>`).join('')}
        </ul>
        <p class="qb-zincir" data-zincir></p>
        <div class="qb-saat">
          <button type="button" data-oynat>${T.oynat}</button>
          <input type="range" min="0" max="${UFUK}" step="${ADIM}" value="0" aria-label="${T.sar}">
          <output data-cikti></output>
        </div>
        <p class="qb-olay" data-olay aria-live="polite"></p>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = { zincir: q('zincir'), oynat: q('oynat'), cikti: q('cikti'), olay: q('olay') };
    this.input = this.querySelector('input')!;
    this.input.addEventListener('input', () => { this.dur(); this.h = +this.input.value; this.ciz(); });
    this.$.oynat.addEventListener('click', () => (this.raf ? this.dur() : this.oynat()));
    this.ciz();
  }

  disconnectedCallback() { this.dur(); }

  private oynat() {
    if (this.h >= UFUK) this.h = 0;
    let once = performance.now();
    const kare = (t: number) => {
      this.h = Math.min(UFUK, this.h + ((t - once) / 1000) * 2.4);
      once = t;
      this.input.value = String(this.h);
      this.ciz();
      this.raf = this.h < UFUK ? requestAnimationFrame(kare) : 0;
      if (!this.raf) this.$.oynat.textContent = T.oynat;
    };
    this.$.oynat.textContent = T.durdur;
    this.raf = requestAnimationFrame(kare);
  }

  private dur() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.$.oynat.textContent = T.oynat;
  }

  private ciz() {
    const an = simule(this.h);
    this.querySelectorAll<HTMLElement>('.qb-seritler li').forEach((li, i) => {
      const k = an.kalan[i];
      li.querySelector<HTMLElement>('i')!.style.inlineSize = `${k}%`;
      li.querySelector<HTMLElement>('.qb-yuzde')!.textContent = `%${Math.round(k)}`;
      li.toggleAttribute('data-aktif', i === an.aktif);
      li.dataset.durum = k === 0 ? 'bos' : k < 20 ? 'az' : '';
    });
    this.$.zincir.innerHTML = T.gelistirici + KOTALAR.map((k, i) =>
      `<span${i === an.aktif ? ' data-burada' : ''}>${i ? `#${i} ` : T.kendi}${k.ad}</span>`).join(' → ');
    const d = new Date(2026, 11, 7, 1, 30); d.setMinutes(d.getMinutes() + Math.round(this.h * 60));
    this.$.cikti.textContent = `${this.h < .05 ? T.simdi : T.sa(this.h.toFixed(1))} · ${d.toLocaleTimeString(EN ? 'en-GB' : 'tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
    this.$.olay.textContent = an.olay.slice(-2).join(' · ') || T.ipucu;
  }
}

customElements.define('c-quota', Quota);
export {};
