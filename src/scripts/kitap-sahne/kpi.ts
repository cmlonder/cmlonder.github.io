/**
 * F27 havayolu göstergeleri. panel: koltuk, mesafe, doluluk, yield ve CASM
 * kaydırıcılarıyla ASM, RPM, RASM ve kâr canlı. lf: üç farklı uzunlukta
 * bacakta basit ve ağırlıklı doluluk. tepe: fiyat yükselince yield artar,
 * doluluk düşer, gelir tepe yapar. kaldirac: %1 iyileşmenin kâra etkisi.
 * isi: bacak bazlı KPI ısı haritası, kırmızı hücreden kök nedene.
 */
import { Sahne, el, svg, grafik, para } from './ortak';

const sayi = (n: number) => Math.round(n).toLocaleString('tr-TR');

class Kpi extends Sahne {
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'panel';
    const f: Record<string, () => void> = { panel: () => this.panel(), lf: () => this.lf(), tepe: () => this.tepe(), kaldirac: () => this.kaldirac(), isi: () => this.isi() };
    (f[v] ?? f.panel)();
  }

  private panel() {
    const d = { koltuk: 180, mesafe: 1000, lf: 0.8, yield: 0.14, casm: 0.1 };
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const ucak = el('div', { class: 'kk-lf', 'aria-hidden': 'true' }, '', this.kok);
    const oku = this.okumalar(['ASM', 'RPM', 'Gelir', 'RASM', 'Maliyet', 'Kâr']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const asm = d.koltuk * d.mesafe, rpm = asm * d.lf, gelir = rpm * d.yield, rasm = gelir / asm, maliyet = asm * d.casm, kar = gelir - maliyet;
      ucak.replaceChildren();
      const dolu = Math.round(d.lf * 30);
      for (let i = 0; i < 30; i++) el('i', i < dolu ? { 'data-dolu': '' } : {}, '', ucak);
      oku([sayi(asm), sayi(rpm), para(gelir), `${(rasm * 100).toFixed(1)} ¢`, para(maliyet), para(kar)]);
      this.kok.querySelector('.ks-okuma div:last-child dd')?.toggleAttribute('data-eksi', kar < 0);
      metin.textContent = `RASM = doluluk × yield = ${(d.lf * 100).toFixed(0)}% × ${(d.yield * 100).toFixed(1)} ¢ = ${(rasm * 100).toFixed(2)} ¢. CASM ${(d.casm * 100).toFixed(1)} ¢. Kâr = (RASM − CASM) × ASM: ${kar >= 0 ? 'fark artıda, uçak büyüdükçe kâr büyür' : 'fark ekside, uçak ya da mesafe büyüdükçe zarar da büyüyor'}.`;
    };
    const kd = (ad: string, min: number, max: number, st: number, a: keyof typeof d, f: (v: number) => string) => this.kaydirici(ad, min, max, st, d[a], f, v => { d[a] = v; ciz(); }, k);
    kd('Koltuk', 100, 400, 10, 'koltuk', v => `${v}`);
    kd('Mesafe', 300, 6000, 100, 'mesafe', v => `${v} mil`);
    kd('Doluluk (LF)', 0.4, 1, 0.01, 'lf', v => `%${Math.round(v * 100)}`);
    kd('Yield', 0.05, 0.25, 0.005, 'yield', v => `${(v * 100).toFixed(1)} ¢/mil`);
    kd('CASM', 0.05, 0.2, 0.005, 'casm', v => `${(v * 100).toFixed(1)} ¢`);
    ciz();
  }

  private lf() {
    const B = [{ ad: 'IST-ESB', mil: 220, koltuk: 180, yolcu: 175 }, { ad: 'IST-LHR', mil: 1560, koltuk: 180, yolcu: 120 }, { ad: 'IST-JFK', mil: 5000, koltuk: 300, yolcu: 180 }];
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const liste = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    const oku = this.okumalar(['Basit ortalama LF', 'Sistem LF (RPM/ASM)']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const satir = B.map(b => {
      const s = el('div', { class: 'ks-cubuk' }, '', liste);
      el('span', {}, `${b.ad} · ${b.mil} mil`, s); const i = el('i', {}, '', s); const v = el('b', {}, '', s);
      return { i, v };
    });
    const ciz = () => {
      const lfs = B.map(b => b.yolcu / b.koltuk);
      const basit = lfs.reduce((a, b) => a + b, 0) / 3;
      const sis = B.reduce((a, b) => a + b.yolcu * b.mil, 0) / B.reduce((a, b) => a + b.koltuk * b.mil, 0);
      satir.forEach((s, j) => { s.i.style.transform = `scaleX(${lfs[j]})`; s.v.textContent = `%${Math.round(lfs[j] * 100)}`; });
      oku([`%${(basit * 100).toFixed(1)}`, `%${(sis * 100).toFixed(1)}`]);
      metin.textContent = `Üç bacağın ortalaması %${(basit * 100).toFixed(0)}, ama sistem doluluğu mil ile ağırlıklı: uzun JFK bacağı ağır basıyor ve sonuç %${(sis * 100).toFixed(0)}. Kısa ve dolu bir bacak sistem doluluğunu kurtarmıyor.`;
    };
    B.forEach(b => this.kaydirici(`${b.ad} yolcu`, 0, b.koltuk, 5, b.yolcu, v => `${v}/${b.koltuk}`, v => { b.yolcu = v; ciz(); }, k));
    ciz();
  }

  private tepe() {
    let P = 150;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 240, etiket: 'Fiyata göre doluluk, yield ve gelir' });
    const oku = this.okumalar(['Doluluk', 'Yield', 'Gelir']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const C = 180, Q = (p: number) => Math.min(C, Math.max(0, 300 - p * 1.1));
    const ciz = () => {
      g.olcek(50, 270, 0, 160 * 180 * 1.25, 'ortalama ücret', 'gelir', n => `${Math.round(n)}$`, n => `${Math.round(n / 1000)}k`, 4);
      g.katman.replaceChildren();
      const gel: [number, number][] = [], lf: [number, number][] = [];
      for (let p = 50; p <= 270; p += 4) { gel.push([p, p * Q(p)]); lf.push([p, Q(p) / C * 160 * 180]); }
      g.yol(lf, 'k-soluk'); g.yol(gel, 'k-hat');
      svg('text', { x: g.x(60), y: g.y(160 * 180) - 6, class: 'k-kucuk' }, g.katman).textContent = 'doluluk';
      g.dikey(P, 'k-vurgu', `${P} $`);
      svg('circle', { cx: g.x(P), cy: g.y(P * Q(P)), r: 7, class: 'k-dolu-vurgu' }, g.katman);
      const enIyi = 300 / 2.2;
      oku([`%${Math.round(Q(P) / C * 100)}`, `${P} $`, para(P * Q(P))]);
      metin.textContent = P < enIyi - 10
        ? 'Uçak dolu ama ucuz satılıyor: doluluk göstergesi harika, gelir değil.'
        : P > enIyi + 15
          ? 'Yield yükseliyor, raporda iyi görünüyor; doluluk düşüyor ve gelir tepeden geriye kayıyor. Tek gösterge yanıltıyor.'
          : 'Tepe noktası: ne en dolu ne en pahalı uçuş, ama en çok gelir burada.';
    };
    this.kaydirici('Ortalama ücret', 60, 260, 5, P, v => `${v} $`, v => { P = v; ciz(); }, k);
    ciz();
  }

  private kaldirac() {
    const L = [['Fiyat', 11], ['Değişken maliyet', 7.8], ['Hacim', 3.3], ['Sabit maliyet', 2.3]] as const;
    const liste = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    const satir = L.map(([ad]) => { const s = el('div', { class: 'ks-cubuk' }, '', liste); el('span', {}, `%1 ${ad.toLowerCase()}`, s); const i = el('i', {}, '', s); i.style.transform = 'scaleX(0)'; const b = el('b', {}, '', s); return { s, i, b }; });
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, 'Her kolu %1 iyileştir, faaliyet kârı yüzde kaç artıyor?', this.kok);
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.dugme('Kolları çek', () => {
      satir.forEach((s, j) => setTimeout(() => { s.i.style.transform = `scaleX(${L[j][1] / 11})`; s.b.textContent = `+%${String(L[j][1]).replace('.', ',')}`; }, j * 220));
      metin.textContent = '%1 fiyat iyileşmesi kârı %11 artırıyor, en yakın rakibi olan değişken maliyetin yaklaşık bir buçuk katı. Fiyat yönetimi bu yüzden en güçlü kaldıraç.';
    }, k, 'ks-dugme ks-birincil');
  }

  private isi() {
    const BAC = ['IST-ADB', 'IST-AYT', 'IST-LHR', 'IST-FRA', 'IST-DXB', 'IST-JFK'];
    const KPI = ['LF', 'Yield', 'RASK', 'CASK', 'Kâr'];
    const D = [[1, 0, 1, 0, 1], [2, -2, -1, 0, -2], [0, 1, 1, 0, 1], [-1, 0, -1, 1, -1], [1, 1, 2, 0, 2], [0, -1, -2, -2, -2]];
    const NEDEN: Record<string, string> = {
      'IST-AYT': 'Doluluk çok yüksek ama yield düşük: ucuz sınıflar erken açılmış, koruma az. Kaldıraç: fiyat ve sınıf açılışı.',
      'IST-FRA': 'Doluluk düşük, maliyet yüksek: kapasite fazla. Kaldıraç: daha küçük uçak (D3) ya da sefer azaltma.',
      'IST-JFK': 'Yield ve maliyet ikisi de kötü: yakıt ve rakip fiyatı. Kaldıraç: fiyat ve yakıt planlaması.',
    };
    const tablo = el('div', { class: 'kk-isi', role: 'grid', 'aria-label': 'Bacak ve gösterge ısı haritası' }, '', this.kok);
    el('span', {}, '', tablo); KPI.forEach(k2 => el('b', {}, k2, tablo));
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '▼ işaretli bacaklar hedefin altında kalan göstergeler.', this.kok);
    BAC.forEach((b, i) => {
      const bb = el('button', { type: 'button', class: 'kk-isi-bacak' }, b, tablo);
      bb.addEventListener('click', () => {
        tablo.querySelectorAll('[data-on]').forEach(x => x.removeAttribute('data-on')); bb.setAttribute('data-on', '');
        metin.textContent = NEDEN[b] ?? `${b} hedefte; gösterge yeşil, kök nedene inmeye gerek yok.`;
      });
      D[i].forEach(v => { const c = el('i', { 'data-v': String(v), title: String(v) }, '', tablo); c.textContent = v > 0 ? '▲' : v < 0 ? '▼' : '·'; });
    });
  }
}

customElements.define('c-kpi', Kpi);
