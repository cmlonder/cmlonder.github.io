/**
 * F32 makine öğrenmesi temelleri, havayolu verisiyle.
 * ayir: perceptron doğrusu açı ve eşikle sürülür; XOR verisinde tek doğru
 * yetmez, gizli katman açılınca iki doğru ayırır. SVM için marj gösterilir.
 * hata: aykırı bir nokta MSE doğrusunu çeker, MAE'yi az etkiler.
 * dengesiz: %15 rötar, eşik kaydırılınca isabet, duyarlılık ve F1.
 * dikkat: bagaj cümlesinde bir kelimeye dokununca dikkat çizgileri.
 * gradyan: 30 adımlık dizide gradyan erir ya da patlar.
 * agac: rezervasyon tablosu elle bölünür. shap: tahminin şelalesi.
 * orman: ağaç sayısı arttıkça tahmin dağılımı daralır.
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu } from './ortak';

class Ml extends Sahne {
  private r!: () => number;
  protected kur() {
    this.r = tohumlu(sayiNit(this, 'tohum', 12));
    const v = this.getAttribute('varyant') ?? 'ayir';
    const f: Record<string, () => void> = { ayir: () => this.ayir(false), xor: () => this.ayir(true), hata: () => this.hata(), dengesiz: () => this.dengesiz(), dikkat: () => this.dikkat(), gradyan: () => this.gradyan(), agac: () => this.agac(), shap: () => this.shap(), orman: () => this.orman() };
    (f[v] ?? f.ayir)();
  }

  private ayir(xor: boolean) {
    const r = this.r;
    const N: { x: number; y: number; c: number }[] = [];
    for (let i = 0; i < 40; i++) {
      const x = r(), y = r();
      const c = xor ? ((x > 0.5) !== (y > 0.5) ? 1 : 0) : (y > 0.25 + 0.5 * x + (r() - 0.5) * 0.12 ? 1 : 0);
      N.push({ x, y, c });
    }
    let aci = 30, esik = 0.5, gizli = false;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { w: 420, h: 300, sol: 40, etiket: 'İki sınıflı veri ve karar doğrusu' });
    g.svg.style.maxInlineSize = '30rem';
    const oku = this.okumalar(['Doğru sınıflanan', xor ? 'Model' : 'Marj']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      g.olcek(0, 1, 0, 1, xor ? 'kalkış saati' : 'kalkışa kalan gün', xor ? 'mesafe' : 'fiyat', n => n.toFixed(1), n => n.toFixed(1), 2);
      g.katman.replaceChildren();
      const a = aci * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a);
      const tahmin = (p: { x: number; y: number }) => xor && gizli ? ((p.x > 0.5) !== (p.y > 0.5) ? 1 : 0) : (nx * (p.x - 0.5) + ny * (p.y - esik) > 0 ? 1 : 0);
      let dogru = 0, marj = Infinity;
      for (const p of N) {
        const t = tahmin(p), ok = t === p.c;
        if (ok) dogru++;
        if (!xor) marj = Math.min(marj, Math.abs(nx * (p.x - 0.5) + ny * (p.y - esik)));
        const c = svg(p.c ? 'circle' : 'rect', p.c ? { cx: g.x(p.x), cy: g.y(p.y), r: 6 } : { x: g.x(p.x) - 5, y: g.y(p.y) - 5, width: 10, height: 10 }, g.katman);
        c.setAttribute('class', p.c ? 'k-dolu-vurgu' : 'k-dolu-isaret');
        if (!ok) svg('circle', { cx: g.x(p.x), cy: g.y(p.y), r: 10, class: 'k-hat' }, g.katman);
      }
      if (xor && gizli) {
        g.yol([[0.5, 0], [0.5, 1]], 'k-hat'); g.yol([[0, 0.5], [1, 0.5]], 'k-hat');
      } else {
        const t = 2, dx = Math.cos(a), dy = Math.sin(a);
        g.yol([[0.5 - dx * t, esik - dy * t], [0.5 + dx * t, esik + dy * t]].map(([x, y]) => [Math.max(-1, Math.min(2, x)), y]) as [number, number][], 'k-hat');
        if (!xor) for (const s of [-1, 1]) g.yol([[0.5 - dx * t + nx * marj * s, esik - dy * t + ny * marj * s], [0.5 + dx * t + nx * marj * s, esik + dy * t + ny * marj * s]], 'k-soluk');
      }
      oku([`${dogru} / ${N.length}`, xor ? (gizli ? 'gizli katmanlı' : 'tek doğru') : marj.toFixed(3)]);
      metin.textContent = xor
        ? gizli ? 'Gizli katman iki doğru çiziyor ve bunları birleştiriyor: XOR ayrıldı.' : `Tek doğru en iyi ihtimalle ${dogru}/${N.length}: XOR verisi doğrusal ayrılamaz. Doğru hangi yöne dönerse dönsün sonuç değişmiyor; gizli katman gerekiyor.`
        : dogru === N.length ? `Hepsi doğru. Kesikli çizgiler marj: en yakın noktaya uzaklık. SVM aynı doğru sayısı içinde marjı en büyük olanı seçer.` : `Halkalı noktalar yanlış tarafta. Açıyı ve eşiği oynat; perceptron her hatada doğruyu biraz döndürerek aynı şeyi yapar.`;
    };
    this.kaydirici('Doğrunun açısı', -80, 80, 1, aci, v => `${v}°`, v => { aci = v; ciz(); }, k);
    this.kaydirici('Eşik', 0, 1, 0.01, esik, v => v.toFixed(2), v => { esik = v; ciz(); }, k);
    if (xor) { const a = el('label', { class: 'ks-anahtar' }, '', k); const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement; a.append('Gizli katman'); c.addEventListener('change', () => { gizli = c.checked; ciz(); }); }
    const kid = this.kimlik('kirp');
    const cp = svg('clipPath', { id: kid }, g.svg);
    svg('rect', { x: g.L, y: g.T, width: g.W - g.L - g.R, height: g.H - g.B - g.T }, cp);
    g.katman.setAttribute('clip-path', `url(#${kid})`);
    ciz();
  }

  private hata() {
    const r = this.r;
    const N = Array.from({ length: 14 }, (_, i) => { const x = i / 13; return [x, 0.2 + 0.5 * x + (r() - 0.5) * 0.08] as [number, number]; });
    let aykiri = 1.6;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 250, etiket: 'Aykırı nokta ve iki doğru' });
    const oku = this.okumalar(['MSE doğrusu eğimi', 'MAE doğrusu eğimi']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const fit = (P: [number, number][], kare: boolean) => {
      let best = [0, 0], bh = Infinity;
      for (let a = -0.5; a <= 1.5; a += 0.01) for (let b = -0.5; b <= 1; b += 0.01) {
        let h = 0; for (const [x, y] of P) { const e = y - (a * x + b); h += kare ? e * e : Math.abs(e); }
        if (h < bh) { bh = h; best = [a, b]; }
      }
      return best;
    };
    const ciz = () => {
      const P: [number, number][] = [...N, [0.85, aykiri]];
      const [a1, b1] = fit(P, true), [a2, b2] = fit(P, false);
      g.olcek(0, 1, 0, 3.1, 'mesafe', 'ücret', n => n.toFixed(1), n => n.toFixed(1), 4);
      g.katman.replaceChildren();
      g.yol([[0, b1], [1, a1 + b1]], 'k-vurgu'); g.yol([[0, b2], [1, a2 + b2]], 'k-isaret');
      P.forEach(([x, y], i) => svg('circle', { cx: g.x(x), cy: g.y(y), r: i === P.length - 1 ? 9 : 5, class: i === P.length - 1 ? 'k-dolu-vurgu' : 'k-dolu-metin' }, g.katman));
      oku([a1.toFixed(2), a2.toFixed(2)]);
      metin.textContent = `Vurgulu doğru MSE, diğeri MAE. Aykırı noktayı yukarı çek: MSE hatanın karesini aldığı için doğruyu ona doğru büküyor, MAE neredeyse kıpırdamıyor. Ücret verisinde tek bir hatalı kayıt MSE modelini bu kadar oynatabilir.`;
    };
    this.kaydirici('Aykırı ücret', 0.3, 3, 0.05, aykiri, v => v.toFixed(2), v => { aykiri = v; ciz(); }, k);
    ciz();
  }

  private dengesiz() {
    const r = this.r;
    const V = Array.from({ length: 200 }, (_, i) => { const rot = i < 30; return { rot, s: Math.min(0.99, Math.max(0.01, (rot ? 0.62 : 0.32) + (r() - 0.5) * 0.5)) }; });
    let esik = 0.5;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 120', role: 'img', 'aria-label': 'Uçuşlar skora göre dizili' }, this.kok);
    const oku = this.okumalar(['Doğruluk', 'İsabet', 'Duyarlılık', 'F1']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      s.replaceChildren();
      V.forEach((v, i) => svg('circle', { cx: 10 + v.s * 600, cy: 20 + (i % 9) * 10, r: 4, class: v.rot ? 'k-dolu-vurgu' : 'k-dolu-soluk' }, s));
      svg('line', { x1: 10 + esik * 600, x2: 10 + esik * 600, y1: 6, y2: 114, class: 'k-hat' }, s);
      let tp = 0, fp = 0, fn = 0, tn = 0;
      for (const v of V) { const t = v.s >= esik; if (t && v.rot) tp++; else if (t) fp++; else if (v.rot) fn++; else tn++; }
      const isa = tp / (tp + fp || 1), duy = tp / (tp + fn || 1), f1 = 2 * isa * duy / (isa + duy || 1);
      oku([`%${Math.round((tp + tn) / 2)}`, `%${Math.round(isa * 100)}`, `%${Math.round(duy * 100)}`, f1.toFixed(2)]);
      metin.textContent = esik > 0.95
        ? 'Model hiçbir uçuşa rötar demiyor ve yine de %85 doğru. Doğruluk dengesiz veride yalan söylüyor; F1 sıfır.'
        : `200 uçuşun 30'u rötarlı (vurgulu). Eşiğin sağı "rötar" tahmini. ${tp} rötarı yakaladı, ${fp} zamanında uçuşa boşuna alarm verdi.`;
    };
    this.kaydirici('Karar eşiği', 0.05, 0.99, 0.01, esik, v => v.toFixed(2), v => { esik = v; ciz(); }, k);
    ciz();
  }

  private dikkat() {
    const K = ['Yolcu', 'bagajını', 'kaybetti', 've', 'aktarmada', 'uçağı', 'kaçırdı'];
    const A: number[][] = [
      [.5, .3, .1, 0, 0, .05, .05], [.35, .4, .2, 0, .02, 0, .03], [.3, .45, .2, 0, 0, 0, .05], [.1, .1, .1, .4, .1, .1, .1],
      [.05, 0, .05, 0, .4, .2, .3], [.1, 0, 0, 0, .25, .3, .35], [.3, 0, .05, 0, .25, .3, .1],
    ];
    const satir = el('div', { class: 'ka-cumle' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 150', 'aria-hidden': 'true' }, this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const X = (i: number) => 50 + i * (520 / 6);
    const ciz = (j: number) => {
      s.replaceChildren();
      [...satir.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === j)));
      K.forEach((_, i) => {
        const w = A[j][i];
        if (w > 0.01 && i !== j) {
          const h = 20 + Math.abs(i - j) * 16;
          svg('path', { d: `M${X(j)} 112 C ${X(j)} ${112 - h}, ${X(i)} ${112 - h}, ${X(i)} 112`, class: 'k-vurgu ka-dikkat', 'stroke-width': String(1 + w * 16), 'stroke-opacity': String(0.25 + w) }, s);
        }
      });
      K.forEach((kel, i) => svg('text', { x: X(i), y: 134, 'text-anchor': 'middle', class: i === j ? 'k-vurgu-yazi' : '' }, s).textContent = kel);
      const en = A[j].map((w, i) => [w, i]).filter(([, i]) => i !== j).sort((a, b) => b[0] - a[0])[0][1];
      metin.textContent = `"${K[j]}" en çok "${K[en]}" kelimesine bakıyor; çizgi kalınlığı dikkat ağırlığı. Model "kaçırdı" kelimesini "aktarmada" ve "uçağı" ile bağladığı için mesajı bagaj şikâyeti değil bağlantı şikâyeti olarak da sınıflayabiliyor.`;
    };
    K.forEach((w, i) => { const b = el('button', { type: 'button', class: 'ks-dugme' }, w, satir); b.addEventListener('click', () => ciz(i)); });
    ciz(6);
  }

  private gradyan() {
    let w = 0.9;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 160', role: 'img', 'aria-label': '30 adımda gradyan büyüklüğü' }, this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      s.replaceChildren();
      for (let t = 0; t < 30; t++) {
        const g = Math.pow(w, 29 - t), h = Math.min(130, g * 60);
        const r = svg('rect', { x: 10 + t * 20, y: 140 - h, width: 14, height: Math.max(1, h), rx: 2, class: g > 2 ? 'k-dolu-vurgu' : 'k-dolu-isaret' }, s);
        r.style.opacity = String(Math.max(0.15, Math.min(1, g)));
      }
      svg('text', { x: 10, y: 156, class: 'k-kucuk' }, s).textContent = '1. adım (gradyan buraya en son ulaşır)';
      svg('text', { x: 610, y: 156, 'text-anchor': 'end', class: 'k-kucuk' }, s).textContent = '30. adım (hata)';
      const ilk = Math.pow(w, 29);
      metin.textContent = w < 1
        ? `Her adımda gradyan ${w.toFixed(2)} ile çarpılıyor: ilk adıma ulaştığında ${ilk.toExponential(1)}. Model 30 gün önceki rezervasyonu öğrenemiyor; LSTM ve dikkat bunun için var.`
        : w > 1 ? `Çarpan 1'den büyük: gradyan ${ilk.toExponential(1)} oluyor ve eğitim patlıyor.` : 'Çarpan tam 1: gradyan korunuyor, ama bu dengeyi elde tutmak zor.';
    };
    this.kaydirici('Adım başına çarpan', 0.6, 1.2, 0.01, w, v => v.toFixed(2), v => { w = v; ciz(); }, k);
    ciz();
  }

  private agac() {
    const T = Array.from({ length: 16 }, (_, i) => { const ap = [2, 5, 9, 14, 21, 30, 45, 60][i % 8], cmt = i % 3 !== 0; return { ap, cmt, is: ap < 14 && !cmt }; });
    let bol1 = 'yok', bol2 = 'yok';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kutu = el('div', { class: 'ks-kolonlar' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      kutu.replaceChildren();
      const yap = (sart: (t: typeof T[number]) => boolean, ad: string) => ({ ad, l: T.filter(sart) });
      let gruplar = [yap(() => true, 'Tüm rezervasyonlar')];
      if (bol1 === 'ap') gruplar = [yap(t => t.ap < 14, '14 günden az kala'), yap(t => t.ap >= 14, '14 gün ve üstü')];
      if (bol1 === 'cmt') gruplar = [yap(t => !t.cmt, 'Cumartesi kalmıyor'), yap(t => t.cmt, 'Cumartesi kalıyor')];
      if (bol2 !== 'yok' && bol1 !== 'yok') {
        const ek = bol2 === 'cmt' ? (t: typeof T[number]) => !t.cmt : (t: typeof T[number]) => t.ap < 14;
        gruplar = gruplar.flatMap(g => [{ ad: `${g.ad} ·  ${bol2 === 'cmt' ? 'Cmt yok' : '<14 gün'}`, l: g.l.filter(ek) }, { ad: `${g.ad} · ${bol2 === 'cmt' ? 'Cmt var' : '≥14 gün'}`, l: g.l.filter(t => !ek(t)) }]).filter(g => g.l.length);
      }
      let saf = 0;
      gruplar.forEach(g => {
        const kk = el('div', { class: 'ks-kolon' }, '', kutu); el('h4', {}, g.ad, kk);
        const ic = el('div', {}, '', kk);
        g.l.forEach(t => { const s = el('i', { class: `ka-satir${t.is ? ' ka-is' : ''}`, title: `${t.ap} gün, ${t.cmt ? 'Cmt var' : 'Cmt yok'}` }, t.is ? 'İ' : 'T', ic); void s; });
        const is = g.l.filter(t => t.is).length; if (is === 0 || is === g.l.length) saf++;
      });
      metin.textContent = saf === gruplar.length && gruplar.length > 1
        ? 'Her yaprak tek renk: ağaç iş (İ) ve tatil (T) rezervasyonlarını tamamen ayırdı. İki soru yetti.'
        : 'Karışık yapraklar var. Ağaç her adımda grupları en saf hale getiren soruyu seçer.';
    };
    this.secim('İlk soru', [['yok', 'Yok'], ['ap', 'Kalkışa kalan < 14 gün?'], ['cmt', 'Cumartesi kalıyor mu?']], 'yok', v => { bol1 = v; ciz(); }, k);
    this.secim('İkinci soru', [['yok', 'Yok'], ['ap', '< 14 gün?'], ['cmt', 'Cumartesi?']], 'yok', v => { bol2 = v; ciz(); }, k);
    ciz();
  }

  private shap() {
    const F: [string, number][] = [['Taban (ortalama)', 0.3], ['Kalkışa 3 gün', 0.18], ['Tek yolcu', 0.12], ['Cumartesi yok', 0.09], ['Mobil cihaz', -0.04], ['Daha önce bagaj almadı', -0.11]];
    const s = svg('svg', { viewBox: '0 0 620 230', role: 'img', 'aria-label': 'Tahminin özellik katkıları şelalesi' }, this.kok);
    const metin = el('p', { class: 'ks-metin-kutu' }, '', this.kok);
    const X = (v: number) => 200 + v * 520;
    let t = 0;
    F.forEach(([ad, v], i) => {
      const y = 10 + i * 32, a = i ? t : 0, b = i ? t + v : v;
      const r = svg('rect', { x: X(Math.min(a, b)), y, width: Math.abs(X(b) - X(a)), height: 22, rx: 3, class: i === 0 ? 'k-dolu-soluk' : v > 0 ? 'k-dolu-vurgu' : 'k-dolu-isaret' }, s);
      r.classList.add('ko-dus'); (r as SVGRectElement).style.animationDelay = `${i * 0.12}s`;
      svg('text', { x: 190, y: y + 16, 'text-anchor': 'end', class: 'k-kucuk' }, s).textContent = ad;
      svg('text', { x: X(Math.max(a, b)) + 6, y: y + 16, class: 'k-kucuk' }, s).textContent = i ? `${v > 0 ? '+' : ''}${v.toFixed(2)}` : v.toFixed(2);
      t = b;
    });
    svg('line', { x1: X(t), x2: X(t), y1: 4, y2: 210, class: 'k-vurgu' }, s);
    svg('text', { x: X(t) - 6, y: 222, 'text-anchor': 'end', class: 'k-vurgu-yazi' }, s).textContent = `tahmin: esnek bilet alır ${t.toFixed(2).replace('.', ',')}`;
    metin.textContent = 'Model bu yolcunun esnek bilet alma ihtimalini 0,54 buldu. SHAP her özelliğin ortalamadan ne kadar ittiğini gösteriyor; toplamları tahmini veriyor, bu yüzden aynı yolcu için her seferinde aynı açıklama çıkıyor.';
  }

  private orman() {
    let n = 1;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 140', role: 'img', 'aria-label': 'Tahmin dağılımı' }, this.kok);
    const oku = this.okumalar(['Ağaç', 'Tahmin yayılımı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      s.replaceChildren();
      const r = tohumlu(3);
      const tah: number[] = [];
      for (let d = 0; d < 40; d++) { let t = 0; for (let j = 0; j < n; j++) t += 150 + (r() - 0.5) * 120; tah.push(t / n); }
      tah.forEach((t, i) => svg('circle', { cx: 10 + (t - 60) / 180 * 600, cy: 20 + (i % 10) * 10, r: 5, class: 'k-dolu-isaret' }, s));
      svg('line', { x1: 10 + 90 / 180 * 600, x2: 10 + 90 / 180 * 600, y1: 6, y2: 130, class: 'k-vurgu' }, s);
      const sd = Math.sqrt(tah.reduce((a, t) => a + (t - 150) ** 2, 0) / tah.length);
      oku([`${n}`, `± ${sd.toFixed(1)}`]);
      metin.textContent = `Her nokta, verinin farklı bir alt örneğiyle kurulmuş ${n} ağacın ortalama talep tahmini. Gerçek değer vurgulu çizgi. Ağaç sayısı arttıkça tahminler çizginin etrafında toplanıyor: varyans düşüyor, ortalama değişmiyor.`;
    };
    this.kaydirici('Ağaç sayısı', 1, 100, 1, n, v => `${v}`, v => { n = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-ml', Ml);
