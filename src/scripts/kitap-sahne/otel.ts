/**
 * F30 otel dağıtımı. selale: 100 $'lık odanın kanal başına net şelalesi.
 * karma: doğrudan payı artınca net gelir. oda: nitelik tabanlı oda kurucu.
 * allotment: cut-off öncesi satılamayan odanın riski kimde. huni: marka
 * adı aramasında 100 adayın resmi siteye ulaşana kadar kaybı.
 */
import { Sahne, el, svg, para } from './ortak';

const KANAL = [
  { ad: 'Doğrudan (site)', kes: [['Ödeme', 2.5], ['Pazarlama', 6]] },
  { ad: 'GDS', kes: [['GDS ücreti', 4.5], ['Acente komisyonu', 10], ['Ödeme', 2.5]] },
  { ad: 'OTA (acente modeli)', kes: [['Komisyon', 18], ['Ödeme', 2.5]] },
  { ad: 'OTA (merchant)', kes: [['Marj', 22], ['VCC ve kur kesintisi', 3]] },
  { ad: 'Bed bank', kes: [['Toptancı indirimi', 25], ['Ödeme', 1.5]] },
  { ad: 'Meta arama', kes: [['Tık maliyeti', 9], ['Ödeme', 2.5], ['İptal riski', 3]] },
] as const;

class Otel extends Sahne {
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'selale';
    const f: Record<string, () => void> = { selale: () => this.selale(), karma: () => this.karma(), oda: () => this.oda(), allotment: () => this.allotment(), huni: () => this.huni() };
    (f[v] ?? f.selale)();
  }

  private selale() {
    let fiyat = 100;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.secim('Kanal', KANAL.map((x, i) => [String(i), x.ad] as [string, string]), '2', v => { secili = Number(v); ciz(); }, k);
    this.kaydirici('Oda fiyatı', 60, 300, 10, fiyat, v => `${v} $`, v => { fiyat = v; ciz(); }, k);
    const s = svg('svg', { viewBox: '0 0 620 230', role: 'img', 'aria-label': 'Brütten nete kanal şelalesi' }, this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let secili = 2;
    const ciz = () => {
      s.replaceChildren();
      const kn = KANAL[secili];
      const adimlar: [string, number][] = kn.kes.map(([a, p]) => [a, a === 'GDS ücreti' ? Math.min(p, 4.5) : fiyat * p / 100]);
      const H = 170, Y = (v: number) => 20 + H - v / fiyat * H;
      const w = 560 / (adimlar.length + 2);
      let kalan = fiyat, x = 40;
      const kutu = (x0: number, a: number, b: number, sinif: string, et: string, deg: string, i: number) => {
        const r = svg('rect', { x: x0, y: Y(Math.max(a, b)), width: w - 14, height: Math.abs(Y(a) - Y(b)), rx: 3, class: `${sinif} ko-dus` }, s);
        (r as SVGRectElement).style.animationDelay = `${i * 0.12}s`;
        svg('text', { x: x0 + (w - 14) / 2, y: Y(Math.max(a, b)) - 6, 'text-anchor': 'middle' }, s).textContent = deg;
        svg('text', { x: x0 + (w - 14) / 2, y: 222, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = et;
      };
      kutu(x, 0, fiyat, 'k-dolu-metin', 'Brüt', para(fiyat), 0); x += w;
      adimlar.forEach(([a, d], i) => { kutu(x, kalan - d, kalan, 'k-dolu-vurgu', a, `−${d.toFixed(1)}`, i + 1); kalan -= d; x += w; });
      kutu(x, 0, kalan, 'k-dolu-isaret', 'Net', para(kalan), adimlar.length + 1);
      const netler = KANAL.map(kk => fiyat - kk.kes.reduce((t, [a, p]) => t + (a === 'GDS ücreti' ? 4.5 : fiyat * p / 100), 0));
      const en = netler.indexOf(Math.max(...netler));
      metin.textContent = `${kn.ad}: ${para(fiyat)} oda otele ${para(kalan)} bırakıyor. En çok kazandıran kanal ${KANAL[en].ad.toLowerCase()} (${para(netler[en])}). GDS ücreti sabit olduğu için fiyat yükseldikçe yüzdelik kanallarla arası açılıyor.`;
    };
    ciz();
  }

  private karma() {
    let dogrudan = 25;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const pay = el('div', { class: 'ks-pay-bar' }, '', this.kok);
    const p1 = el('i', {}, '', pay), p2 = el('i', {}, '', pay);
    const oku = this.okumalar(['Oda geliri (brüt)', 'Kanal maliyeti', 'Net gelir']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const n = 1000, f = 120;
      const d = n * dogrudan / 100, o = n - d;
      const mal = d * f * 0.085 + o * f * 0.205;
      p1.style.flexGrow = String(d); p1.textContent = `Doğrudan %${dogrudan}`;
      p2.style.flexGrow = String(o); p2.textContent = `OTA %${100 - dogrudan}`;
      oku([para(n * f), para(mal), para(n * f - mal)]);
      metin.textContent = `Bin oda, oda başı 120 $. Doğrudan pay her 10 puan arttığında net gelir yaklaşık ${para(100 * f * 0.12)} artıyor; oda satmadan, yalnızca kanal değiştirerek.`;
    };
    this.kaydirici('Doğrudan rezervasyon payı', 5, 80, 5, dogrudan, v => `%${v}`, v => { dogrudan = v; ciz(); }, k);
    ciz();
  }

  private oda() {
    const N = [
      { ad: 'Manzara', s: [['Avlu', 0], ['Şehir', 15], ['Deniz', 45]] },
      { ad: 'Kat', s: [['1-3', 0], ['4-8', 10], ['Üst kat', 25]] },
      { ad: 'Yatak', s: [['İki tek', 0], ['Çift', 5], ['King', 20]] },
      { ad: 'Kahvaltı', s: [['Yok', 0], ['Var', 18]] },
    ] as const;
    const secim = N.map(() => 0);
    const kok = el('div', { class: 'ko-iki' }, '', this.kok);
    const sol = el('div', { class: 'ko-yan' }, '', kok);
    const sag = el('div', { class: 'ko-yan' }, '', kok);
    el('h3', {}, 'Otelin kendi sitesi', sag);
    const fis = el('div', { class: 'b-order' }, '', sag);
    el('h3', {}, 'OTA ekranı', sag);
    const ota = el('p', { class: 'ks-not' }, 'Standart oda · Deniz manzarası (gri: seçilemez) · Kat ve yatak "talep edilebilir"', sag);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      fis.replaceChildren();
      const ust = el('div', { class: 'b-order-ust' }, '', fis); el('b', {}, 'Oda', ust); el('span', {}, '120 $ taban', ust);
      let t = 120;
      N.forEach((n, i) => { const [ad, f] = n.s[secim[i]]; t += f; const r = el('div', { class: 'b-order-kalem' }, '', fis); r.append(`${n.ad}: ${ad}`); el('span', { style: 'margin-inline-start:auto' }, f ? `+${f} $` : '—', r); });
      el('div', { class: 'b-order-alt' }, `Toplam ${para(t)} / gece`, fis);
      ota.style.opacity = '.7';
      metin.textContent = `Oda bir kategori değil, niteliklerin toplamı: aynı "standart oda" ${para(120)} ile ${para(t)} arasında. OTA bu nitelikleri satamadığı için fark otelin kendi kanalında kalıyor.`;
    };
    N.forEach((n, i) => this.secim(n.ad, n.s.map(([a], j) => [String(j), a] as [string, string]), '0', v => { secim[i] = Number(v); ciz(); }, el('div', { class: 'kb-alan' }, '', sol)));
    ciz();
  }

  private allotment() {
    let satilan = 12, cutoff = 21;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const odalar = el('div', { class: 'ks-koltuk-izgara' }, '', this.kok);
    const oku = this.okumalar(['Blok', 'Satılan', 'Otele dönen', 'Bedeli ödenecek']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      odalar.replaceChildren();
      const donen = cutoff > 0 ? 20 - satilan : 0;
      for (let i = 0; i < 20; i++) el('i', { class: 'ks-koltuk', 'data-d': i < satilan ? 'satildi' : cutoff > 0 ? 'isleten' : 'pazarlayan' }, '', odalar);
      oku(['20 oda', `${satilan}`, `${donen}`, `${cutoff > 0 ? 0 : 20 - satilan}`]);
      metin.textContent = cutoff > 0
        ? `Allotment: acente 20 odalık bloğu tutuyor ama ödeme yok. Kalkışa ${cutoff} gün kala cut-off; satamadığı ${20 - satilan} oda bedelsiz otele dönüyor. Risk otelde.`
        : `Garanti blok: cut-off yok, acente 20 odanın hepsini ödüyor. Satamadığı ${20 - satilan} oda acentenin zararı; otel bu yüzden ona daha ucuz fiyat veriyor.`;
    };
    this.kaydirici('Satılan oda', 0, 20, 1, satilan, v => `${v}`, v => { satilan = v; ciz(); }, k);
    this.secim('Sözleşme', [['21', 'Allotment (cut-off 21 gün)'], ['0', 'Garanti blok']], '21', v => { cutoff = Number(v); ciz(); }, k);
    ciz();
  }

  private huni() {
    const ADIM = [['Otel adını aradı', 100], ['Üstte OTA reklamı gördü', 100], ['Reklama tıkladı', 48], ['OTA\'da rezervasyon yaptı', 22]] as const;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const liste = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = (savun: boolean) => {
      liste.replaceChildren();
      const adim = savun ? [['Otel adını aradı', 100], ['Üstte otelin kendi reklamı', 100], ['Resmi siteye tıkladı', 64], ['Doğrudan rezervasyon', 30]] as const : ADIM;
      adim.forEach(([ad, v], i) => {
        const s = el('div', { class: 'ks-cubuk' }, '', liste); el('span', {}, ad, s);
        const b = el('i', {}, '', s); b.style.transform = 'scaleX(0)'; el('b', {}, `${v}`, s);
        setTimeout(() => { b.style.transform = `scaleX(${v / 100})`; }, 60 + i * 140);
      });
      metin.textContent = savun
        ? 'Otel kendi adına reklam verdiğinde 30 kişi doğrudan alıyor; tık maliyeti OTA komisyonunun küçük bir parçası.'
        : 'Otelin adını arayan 100 kişiden 22\'si, otelin kendi adına verilen OTA reklamından geçip komisyonlu kanaldan aldı. Marka gaspı (brandjacking) böyle işliyor.';
    };
    this.secim('Otel', [['h', 'Kendi adına reklam vermiyor'], ['e', 'Kendi adına reklam veriyor']], 'h', v => ciz(v === 'e'), k);
    ciz(false);
  }
}

customElements.define('c-otel', Otel);
