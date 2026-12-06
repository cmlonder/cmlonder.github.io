/**
 * F18 davranışsal fiyatlama: çerçeve ve kayıptan kaçınma (tepki ibresi),
 * beklenti teorisi S eğrisi, yem (decoy) etkisi, çıpa çarkı, damlama fiyat.
 * Sayılar ders kitabı değerleri (λ ≈ 2,25, α ≈ 0,88); okur kaydırıcıyla oynar.
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu, para } from './ortak';
import { ikon } from './belgeler';

const deger = (x: number, l: number, a: number) => x >= 0 ? Math.pow(x, a) : -l * Math.pow(-x, a);

/** Yarım daire ibre; döndürülen `ayarla(-1..1)`. */
function ibre(parent: Element, baslik: string) {
  const kutu = el('div', { class: 'kt-ibre' }, '', parent);
  const s = svg('svg', { viewBox: '0 0 200 118', role: 'img', 'aria-label': baslik }, kutu);
  svg('path', { d: 'M20 100 A80 80 0 0 1 100 20', class: 'k-alan-vurgu kt-yay' }, s).style.cssText = 'fill:none;stroke:var(--c-accent);stroke-width:14;opacity:.35';
  svg('path', { d: 'M100 20 A80 80 0 0 1 180 100', class: 'kt-yay' }, s).style.cssText = 'fill:none;stroke:var(--c-mark);stroke-width:14;opacity:.35';
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1 - i / 8);
    svg('line', { x1: 100 + 66 * Math.cos(a), y1: 100 - 66 * Math.sin(a), x2: 100 + 72 * Math.cos(a), y2: 100 - 72 * Math.sin(a), class: 'k-cizgi' }, s);
  }
  svg('text', { x: 18, y: 116, class: 'k-kucuk' }, s).textContent = 'öfke';
  svg('text', { x: 182, y: 116, 'text-anchor': 'end', class: 'k-kucuk' }, s).textContent = 'memnun';
  const ig = svg('g', { class: 'kt-igne' }, s);
  svg('line', { x1: 100, y1: 100, x2: 100, y2: 32, class: 'k-hat' }, ig);
  svg('circle', { cx: 100, cy: 100, r: 7, class: 'k-dolu-metin' }, s);
  const yazi = el('p', { class: 'kt-ibre-ad' }, baslik, kutu);
  return {
    yazi,
    ayarla(v: number) { (ig as SVGGElement).style.transform = `rotate(${Math.max(-1, Math.min(1, v)) * 88}deg)`; },
  };
}

class Tuzak extends Sahne {
  private varyant = 'cerceve';
  private lambda = 2.25; private alfa = 0.88;

  protected kur() {
    this.varyant = this.getAttribute('varyant') ?? 'cerceve';
    const f: Record<string, () => void> = { cerceve: () => this.cerceve(), egri: () => this.egri(), yem: () => this.yem(), cipa: () => this.cipa(), damla: () => this.damla() };
    (f[this.varyant] ?? f.cerceve)();
  }

  /** Aynı 15 $ iki çerçevede: kazanç (indirim) ve kayıp (ek ücret / hak kaldırma). */
  private cerceve() {
    const taban = sayiNit(this, 'taban', 200), fark = sayiNit(this, 'fark', 15);
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kartlar = el('div', { class: 'kt-kartlar' }, '', this.kok);
    const kartA = el('button', { type: 'button', class: 'kt-kart', 'aria-pressed': 'false' }, '', kartlar);
    kartA.append(ikon('bavul'));
    el('b', {}, para(taban + fark), kartA);
    el('small', {}, 'Bagaj dahil', kartA);
    const kartB = el('button', { type: 'button', class: 'kt-kart', 'aria-pressed': 'false' }, '', kartlar);
    kartB.append(ikon('bilet'));
    el('b', {}, `${para(taban)} + ${para(fark)}`, kartB);
    el('small', {}, 'Bilet, bagaj ayrıca', kartB);
    const ibreler = el('div', { class: 'kt-ibreler' }, '', this.kok);
    const kaz = ibre(ibreler, `Bagaj hakkı eklendi: +${fark} $ değer`);
    const kay = ibre(ibreler, `Bagaj hakkı kaldırıldı: −${fark} $ değer`);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, 'İki teklif aynı para. Hangisini daha adil bulduğunu seç.', this.kok);
    let secilen = '';
    const ciz = () => {
      const o = Math.pow(fark, this.alfa) * 2.4;
      kaz.ayarla(deger(fark, this.lambda, this.alfa) / o);
      kay.ayarla(deger(-fark, this.lambda, this.alfa) / o);
      const oran = this.lambda;
      metin.textContent = (secilen ? (secilen === 'A'
        ? 'Çoğu okur da paketi seçiyor: hiçbir şey eksilmiyor, kayıp hissi yok. '
        : 'Ayrık fiyatı seçtin; yine de çoğu yolcu ek ücreti ayrı görünce cezalandırılmış hissediyor. ') : '')
        + `Aynı ${fark} $ kaybedildiğinde kazanıldığındakinin ${oran.toFixed(1).replace('.', ',')} katı acı veriyor; ibreler bu yüzden simetrik değil.`;
    };
    for (const [b, ad] of [[kartA, 'A'], [kartB, 'B']] as const) b.addEventListener('click', () => {
      secilen = ad; kartA.setAttribute('aria-pressed', String(ad === 'A')); kartB.setAttribute('aria-pressed', String(ad === 'B')); ciz();
    });
    this.kaydirici('Kayıptan kaçınma λ', 1, 4, 0.05, this.lambda, v => v.toFixed(2).replace('.', ','), v => { this.lambda = v; ciz(); }, k);
    ciz();
  }

  /** Beklenti teorisi değer fonksiyonu; WTA ile WTP farkı aynı eğriden. */
  private egri() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 270, etiket: 'Beklenti teorisi değer fonksiyonu' });
    const oku = this.okumalar(['+15 $ hissi', '−15 $ hissi', 'Kupayı satma (WTA)', 'Kupayı alma (WTP)']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const l = this.lambda, a = this.alfa;
      const M = 100;
      const yM = l * Math.pow(M, a);
      g.olcek(-M, M, -yM, Math.pow(M, a) * 1.2, 'kazanç / kayıp ($)', 'hissedilen değer', n => `${Math.round(n)}`, n => `${Math.round(n)}`, 4);
      g.katman.replaceChildren();
      svg('line', { x1: g.x(0), x2: g.x(0), y1: g.T, y2: g.H - g.B, class: 'k-cizgi' }, g.katman);
      svg('line', { x1: g.L, x2: g.W - g.R, y1: g.y(0), y2: g.y(0), class: 'k-cizgi' }, g.katman);
      const nok: [number, number][] = [];
      for (let x = -M; x <= M; x += 2) nok.push([x, deger(x, l, a)]);
      g.yol(nok.filter(([x]) => x <= 0), 'k-vurgu');
      g.yol(nok.filter(([x]) => x >= 0), 'k-hat');
      for (const [x, ad, sinif] of [[15, 'indirim +15', 'k-dolu-metin'], [-15, 'bagaj hakkı kaldırıldı', 'k-dolu-vurgu']] as const) {
        svg('circle', { cx: g.x(x), cy: g.y(deger(x, l, a)), r: 7, class: sinif }, g.katman);
        svg('text', { x: g.x(x) + (x > 0 ? -10 : 12), y: g.y(deger(x, l, a)) + (x > 0 ? -12 : 22), 'text-anchor': x > 0 ? 'end' : 'start', class: x > 0 ? '' : 'k-vurgu-yazi' }, g.katman).textContent = ad;
      }
      const wtp = 5, wta = wtp * l;
      oku([deger(15, l, a).toFixed(1), deger(-15, l, a).toFixed(1), para(wta), para(wtp)]);
      metin.textContent = `Eğri kayıp tarafında ${l.toFixed(2).replace('.', ',')} kat dik. Kupayı eline alan öğrenci onu ${para(wta)} altına satmıyor, almayan ${para(wtp)} üstüne vermiyor. Havayolu bir hakkı kaldırınca yolcu eğrinin sol, dik tarafına düşüyor.`;
    };
    this.kaydirici('Kayıptan kaçınma λ', 1, 4, 0.05, this.lambda, v => v.toFixed(2).replace('.', ','), v => { this.lambda = v; ciz(); }, k);
    this.kaydirici('Duyarlılık azalması α', 0.5, 1, 0.01, this.alfa, v => v.toFixed(2).replace('.', ','), v => { this.alfa = v; ciz(); }, k);
    ciz();
  }

  /** Yem etkisi: Basic, Flex ve Flex'e baskın olunan bir yem. 100 sanal yolcu. */
  private yem() {
    const r = tohumlu(sayiNit(this, 'tohum', 11));
    const B = 100, F = 160;
    const prim = Array.from({ length: 100 }, () => 15 + r() * 62); // Flex'e ödemeye razı oldukları fark
    let yemVar = false, yemFiyat = 150;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const anahtar = el('label', { class: 'ks-anahtar' }, '', k);
    const kutu = el('input', { type: 'checkbox' }, '', anahtar) as HTMLInputElement;
    anahtar.append('Yemi rafa koy');
    const kay = this.kaydirici('Yem fiyatı', 110, 175, 5, yemFiyat, v => `${v} $`, v => { yemFiyat = v; ciz(); }, k);
    const kolon = el('div', { class: 'ks-kolonlar' }, '', this.kok);
    const oku = this.okumalar(['Basic', 'Flex', 'Yem', 'Kişi başı gelir']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    kutu.addEventListener('change', () => { yemVar = kutu.checked; kay.disabled = !yemVar; ciz(); });
    kay.disabled = true;
    const ciz = () => {
      // Yem Flex'ten biraz ucuz ama belirgin kötü (bagaj yok): Flex'i "neredeyse bedava yükseltme" gösterir.
      const etki = yemVar ? Math.max(0, 1 - (F - yemFiyat) / 60) * 30 : 0;
      const kutuK: Record<string, number[]> = { Basic: [], Flex: [], Yem: [] };
      prim.forEach((p, i) => {
        const etkin = p + etki;
        if (yemVar && p > 55 && yemFiyat < F - 40 && p < 62) kutuK.Yem.push(i);
        else if (etkin >= F - B) kutuK.Flex.push(i);
        else kutuK.Basic.push(i);
      });
      const eski = new Map([...kolon.querySelectorAll<HTMLElement>('[data-y]')].map(e => [e.dataset.y!, e.getBoundingClientRect()]));
      kolon.replaceChildren();
      const ad = { Basic: `Basic · ${B} $`, Flex: `Flex · ${F} $ · bagaj + değişiklik`, Yem: yemVar ? `Flex Light · ${yemFiyat} $ · bagajsız` : 'Yem yok' };
      for (const [kAd, liste] of Object.entries(kutuK)) {
        const kk = el('div', { class: 'ks-kolon' }, '', kolon);
        if (kAd === 'Yem' && !yemVar) kk.style.opacity = '.4';
        el('h4', {}, ad[kAd as keyof typeof ad], kk);
        const ic = el('div', {}, '', kk);
        liste.forEach(i => { const s = ikon('kisi', `b-ikon ks-yolcu${kAd === 'Flex' ? ' ks-is' : ''}`); s.dataset.y = String(i); ic.append(s); });
      }
      kolon.querySelectorAll<HTMLElement>('[data-y]').forEach(e => {
        const a = eski.get(e.dataset.y!); if (!a) return;
        const b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
        if (!dx && !dy) return;
        e.style.transition = 'none'; e.style.transform = `translate(${dx}px, ${dy}px)`;
        requestAnimationFrame(() => { e.style.transition = ''; e.style.transform = ''; });
      });
      const gelir = kutuK.Basic.length * B + kutuK.Flex.length * F + kutuK.Yem.length * yemFiyat;
      oku([`${kutuK.Basic.length}`, `${kutuK.Flex.length}`, `${kutuK.Yem.length}`, para(gelir / 100)]);
      metin.textContent = !yemVar
        ? 'İki seçenek var: yolcunun çoğu Basic ile Flex arasındaki 60 $ farkı tartıyor ve ucuzu alıyor. Yemi rafa koy.'
        : etki > 5
          ? `Flex Light neredeyse Flex fiyatında ama bagajsız. Kimse onu almak zorunda değil; işi Flex'i kelepir göstermek. Flex'e geçen yolcu sayısı ${kutuK.Flex.length}.`
          : 'Yem Flex\'ten çok ucuz kalınca baskın olunan bir seçenek olmaktan çıkıyor, kendi müşterisini çalıyor. Fiyatını Flex\'e yaklaştır.';
    };
    ciz();
  }

  /** Çıpa çarkı: 10 ya da 65'te duran çark, ardından tahmin. */
  private cipa() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const sahne = el('div', { class: 'kt-cark-alan' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 200 200', class: 'kt-cark-svg', role: 'img', 'aria-label': 'Şans çarkı' }, sahne);
    const cark = svg('g', { class: 'kt-cark' }, s);
    for (let i = 0; i < 20; i++) {
      const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2;
      svg('path', { d: `M100 100 L${100 + 90 * Math.sin(a0)} ${100 - 90 * Math.cos(a0)} A90 90 0 0 1 ${100 + 90 * Math.sin(a1)} ${100 - 90 * Math.cos(a1)} Z`, class: i % 2 ? 'k-yuzey' : 'k-zemin', stroke: 'currentColor', 'stroke-opacity': '.15' }, cark);
      const am = (a0 + a1) / 2;
      const t = svg('text', { x: 100 + 70 * Math.sin(am), y: 100 - 70 * Math.cos(am) + 4, 'text-anchor': 'middle', class: 'k-kucuk' }, cark);
      t.textContent = String(i * 5);
    }
    svg('path', { d: 'M100 2 l-8 -0 l8 16 l8 -16 z', class: 'k-dolu-vurgu' }, s);
    svg('circle', { cx: 100, cy: 100, r: 10, class: 'k-dolu-metin' }, s);
    const sag = el('div', { class: 'kt-cark-yan' }, '', sahne);
    el('p', { class: 'ks-not' }, 'Soru: Afrika ülkelerinin BM içindeki payı yüzde kaç?', sag);
    const cubuklar = el('div', { class: 'ks-cubuklar' }, '', sag);
    const satir = (ad: string) => { const d = el('div', { class: 'ks-cubuk' }, '', cubuklar); el('span', {}, ad, d); const i = el('i', {}, '', d); const b = el('b', {}, '–', d); i.style.transform = 'scaleX(0)'; return { i, b }; };
    const s10 = satir('Çark 10 gösterdi'), s65 = satir('Çark 65 gösterdi');
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, 'Çarkı çevir. Çarkın sayısı soruyla hiç ilgili değil.', this.kok);
    let tur = 0, aci = 0;
    this.dugme('Çarkı çevir', () => {
      const hedef = tur % 2 ? 65 : 10;
      aci += 360 * 3 + ((360 - hedef / 5 * 18 - 9) - (aci % 360) + 720) % 360;
      (cark as SVGGElement).style.transform = `rotate(${aci}deg)`;
      tur++;
      const bitir = () => {
        const sat = hedef === 10 ? s10 : s65, ort = hedef === 10 ? 25 : 45;
        sat.i.style.transform = `scaleX(${ort / 60})`; sat.b.textContent = `%${ort}`;
        metin.textContent = hedef === 10
          ? 'Çark 10 gösterince denekler ortalama %25 tahmin etti. Bir kez daha çevir.'
          : 'Çark 65 gösterince ortalama %45. Aynı soru, alakasız bir sayı ve 20 puan fark. Havayolu ekranında önce görünen 900 $\'lık uçuş, sonraki 35 $\'lık koltuğu böyle küçültür.';
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) bitir(); else setTimeout(bitir, 1900);
    }, k, 'ks-dugme ks-birincil');
  }

  /** Damlama fiyat: satın alma adımlarında toplam damla damla artar. */
  private damla() {
    const adimlar = [
      { ad: 'Arama sonucu', ek: 0, not: 'Ekranda görünen fiyat' },
      { ad: 'Koltuk seçimi', ek: 18, not: 'Standart koltuk' },
      { ad: 'Kabin bagajı', ek: 35, not: 'Büyük kabin çantası' },
      { ad: 'Hizmet bedeli', ek: 12, not: 'Kartla ödeme' },
      { ad: 'Vergi ve harçlar', ek: 24, not: 'Son ekranda' },
    ];
    const taban = sayiNit(this, 'taban', 49);
    let i = 0;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const liste = el('ol', { class: 'ks-adimlar kt-damla' }, '', this.kok);
    const toplam = el('p', { class: 'kt-toplam', 'aria-live': 'polite' }, '', this.kok);
    const kova = el('div', { class: 'kt-kova' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      liste.replaceChildren();
      let t = taban;
      adimlar.forEach((a, j) => {
        if (j <= i) t += a.ek;
        const li = el('li', {}, `${a.ad}${a.ek ? ` +${a.ek} $` : ` ${taban} $`} · ${a.not}`, liste);
        if (j < i) li.setAttribute('data-bitti', ''); if (j === i) li.setAttribute('data-on', '');
      });
      toplam.textContent = `Toplam ${para(t)}  (ilk görülen ${para(taban)})`;
      kova.replaceChildren();
      adimlar.slice(1, i + 1).forEach((a, j) => { const d = el('i', { title: a.ad }, `+${a.ek}`, kova); d.style.animationDelay = `${j === i - 1 ? 0 : 0}s`; if (j < i - 1) d.style.animation = 'none'; });
      metin.textContent = i < adimlar.length - 1
        ? 'Her adım küçük bir tutar ekliyor. Tek başına hiçbiri vazgeçirecek kadar büyük değil.'
        : `Yolcu ${para(taban)} için başladı, ${para(t)} ödüyor: %${Math.round((t / taban - 1) * 100)} fazla. Bu yüzden birçok ülke artık ilk ekranda tam fiyatı istiyor.`;
      ileri.disabled = i >= adimlar.length - 1;
    };
    const ileri = this.dugme('Sonraki adım', () => { i++; ciz(); }, k, 'ks-dugme ks-birincil');
    this.dugme('Baştan', () => { i = 0; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-tuzak', Tuzak);
