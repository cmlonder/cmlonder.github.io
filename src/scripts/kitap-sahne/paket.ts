/**
 * F19 paketleme. sepet: ek hizmetler bavula düşer, alakart toplam ile üç
 * marka paketi karşılaştırılır. patlama: n ürün 2^n−1 paket, atomik katalog
 * doğrusal. ulcc: ucuz taban + ekler ile her şey dahil biletin kesişmesi.
 */
import { Sahne, el, svg, grafik, sayiNit, para } from './ortak';
import { ikon } from './belgeler';

const URUN = [
  { k: 'bagaj', ad: 'Bagaj', ikonAd: 'bavul', f: 35 },
  { k: 'koltuk', ad: 'Koltuk seçimi', ikonAd: 'koltuk', f: 18 },
  { k: 'yemek', ad: 'Yemek', ikonAd: 'yemek', f: 15 },
  { k: 'wifi', ad: 'Wi-Fi', ikonAd: 'wifi', f: 12 },
  { k: 'esnek', ad: 'Değişiklik hakkı', ikonAd: 'degis', f: 50 },
  { k: 'lounge', ad: 'Lounge', ikonAd: 'fincan', f: 40 },
] as const;
type UrunK = typeof URUN[number]['k'];
const MARKA: { ad: string; f: number; ic: UrunK[] }[] = [
  { ad: 'Basic', f: 0, ic: [] },
  { ad: 'Main', f: 45, ic: ['bagaj', 'koltuk', 'yemek'] },
  { ad: 'Plus', f: 110, ic: ['bagaj', 'koltuk', 'yemek', 'wifi', 'esnek', 'lounge'] },
];

class Paket extends Sahne {
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'sepet';
    if (v === 'patlama') this.patlama();
    else if (v === 'ulcc') this.ulcc();
    else this.sepet();
  }

  private sepet() {
    const taban = sayiNit(this, 'taban', 100);
    const secili = new Set<UrunK>();
    const raf = el('div', { class: 'kp-raf', role: 'group', 'aria-label': 'Ek hizmetler' }, '', this.kok);
    const alan = el('div', { class: 'kp-alan' }, '', this.kok);
    const bavul = el('div', { class: 'kp-bavul', 'aria-hidden': 'true' }, '', alan);
    const bs = svg('svg', { viewBox: '0 0 120 110' }, bavul);
    svg('rect', { x: 42, y: 6, width: 36, height: 18, rx: 6, class: 'k-cizgi' }, bs).style.strokeWidth = '4';
    svg('rect', { x: 8, y: 22, width: 104, height: 82, rx: 12, class: 'k-yuzey' }, bs).style.cssText = 'stroke:var(--c-text);stroke-width:2.5';
    const ic = el('div', { class: 'kp-ic' }, '', bavul);
    const teklifler = el('div', { class: 'ks-teklifler' }, '', alan);
    const oku = this.okumalar(['Alakart toplam', 'En ucuz yol', 'Fark']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = (yeni?: UrunK) => {
      ic.replaceChildren();
      for (const u of URUN) if (secili.has(u.k)) {
        const i = ikon(u.ikonAd, 'b-ikon kp-esya');
        if (u.k === yeni) i.setAttribute('data-dus', '');
        ic.append(i);
      }
      const alakart = taban + URUN.filter(u => secili.has(u.k)).reduce((a, u) => a + u.f, 0);
      const toplamlar = MARKA.map(m => taban + m.f + URUN.filter(u => secili.has(u.k) && !m.ic.includes(u.k)).reduce((a, u) => a + u.f, 0));
      const enIyi = toplamlar.indexOf(Math.min(...toplamlar));
      teklifler.replaceChildren();
      MARKA.forEach((m, j) => {
        const t = el('div', { class: 'ks-teklif kp-teklif' }, '', teklifler);
        if (j === enIyi) t.setAttribute('data-en-iyi', '');
        const sol = el('div', {}, '', t);
        el('b', {}, `${m.ad} ${m.f ? `(+${m.f} $)` : ''}`, sol);
        const oz = el('div', { class: 'ks-ozellik' }, '', sol);
        m.ic.forEach(k => oz.append(ikon(URUN.find(u => u.k === k)!.ikonAd)));
        const eksik = URUN.filter(u => secili.has(u.k) && !m.ic.includes(u.k));
        el('small', {}, eksik.length ? `+ ayrıca ${eksik.map(u => u.ad.toLowerCase()).join(', ')}` : 'ihtiyacın olan her şey içinde', sol);
        el('span', { class: 'ks-fiyat' }, para(toplamlar[j]), t);
      });
      oku([para(alakart), `${MARKA[enIyi].ad} ${para(toplamlar[enIyi])}`, para(alakart - toplamlar[enIyi])]);
      metin.textContent = !secili.size
        ? 'Rafta ek hizmetler var. İhtiyacın olanları bavula at; üç marka paketinin sana kaça geldiği değişsin.'
        : enIyi === 0
          ? 'Az şey istiyorsan en ucuz yol Basic bilete tek tek eklemek. Paket sana kullanmayacağın şeyi satıyor.'
          : `${MARKA[enIyi].ad} paketi, aynı şeyleri tek tek almaktan ${para(alakart - toplamlar[enIyi])} ucuz. Havayolunun paket indirimi tam bunun için: sepeti büyütüp yolcuyu bir üst markaya atlatmak.`;
    };
    for (const u of URUN) {
      const b = el('button', { type: 'button', class: 'kp-urun', 'aria-pressed': 'false' }, '', raf);
      b.append(ikon(u.ikonAd));
      el('span', {}, u.ad, b);
      el('small', {}, `${u.f} $`, b);
      b.addEventListener('click', () => {
        const var_ = secili.has(u.k);
        if (var_) secili.delete(u.k); else secili.add(u.k);
        b.setAttribute('aria-pressed', String(!var_));
        ciz(var_ ? undefined : u.k);
      });
    }
    ciz();
  }

  private patlama() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const iki = el('div', { class: 'ko-iki' }, '', this.kok);
    const sol = el('div', { class: 'ko-yan' }, '', iki);
    el('h3', {}, 'Hazır paket satırları', sol);
    const izgara = svg('svg', { viewBox: '0 0 320 210', role: 'img', 'aria-label': 'Paket sayısı noktaları' }, sol);
    const sag = el('div', { class: 'ko-yan' }, '', iki);
    el('h3', {}, 'Atomik katalog', sag);
    const katalog = el('div', { class: 'kp-katalog' }, '', sag);
    const oku = this.okumalar(['Ürün', 'Olası paket', 'Katalog satırı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let onceki = 0;
    const ciz = (n: number) => {
      const p = 2 ** n - 1;
      izgara.replaceChildren();
      const sut = 40, r = 3;
      for (let i = 0; i < p; i++) {
        const c = svg('circle', { cx: 4 + (i % sut) * 8, cy: 4 + Math.floor(i / sut) * 8, r, class: i < onceki ? 'k-dolu-soluk' : 'k-dolu-vurgu' }, izgara);
        if (i >= onceki) { c.classList.add('kp-nokta'); c.style.animationDelay = `${Math.min(0.6, (i - onceki) * 0.002)}s`; }
      }
      katalog.replaceChildren();
      for (let i = 0; i < n; i++) {
        const u = URUN[i % URUN.length];
        const d = el('div', { class: 'kp-satir' }, '', katalog);
        d.append(ikon(u.ikonAd)); el('span', {}, i < URUN.length ? u.ad : `${u.ad} ${Math.floor(i / URUN.length) + 1}`, d);
      }
      onceki = p;
      oku([`${n}`, p.toLocaleString('tr-TR'), `${n}`]);
      metin.textContent = n <= 3
        ? `${n} üründen ${p} farklı paket çıkıyor. Henüz elle yönetilebilir.`
        : `${n} ürün ${p.toLocaleString('tr-TR')} pakete patlıyor. Her paketi ayrı fiyat satırı olarak dosyalamak imkânsızlaşıyor; atomik katalogda ise ${n} satır yetiyor, paket satış anında kuruluyor.`;
    };
    this.kaydirici('Ürün sayısı', 1, 10, 1, 3, v => `${v}`, ciz, k);
    ciz(3);
  }

  private ulcc() {
    const fsc = sayiNit(this, 'fsc', 160), taban = sayiNit(this, 'taban', 25);
    const ekler = [35, 30, 18, 15, 12, 20, 10];
    const adlar = ['bagaj', 'kabin çantası', 'koltuk', 'yemek', 'Wi-Fi', 'öncelikli biniş', 'baskı/check-in'];
    let bagaj = 35;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const g = grafik(this.kok, { h: 240, etiket: 'Ucuz taban bilet artı ekler ve her şey dahil bilet' });
    const oku = this.okumalar(['Bagajsız yolcu', 'Bagajlı yolcu', 'Kesişme']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const e = [bagaj, ...ekler.slice(1)];
      const n = e.length;
      const kum = [taban]; e.forEach(x => kum.push(kum[kum.length - 1] + x));
      g.olcek(0, n, 0, Math.max(kum[n], fsc) * 1.1, 'eklenen hizmet', 'toplam', n2 => `${Math.round(n2)}`, n2 => `${Math.round(n2)}$`, n);
      g.katman.replaceChildren();
      g.yol([[0, fsc], [n, fsc]], 'k-hat');
      svg('text', { x: g.x(0) + 6, y: g.y(fsc) + 18 }, g.katman).textContent = `Her şey dahil ${fsc} $`;
      const basamak: [number, number][] = [];
      kum.forEach((v, i) => { basamak.push([i, v]); if (i < n) basamak.push([i + 1, v]); });
      g.yol(basamak, 'k-vurgu');
      kum.forEach((v, i) => {
        svg('circle', { cx: g.x(i), cy: g.y(v), r: 5, class: 'k-dolu-vurgu' }, g.katman);
        if (i) svg('text', { x: g.x(i) + (i < n ? 6 : -8), y: g.y(v) - 9, 'text-anchor': i < n ? 'start' : 'end', class: 'k-kucuk' }, g.katman).textContent = adlar[i - 1];
      });
      const kes = kum.findIndex(v => v > fsc);
      if (kes > 0) {
        svg('line', { x1: g.x(kes), x2: g.x(kes), y1: g.T, y2: g.H - g.B, class: 'k-isaret' }, g.katman);
        svg('text', { x: g.x(kes) + (kes > n * 0.6 ? -6 : 6), y: g.H - g.B - 26, 'text-anchor': kes > n * 0.6 ? 'end' : 'start', class: 'k-vurgu-yazi' }, g.katman).textContent = `${kes}. ekte pahalılaştı`;
      }
      oku([para(taban), para(taban + bagaj), kes > 0 ? `${kes}. ek` : 'yok']);
      metin.textContent = `Bagajsız yolcu ${para(taban)} ödüyor, bagajlı ${para(taban + bagaj)}. Eskiden ikisi de aynı bileti alıyordu: bagajsız yolcu bagajlıyı sübvanse ediyordu. ${kes > 0 ? `Burada ${kes}. ekten sonra ucuz bilet her şey dahilden pahalı.` : 'Bu ayarda ucuz bilet hiçbir noktada pahalıya geçmiyor.'}`;
    };
    this.kaydirici('Bagaj ücreti', 0, 80, 5, bagaj, v => `${v} $`, v => { bagaj = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-paket', Paket);
