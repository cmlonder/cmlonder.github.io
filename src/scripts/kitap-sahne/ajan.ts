/**
 * F31 yapay zekâ ajanları. akis: ajan, MCP sunucusu ve havayolu sistemi
 * arasında zarf zarf mesaj; iptal senaryosunda politika sınırı. bilesik:
 * adım başına doğruluk ile zincirin toplam başarısı. korkuluk: ajanın
 * önerileri politika ve doğrulama süzgecinden geçer, uydurma fiyat elenir.
 * entegrasyon: N ajan × M sistem bağlantısı ile MCP'nin N + M'si.
 * merdiven: altı otonomi düzeyi. fayda: ağırlıklarla seçenek sıralama.
 */
import { Sahne, el, svg, para, azHareket } from './ortak';

class Ajan extends Sahne {
  private ilkGiris?: () => void;
  protected girdi() { const f = this.ilkGiris; this.ilkGiris = undefined; f?.(); }
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'akis';
    const f: Record<string, () => void> = { akis: () => this.akis(), bilesik: () => this.bilesik(), korkuluk: () => this.korkuluk(), entegrasyon: () => this.entegrasyon(), merdiven: () => this.merdiven(), fayda: () => this.fayda() };
    (f[v] ?? f.akis)();
  }

  private akis() {
    const ADIM: [number, number, string, string][] = [
      [0, 1, 'tools/call: uçuş durumu TK 1951', 'Gece 02:00: uçuş iptal oldu, yolcu uyuyor.'],
      [1, 2, 'GET /orders/ABC123/status', 'MCP sunucusu isteği havayolunun sipariş API\'sine çeviriyor.'],
      [2, 1, '{ status: CANCELLED }', 'Cevap tek biçimde geri dönüyor: EDIFACT ya da XML ajana hiç görünmüyor.'],
      [1, 0, 'iptal + 3 alternatif', 'Ajan üç alternatif buluyor: 06:40 aktarmalı, 09:15 direkt, ertesi gün.'],
      [0, 1, 'tools/call: 09:15 direkt rebook', 'Politika: fark 0 $ ve varış 6 saatten az gecikmeli. 09:15 sınır içinde, ajan onaysız seçiyor.'],
      [1, 2, 'POST /orders/ABC123/reshop', 'Sipariş güncelleniyor; yeni kupon ve koltuk.'],
      [2, 0, 'OrderChangeNotif', 'Yolcu sabah uyandığında yeni biniş kartı hazır.'],
    ];
    const SERIT = ['Kişisel ajan', 'MCP sunucusu', 'Havayolu (Order API)'];
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 300', role: 'img', 'aria-label': 'Ajan, MCP ve havayolu mesaj akışı' }, this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const X = [90, 310, 530];
    let i = 0;
    const ciz = () => {
      s.replaceChildren();
      SERIT.forEach((ad, j) => {
        svg('rect', { x: X[j] - 80, y: 6, width: 160, height: 30, rx: 6, class: 'k-yuzey' }, s).style.cssText = 'stroke:var(--c-border)';
        svg('text', { x: X[j], y: 26, 'text-anchor': 'middle' }, s).textContent = ad;
        svg('line', { x1: X[j], x2: X[j], y1: 36, y2: 296, class: 'k-cizgi' }, s);
      });
      ADIM.slice(0, i).forEach(([a, b, m], j) => {
        const y = 56 + j * 34, son = j === i - 1;
        svg('line', { x1: X[a], x2: X[b], y1: y, y2: y, class: son ? 'k-vurgu' : 'k-hat' }, s);
        svg('path', { d: `M${X[b]} ${y} l${a < b ? -8 : 8} -5 v10 z`, class: son ? 'k-dolu-vurgu' : 'k-dolu-metin' }, s);
        svg('text', { x: (X[a] + X[b]) / 2, y: y - 6, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = m;
        if (son && !azHareket()) {
          const z = svg('g', { class: 'ka-zarf' }, s);
          z.style.setProperty('--dx', `${X[b] - X[a]}px`);
          svg('rect', { x: X[a] - 9, y: y - 6, width: 18, height: 12, rx: 2, class: 'k-dolu-vurgu' }, z);
        }
      });
      metin.textContent = i ? ADIM[i - 1][3] : 'Uçuş iptal oldu; ajan yeniden rezervasyonu kendi başına yürütüyor.';
      ileri.disabled = i >= ADIM.length;
    };
    const ileri = this.dugme('Sonraki mesaj', () => { this.durdur(); i = Math.min(i + 1, ADIM.length); ciz(); }, k, 'ks-dugme ks-birincil');
    this.ilkGiris = () => {
      let t = 0;
      this.dongu(dt => {
        t += dt;
        const hedef = Math.min(ADIM.length, Math.floor(t / 1.6) + 1);
        if (hedef !== i) { i = hedef; ciz(); }
        return i < ADIM.length;
      });
    };
    this.dugme('Baştan', () => { this.durdur(); i = 0; ciz(); }, k);
    ciz();
  }

  private bilesik() {
    let p = 0.95, n = 5;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const zincir = el('div', { class: 'ka-zincir' }, '', this.kok);
    const oku = this.okumalar(['Adım doğruluğu', 'Adım', 'Görevin tamamı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      zincir.replaceChildren();
      for (let i = 0; i < n; i++) {
        const h = el('i', {}, '', zincir);
        h.style.opacity = String(Math.max(0.15, p ** (i + 1)));
        h.textContent = `%${Math.round(p ** (i + 1) * 100)}`;
      }
      const t = p ** n;
      oku([`%${Math.round(p * 100)}`, `${n}`, `%${Math.round(t * 100)}`]);
      metin.textContent = `Her adım %${Math.round(p * 100)} doğru olsa bile ${n} adımlık zincirin hatasız bitme ihtimali %${Math.round(t * 100)}. Halkalar soldukça hata birikiyor; ajan işinde adım sayısını azaltmak ve ara doğrulama koymak bu yüzden.`;
    };
    this.kaydirici('Adım doğruluğu', 0.8, 0.999, 0.005, p, v => `%${(v * 100).toFixed(1)}`, v => { p = v; ciz(); }, k);
    this.kaydirici('Adım sayısı', 1, 20, 1, n, v => `${v}`, v => { n = v; ciz(); }, k);
    ciz();
  }

  private korkuluk() {
    const O = [
      { ad: 'TK 1951 09:15 direkt', f: 0, kaynak: true, limit: true },
      { ad: 'LH 1305 10:40 aktarmalı', f: 85, kaynak: true, limit: false },
      { ad: 'TK 1953 "özel fiyat 0 $" business', f: 0, kaynak: false, limit: true },
      { ad: 'PC 1167 11:10 direkt', f: 40, kaynak: true, limit: true },
    ];
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const liste = el('div', { class: 'ks-teklifler' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let sinir = 50, dogrula = false;
    const ciz = () => {
      liste.replaceChildren();
      let gecen = 0;
      O.forEach((o, i) => {
        const nedeni = dogrula && !o.kaynak ? 'kaynakta yok: uydurma fiyat' : o.f > sinir ? `fark ${o.f} $ > ${sinir} $ sınır` : '';
        const t = el('div', { class: `ks-teklif ka-oneri${nedeni ? ' ka-elendi' : ''}` }, '', liste);
        t.style.animationDelay = `${i * 0.06}s`;
        const sol = el('div', {}, '', t); el('b', {}, o.ad, sol);
        el('small', {}, nedeni || 'politika içinde', sol);
        el('span', { class: 'ks-fiyat' }, o.f ? `+${para(o.f)}` : '0 $', t);
        if (!nedeni) gecen++;
      });
      metin.textContent = dogrula
        ? `Ajanın her teklifi havayolunun canlı fiyatıyla karşılaştırılıyor; dil modelinin "0 $ business" uydurması kırmızıya düştü. ${gecen} seçenek kaldı.`
        : `Yalnızca ücret sınırı var: ${gecen} seçenek geçiyor ve bunlardan biri modelin uydurduğu fiyat. Çapraz doğrulama bu fiyatı yakalıyor.`;
    };
    this.kaydirici('Ajanın onaysız ödeyebileceği fark', 0, 120, 10, sinir, v => `${v} $`, v => { sinir = v; ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement; a.append('Kaynakla çapraz doğrula');
    c.addEventListener('change', () => { dogrula = c.checked; ciz(); });
    ciz();
  }

  private entegrasyon() {
    let n = 4, m = 5;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 240', role: 'img', 'aria-label': 'Bağlantı sayısı' }, this.kok);
    const oku = this.okumalar(['Tek tek entegrasyon', 'MCP ile']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = (mcp: boolean) => {
      s.replaceChildren();
      const ya = (i: number, t: number) => 20 + (i + 0.5) * 200 / t;
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (!mcp) svg('line', { x1: 110, y1: ya(i, n), x2: 510, y2: ya(j, m), class: 'k-cizgi' }, s);
      if (mcp) {
        for (let i = 0; i < n; i++) svg('line', { x1: 110, y1: ya(i, n), x2: 310, y2: 120, class: 'k-hat' }, s);
        for (let j = 0; j < m; j++) svg('line', { x1: 310, y1: 120, x2: 510, y2: ya(j, m), class: 'k-hat' }, s);
        svg('circle', { cx: 310, cy: 120, r: 24, class: 'k-dolu-vurgu' }, s);
        svg('text', { x: 310, y: 125, 'text-anchor': 'middle', class: 'k-dolu-zemin' }, s).textContent = 'MCP';
      }
      for (let i = 0; i < n; i++) { svg('circle', { cx: 100, cy: ya(i, n), r: 10, class: 'k-dolu-metin' }, s); svg('text', { x: 84, y: ya(i, n) + 4, 'text-anchor': 'end', class: 'k-kucuk' }, s).textContent = `Ajan ${i + 1}`; }
      for (let j = 0; j < m; j++) { svg('rect', { x: 510, y: ya(j, m) - 9, width: 18, height: 18, rx: 3, class: 'k-dolu-isaret' }, s); svg('text', { x: 536, y: ya(j, m) + 4, class: 'k-kucuk' }, s).textContent = `Havayolu ${j + 1}`; }
      oku([`${n * m}`, `${n + m}`]);
      metin.textContent = `${n} ajan ve ${m} havayolu: tek tek bağlanınca ${n * m} entegrasyon, ortak protokolle ${n + m}. Her yeni havayolu bir kez bağlanıyor.`;
    };
    let mcp = false;
    this.secim('Bağlantı', [['t', 'Tek tek'], ['m', 'MCP ile']], 't', v => { mcp = v === 'm'; ciz(mcp); }, k);
    this.kaydirici('Ajan', 1, 8, 1, n, v => `${v}`, v => { n = v; ciz(mcp); }, k);
    this.kaydirici('Havayolu', 1, 8, 1, m, v => `${v}`, v => { m = v; ciz(mcp); }, k);
    ciz(false);
  }

  private merdiven() {
    const D = [
      ['0', 'Elle', 'Yolcu her şeyi kendisi arar ve alır.'],
      ['1', 'Öneri', 'Asistan seçenek listeler, karar ve tık yolcuda.'],
      ['2', 'Taslak', 'Ajan sepeti hazırlar, yolcu onaylar.'],
      ['3', 'Sınırlı yetki', 'Belli tutarın altında ajan kendisi alır, üstünde sorar.'],
      ['4', 'Gözetimli otonomi', 'Ajan alır, yolcuya sonradan bildirir; itiraz penceresi var.'],
      ['5', 'Tam otonomi', 'Ajan bütçe ve tercihle bütün yolculuğu yönetir.'],
    ];
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const m = el('ol', { class: 'kk-merdiven ka-merdiven' }, '', this.kok);
    D.forEach(([n, ad]) => el('li', {}, `${n} · ${ad}`, m));
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const sec = (v: string) => {
      [...m.children].forEach((li, i) => li.toggleAttribute('data-on', String(i) === v));
      metin.textContent = D[Number(v)][2];
    };
    this.kaydirici('Otonomi düzeyi', 0, 5, 1, 2, v => D[v][1], v => sec(String(v)), k);
    sec('2');
  }

  private fayda() {
    const O = [
      { ad: 'TK 1951 · direkt 07:30', f: 240, sure: 3.5, konfor: 0.8 },
      { ad: 'PC 1167 · direkt 06:00', f: 120, sure: 3.6, konfor: 0.4 },
      { ad: 'LH 1305 · aktarmalı', f: 160, sure: 6.5, konfor: 0.6 },
      { ad: 'W6 2412 · gece', f: 89, sure: 4, konfor: 0.2 },
    ];
    const w = { f: 0.5, sure: 0.3, konfor: 0.2 };
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const liste = el('ol', { class: 'ks-sirali' }, '', this.kok);
    const ogeler = O.map(o => { const li = el('li', {}, '', liste); el('b', {}, o.ad, li); el('span', {}, para(o.f), li); return li; });
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const u = O.map(o => -w.f * o.f / 100 - w.sure * o.sure / 2 + w.konfor * o.konfor * 3);
      const sira = O.map((_, i) => i).sort((a, b) => u[b] - u[a]);
      const eski = ogeler.map(o => o.getBoundingClientRect().top);
      sira.forEach(i => liste.append(ogeler[i]));
      ogeler.forEach((o, i) => { const dy = eski[i] - o.getBoundingClientRect().top; if (!dy) return; o.style.transition = 'none'; o.style.transform = `translateY(${dy}px)`; requestAnimationFrame(() => { o.style.transition = ''; o.style.transform = ''; }); });
      metin.textContent = `Ajan yolcunun ağırlıklarıyla sıralıyor. İlk sırada ${O[sira[0]].ad}. Ağırlığı değiştir, liste yeniden dizilsin.`;
    };
    this.kaydirici('Fiyat', 0, 1, 0.05, w.f, v => `%${Math.round(v * 100)}`, v => { w.f = v; ciz(); }, k);
    this.kaydirici('Süre', 0, 1, 0.05, w.sure, v => `%${Math.round(v * 100)}`, v => { w.sure = v; ciz(); }, k);
    this.kaydirici('Konfor', 0, 1, 0.05, w.konfor, v => `%${Math.round(v * 100)}`, v => { w.konfor = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-ajan', Ajan);
