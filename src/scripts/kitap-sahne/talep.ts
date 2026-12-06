/**
 * F25 talep tahmini. spill: talep çanı ve kapasite, taşan talep boyanır.
 * sansur: sınıf kapanınca gözlenen rezervasyon düzleşir, unconstraining
 * görünmeyen talebi iterasyonla tamamlar. dalga: kalkışa kalan günlerde iş
 * ve tatil dalgası. gamma: normal ve Gamma talep. buzulme: hiyerarşik Bayes
 * ile küçük segmentler grup ortalamasına çekilir. sok: hisset ve tepki ver.
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu, normCdf } from './ortak';

const npdf = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
function lgamma(z: number) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = z, t = z + 5.5; t -= (z + 0.5) * Math.log(t);
  let s = 1.000000000190015; for (const k of c) s += k / ++y;
  return -t + Math.log(2.5066282746310005 * s / z);
}
const gpdf = (x: number, k: number, th: number) => x <= 0 ? 0 : Math.exp((k - 1) * Math.log(x) - x / th - lgamma(k) - k * Math.log(th));

class Talep extends Sahne {
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'spill';
    const f: Record<string, () => void> = { spill: () => this.spill(), sansur: () => this.sansur(), dalga: () => this.dalga(), gamma: () => this.gamma(), buzulme: () => this.buzulme(), sok: () => this.sok() };
    (f[v] ?? f.spill)();
  }

  private spill() {
    const m = sayiNit(this, 'ortalama', 160), s = sayiNit(this, 'sapma', 30);
    let C = 150;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 240, etiket: 'Talep dağılımı ve kapasite' });
    const oku = this.okumalar(['Ortalama talep', 'Beklenen trafik', 'Beklenen spill', 'Doluluk']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      g.olcek(m - 4 * s, m + 4 * s, 0, npdf(m, m, s) * 1.15, 'uçuş başına talep', 'olasılık', undefined, () => '', 4);
      g.katman.replaceChildren();
      const sol: [number, number][] = [], sag: [number, number][] = [], hep: [number, number][] = [];
      for (let x = m - 4 * s; x <= m + 4 * s; x += s / 10) { const p: [number, number] = [x, npdf(x, m, s)]; hep.push(p); (x <= C ? sol : sag).push(p); }
      if (sol.length) g.yol([...sol, [C, npdf(C, m, s)]], 'k-alan-isaret', true);
      if (sag.length) g.yol([[C, npdf(C, m, s)], ...sag], 'k-alan-vurgu', true);
      g.yol(hep, 'k-hat');
      g.dikey(C, 'k-vurgu', `kapasite ${C}`);
      // E[min(D,C)] ve E[(D-C)+]
      const z = (C - m) / s, spill = s * (npdf(z, 0, 1) - z * (1 - normCdf(z)));
      const trafik = m - spill;
      oku([`${m}`, `${trafik.toFixed(1)}`, `${spill.toFixed(1)}`, `%${Math.round(trafik / C * 100)}`]);
      metin.textContent = `Kayıtlara geçen yalnızca ${trafik.toFixed(0)} yolcu: trafik. Vurgulu kuyruktaki ${spill.toFixed(1)} yolcu uçağa sığmadı ve hiçbir sistemde görünmüyor. Talep tahmini trafiği değil, bu çanın tamamını bulmaya çalışır.`;
    };
    this.kaydirici('Kapasite', 100, 220, 5, C, v => `${v} koltuk`, v => { C = v; ciz(); }, k);
    ciz();
  }

  private sansur() {
    const r = tohumlu(sayiNit(this, 'tohum', 6));
    const G = 60; // kalkışa kalan gün, 60 -> 0
    const gercek: number[] = []; let t = 0;
    for (let d = 0; d <= G; d++) { t += 0.4 + 1.8 * (d / G) ** 2 + (r() - 0.5) * 0.6; gercek.push(t); }
    let kapanis = 40, iter = 0;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 240, etiket: 'Biriken rezervasyon, gözlenen ve gerçek talep' });
    const oku = this.okumalar(['Gözlenen', 'Gerçek talep', 'Tahmin', 'Hata']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const tavan = gercek[kapanis];
      const gozlenen = gercek.map(v => Math.min(v, tavan));
      // Unconstraining: kapanıştan önceki eğimi kapanış sonrasına taşır; her iterasyon eğimi tazeler.
      const egim = (gercek[kapanis] - gercek[Math.max(0, kapanis - 10)]) / Math.min(10, kapanis || 1);
      const tamam = gozlenen.map((v, d) => d <= kapanis || !iter ? v : tavan + (d - kapanis) * egim * Math.min(1, 0.55 + 0.17 * iter) * (1 + (d - kapanis) / G * Math.min(1, iter / 3)));
      g.olcek(0, G, 0, gercek[G] * 1.1, 'gün (sat. açıldıktan)', 'biriken', n => `${Math.round(n)}`, n => `${Math.round(n)}`, 6);
      g.katman.replaceChildren();
      g.yol(gercek.map((v, d) => [d, v]), 'k-soluk');
      if (iter) g.yol(tamam.map((v, d) => [d, v] as [number, number]).slice(kapanis), 'k-isaret');
      g.yol(gozlenen.map((v, d) => [d, v]), 'k-hat');
      g.dikey(kapanis, 'k-vurgu', 'sınıf kapandı');
      const tah = tamam[G];
      oku([`${Math.round(tavan)}`, `${Math.round(gercek[G])}`, `${Math.round(tah)}`, `%${Math.round(Math.abs(tah - gercek[G]) / gercek[G] * 100)}`]);
      metin.textContent = !iter
        ? `Sınıf ${kapanis}. günde kapandı; o andan sonra sistem ${Math.round(tavan)} rezervasyonda düz bir çizgi görüyor. Kesikli çizgi gerçek talep: ham veriyle tahmin yapan, gelecek sefer kapasiteyi bu düz çizgiye göre ayırır.`
        : `${iter}. iterasyon: kapanış öncesi hız kapanış sonrasına taşındı, görünmeyen talep tamamlandı. Tahmin gerçek talebe yaklaştı.`;
    };
    this.kaydirici('Kapanış günü', 15, 58, 1, kapanis, v => `${v}. gün`, v => { kapanis = v; iter = 0; ciz(); }, k);
    this.dugme('Unconstraining adımı', () => { iter = Math.min(iter + 1, 4); ciz(); }, k, 'ks-dugme ks-birincil');
    this.dugme('Sıfırla', () => { iter = 0; ciz(); }, k);
    ciz();
  }

  private dalga() {
    let koruma = 30;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 240, etiket: 'Kalkışa kalan güne göre iş ve tatil rezervasyonları' });
    const oku = this.okumalar(['Tatil (erken)', 'İş (geç)', 'Geri çevrilen iş yolcusu']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const C = 150, tatil = 120, is = 50;
    const ciz = () => {
      g.olcek(120, 0, 0, 3.2, 'kalkışa kalan gün', 'günlük rezervasyon', n => `${Math.round(n)}`, n => n.toFixed(1), 6);
      g.katman.replaceChildren();
      const ta: [number, number][] = [], ia: [number, number][] = [];
      for (let d = 120; d >= 0; d -= 2) { ta.push([d, tatil * npdf(d, 60, 22)]); ia.push([d, is * npdf(d, 8, 6)]); }
      g.yol(ta, 'k-alan-isaret', true); g.yol(ta, 'k-isaret');
      g.yol(ia, 'k-alan-vurgu', true); g.yol(ia, 'k-vurgu');
      svg('text', { x: g.x(60), y: g.y(tatil * npdf(60, 60, 22)) - 8, 'text-anchor': 'middle' }, g.katman).textContent = 'tatil';
      svg('text', { x: g.x(8), y: g.y(is * npdf(8, 8, 6)) - 8, 'text-anchor': 'end', class: 'k-vurgu-yazi' }, g.katman).textContent = 'iş';
      const tatilAlan = Math.min(tatil, C - koruma), isAlan = Math.min(is, C - tatilAlan);
      oku([`${tatilAlan}`, `${isAlan}`, `${is - isAlan}`]);
      metin.textContent = is - isAlan
        ? `Koruma ${koruma} koltuk: tatil yolcusu erken gelip ${tatilAlan} koltuğu dolduruyor, son günlerde gelen ${is - isAlan} iş yolcusu yer bulamıyor. Oysa onlar en yüksek ücreti ödeyecekti.`
        : `Son haftalar için ${koruma} koltuk saklandı; geç gelen iş yolcusunun hepsi yer buldu. Fazlası boş uçar, bu da ayrı bir kayıp.`;
    };
    this.kaydirici('İş yolcusuna saklanan', 0, 80, 5, koruma, v => `${v} koltuk`, v => { koruma = v; ciz(); }, k);
    ciz();
  }

  private gamma() {
    let cv = 0.5; const m = 20;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 240, etiket: 'Normal ve Gamma talep dağılımı' });
    const oku = this.okumalar(['Normal: negatif talep olasılığı', 'Gamma: negatif talep']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const s = m * cv, kk = 1 / (cv * cv), th = m / kk;
      const yMax = Math.max(npdf(m, m, s), ...Array.from({ length: 80 }, (_, i) => gpdf(0.5 + i, kk, th))) * 1.15;
      g.olcek(-25, 70, 0, yMax, 'talep', '', undefined, () => '', 5);
      g.katman.replaceChildren();
      const n: [number, number][] = [], gg: [number, number][] = [], neg: [number, number][] = [];
      for (let x = -25; x <= 70; x += 0.5) { n.push([x, npdf(x, m, s)]); gg.push([x, gpdf(x, kk, th)]); if (x <= 0) neg.push([x, npdf(x, m, s)]); }
      neg.push([0, npdf(0, m, s)]);
      g.yol(neg, 'k-alan-vurgu', true);
      g.yol(n, 'k-soluk'); g.yol(gg, 'k-hat');
      g.dikey(0, 'k-cizgi');
      svg('text', { x: g.x(-12), y: g.y(0) - 10, 'text-anchor': 'middle', class: 'k-vurgu-yazi' }, g.katman).textContent = 'negatif talep?';
      oku([`%${(normCdf(-1 / cv) * 100).toFixed(1)}`, '%0']);
      metin.textContent = `Ortalama ${m}, değişkenlik %${Math.round(cv * 100)}. Kesikli normal eğri sıfırın soluna taşıyor ve "eksi yolcu" ihtimali veriyor. Gamma sıfırda başlıyor, kuyruğu sağa uzuyor: sağa çarpık. Küçük, oynak sınıflarda fark büyüyor.`;
    };
    this.kaydirici('Değişkenlik katsayısı', 0.2, 1, 0.05, cv, v => `%${Math.round(v * 100)}`, v => { cv = v; ciz(); }, k);
    ciz();
  }

  private buzulme() {
    const r = tohumlu(sayiNit(this, 'tohum', 9));
    const grup = 40;
    const seg = Array.from({ length: 12 }, (_, i) => {
      const gercek = grup + (r() - 0.5) * 16, n = [2, 3, 4, 6, 8, 10, 14, 18, 25, 35, 50, 80][i];
      let o = 0; for (let j = 0; j < n; j++) o += gercek + (r() - 0.5) * 50;
      return { gercek, n, ham: o / n };
    });
    let tau = 8;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 250, etiket: 'Segment tahminleri: ham ve büzülmüş' });
    const oku = this.okumalar(['Ham tahmin hatası', 'Büzülmüş hata']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      g.olcek(0, 12, 10, 70, 'segment (soldan sağa daha çok gözlem)', 'talep', n => '', n => `${Math.round(n)}`, 4);
      g.katman.replaceChildren();
      g.yol([[0, grup], [12, grup]], 'k-soluk');
      let h1 = 0, h2 = 0;
      seg.forEach((s, i) => {
        const w = s.n / (s.n + tau), b = w * s.ham + (1 - w) * grup;
        const x = i + 0.5;
        svg('line', { x1: g.x(x), x2: g.x(x), y1: g.y(s.ham), y2: g.y(b), class: 'k-isaret' }, g.katman);
        svg('circle', { cx: g.x(x), cy: g.y(s.ham), r: 5, class: 'k-dolu-soluk' }, g.katman);
        const c = svg('circle', { cx: g.x(x), cy: g.y(b), r: 7, class: 'k-dolu-vurgu k-gecis' }, g.katman);
        c.setAttribute('aria-label', `${s.n} gözlem`);
        svg('text', { x: g.x(x), y: g.H - g.B + 16, 'text-anchor': 'middle', class: 'k-kucuk' }, g.katman).textContent = `n=${s.n}`;
        h1 += Math.abs(s.ham - s.gercek); h2 += Math.abs(b - s.gercek);
      });
      oku([(h1 / 12).toFixed(1), (h2 / 12).toFixed(1)]);
      metin.textContent = `Gri noktalar ham ortalama, vurgulu noktalar büzülmüş tahmin. Az gözlemli segmentler (solda) grup ortalamasına güçlü çekiliyor, çok gözlemliler kendi verisine güveniyor. Ortalama hata ${(h1 / 12).toFixed(1)}'den ${(h2 / 12).toFixed(1)}'e iniyor.`;
    };
    this.kaydirici('Gruba güven (öncül gücü)', 0, 40, 1, tau, v => `${v} gözlem`, v => { tau = v; ciz(); }, k);
    ciz();
  }

  private sok() {
    const G = 60;
    const tahmin = Array.from({ length: G + 1 }, (_, d) => 150 * (d / G) ** 1.6);
    let sokGun = 35, buyukluk = -0.4, tepki = false;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 240, etiket: 'Tahmin ve gerçekleşen rezervasyon eğrisi' });
    const oku = this.okumalar(['Planlanan', 'Gerçekleşen', 'Boş kalan koltuk']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const gercek = tahmin.map((v, d) => d < sokGun ? v : v + (v - tahmin[sokGun]) * buyukluk * (tepki ? 0.25 : 1));
      g.olcek(0, G, 0, 170, 'gün', 'biriken', undefined, undefined, 6);
      g.katman.replaceChildren();
      g.yol(tahmin.map((v, d) => [d, v]), 'k-soluk');
      g.yol(gercek.map((v, d) => [d, v]), tepki ? 'k-isaret' : 'k-hat');
      g.dikey(sokGun, 'k-vurgu', buyukluk < 0 ? 'talep düştü' : 'talep sıçradı');
      if (tepki) g.dikey(sokGun + 3, 'k-cizgi', '');
      oku(['150', `${Math.round(gercek[G])}`, `${Math.max(0, Math.round(150 - gercek[G]))}`]);
      metin.textContent = tepki
        ? 'Sistem sapmayı üç günde fark etti, fiyatı ve korumayı güncelledi: eğri plana geri döndü.'
        : 'Tahmin dünkü dünyaya göre. Sapmayı görmeyen sistem kalkışa kadar aynı fiyatla satar.';
    };
    this.secim('Şok', [['-0.4', 'Talep düştü'], ['0.35', 'Talep sıçradı']], '-0.4', v => { buyukluk = Number(v); ciz(); }, k);
    this.kaydirici('Şok günü', 10, 55, 1, sokGun, v => `${v}. gün`, v => { sokGun = v; ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement; a.append('Hisset ve tepki ver');
    c.addEventListener('change', () => { tepki = c.checked; ciz(); });
    ciz();
  }
}

customElements.define('c-talep', Talep);
