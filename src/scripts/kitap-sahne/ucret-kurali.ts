/**
 * F20 ücret kuralları ve ATPCO. Varyantlar:
 * - kural (varsayılan): yolculuğu kaydır, kural kategorileri yeşil/kırmızı yansın
 *   (Cat 2 gün/saat, Cat 3 sezon, Cat 5 erken alım, Cat 6/7 min/max kalış, Cat 8 stopover).
 * - katman: bilet fiyatının katmanları (taban, YQ/YR, vergi, ek hizmet) açılıp kapanır.
 * - fbc: fare basis kodu çözücü.
 * - rota: uçulan mil ile MPM yarışı, aşımda %5-%25 ek ücret.
 * - mola: bekleme süresi uzadıkça aktarma molaya (stopover) dönüşür.
 * - degisim: değişiklik ücreti ve fiyat farkı; 24 saat kuralı; waiver.
 * - yolculuk: OW, RT, CT, open jaw sınıflandırıcı.
 * - patlama: bölme noktası ve uçuş sayısıyla fiyatlama kombinasyonları.
 * - dosyalama: ATPCO dosyalama saatleri ve acente ekranına düşme anı.
 */
import { Sahne, el, svg, para } from './ortak';
import { binisKarti } from './belgeler';

type Varyant = 'kural' | 'katman' | 'fbc' | 'rota' | 'mola' | 'degisim' | 'yolculuk' | 'patlama' | 'dosyalama';

class UcretKurali extends Sahne {
  private alan!: HTMLDivElement;
  private metin!: HTMLParagraphElement;

  protected kur() {
    const v = (this.getAttribute('varyant') as Varyant) || 'kural';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.alan = el('div', { class: 'ks-belge-alan' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this[v](k);
  }

  private rozet(ad: string, ok: boolean, neden: string) {
    const r = el('div', { class: `ks-rozet${ok ? '' : ' ks-rozet-red'}` }, '', this.alan);
    el('b', {}, ok ? '✓' : '✕', r); el('span', {}, ad, r); el('small', {}, neden, r);
  }

  private kural(k: HTMLElement) {
    let erken = 10, kalis = 4, cmt = true, gun = 2;
    const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const ciz = () => {
      this.alan.replaceChildren();
      const r = el('div', { class: 'ks-rozetler' }, '', this.alan);
      const eski = this.alan; this.alan = r;
      this.rozet('Cat 2 gün/saat', gun < 4, gun < 4 ? 'Pzt-Per kalkış' : 'hafta sonu kalkışı yasak');
      this.rozet('Cat 3 sezon', true, 'düşük sezon');
      this.rozet('Cat 5 erken alım', erken >= 14, erken >= 14 ? `${erken} gün önce` : `en az 14 gün, sen ${erken}`);
      this.rozet('Cat 6 min kalış', cmt, cmt ? 'Cumartesi gecesi var' : 'Cumartesi gecesi kalmalı');
      this.rozet('Cat 7 max kalış', kalis <= 30, kalis <= 30 ? `${kalis} gün` : '30 günü aştı');
      this.alan = eski;
      const tamam = erken >= 14 && cmt && kalis <= 30 && gun < 4;
      this.metin.textContent = tamam ? 'Bütün kategoriler geçti: bu yolculuk Q ücretiyle 220 $ satılabilir.' : 'Bir kategori bile kalırsa bu ücret bu yolculuğa uygulanamaz; sistem bir üst ücrete geçer. Kırmızı olanı düzelt.';
    };
    this.kaydirici('Kaç gün önce alınıyor', 0, 60, 1, erken, v => `${v} gün`, v => { erken = v; ciz(); }, k);
    this.kaydirici('Kalış süresi', 1, 45, 1, kalis, v => `${v} gün`, v => { kalis = v; ciz(); }, k);
    this.kaydirici('Kalkış günü', 0, 6, 1, gun, v => GUN[v], v => { gun = v; ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox', checked: '' }, '', a) as HTMLInputElement;
    a.append('Cumartesi gecesi orada');
    c.addEventListener('change', () => { cmt = c.checked; ciz(); });
    ciz();
  }

  private katman(k: HTMLElement) {
    const K = [{ ad: 'Taban ücret', v: 180, on: true }, { ad: 'YQ/YR taşıyıcı ek ücreti', v: 95, on: true }, { ad: 'Vergi ve harçlar', v: 62, on: true }, { ad: 'Bagaj', v: 45, on: false }, { ad: 'Koltuk', v: 18, on: false }];
    const ciz = () => {
      this.alan.replaceChildren();
      const bar = el('div', { class: 'ks-yigin' }, '', this.alan);
      const top = K.filter(x => x.on).reduce((a, x) => a + x.v, 0);
      K.forEach((x, i) => { const s = el('i', { 'data-i': String(i) }, x.on ? `${x.v} $` : '', bar); s.style.flexGrow = x.on ? String(x.v) : '0'; s.title = x.ad; });
      el('b', { class: 'ks-toplam' }, `Toplam ${para(top)}`, this.alan);
      this.metin.textContent = `İlanda görünen "${para(K[0].v)}'dan başlayan" fiyat ile yolcunun ödediği arasındaki makas: taşıyıcı ek ücreti ve vergiler tabanın ${Math.round((K[1].v + K[2].v) / K[0].v * 100)}%'i kadar.`;
    };
    K.forEach(x => { const a = el('label', { class: 'ks-anahtar' }, '', k); const c = el('input', { type: 'checkbox', ...(x.on ? { checked: '' } : {}) }, '', a) as HTMLInputElement; a.append(x.ad); c.addEventListener('change', () => { x.on = c.checked; ciz(); }); });
    ciz();
  }

  private fbc(k: HTMLElement) {
    const P = [['K', 'Rezervasyon sınıfı (RBD): K'], ['L', 'Sezon: L = low (düşük sezon)'], ['14', 'Erken alım: en az 14 gün önce'], ['RT', 'Gidiş-dönüş (round trip)'], ['NR', 'İade edilmez (non-refundable)']];
    const kod = el('div', { class: 'ks-bilet-no ks-fbc' }, '', this.alan);
    P.forEach(([p, ac], i) => { const b = el('button', { type: 'button', class: 'ks-fbc-p' }, p, kod); b.addEventListener('click', () => { kod.querySelectorAll('button').forEach(x => x.removeAttribute('data-on')); b.toggleAttribute('data-on', true); this.metin.textContent = ac; }); if (!i) b.toggleAttribute('data-on', true); });
    void k;
    this.metin.textContent = P[0][1] + '. Kodun parçalarına bas: her harf bir kurala karşılık geliyor; aynı harf başka havayolunda başka anlama gelebilir.';
  }

  private rota(k: HTMLElement) {
    const ROTA = [{ ad: 'IST-FRA-JFK', mil: 5150 }, { ad: 'IST-MUC-LHR-JFK', mil: 5420 }, { ad: 'IST-DOH-LHR-JFK', mil: 6700 }, { ad: 'IST-DXB-FRA-JFK', mil: 7400 }];
    const TPM = 5000, MPM = 6000;
    const ciz = (i: number) => {
      this.alan.replaceChildren();
      const r = ROTA[i], oran = r.mil / MPM;
      const ek = oran <= 1 ? 0 : oran <= 1.05 ? 5 : oran <= 1.10 ? 10 : oran <= 1.15 ? 15 : oran <= 1.20 ? 20 : oran <= 1.25 ? 25 : -1;
      const s = svg('svg', { viewBox: '0 0 620 90', role: 'img', 'aria-label': 'Uçulan mil ve MPM' }, this.alan);
      const x = (m: number) => 10 + m / 8000 * 600;
      svg('rect', { x: 10, y: 14, width: x(r.mil) - 10, height: 22, rx: 4, class: ek === 0 ? 'k-dolu-isaret k-gecis' : 'k-dolu-vurgu k-gecis' }, s);
      svg('text', { x: 16, y: 30, class: 'k-dolu-zemin' }, s).textContent = `${r.ad}: ${r.mil} mil`;
      for (const [m, ad] of [[TPM, 'TPM'], [MPM, 'MPM'], [MPM * 1.25, 'MPM +%25']] as const) {
        svg('line', { x1: x(m), x2: x(m), y1: 6, y2: 60, class: 'k-hat' }, s).style.strokeDasharray = '3 3';
        svg('text', { x: x(m), y: 76, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = `${ad} ${Math.round(m)}`;
      }
      this.metin.textContent = ek < 0 ? 'Rota MPM\'i %25\'ten fazla aşıyor: bu ücretle uçulamaz, bilet ara noktalarda bölünüp yeniden fiyatlanmalı.' : ek ? `Uçulan mil MPM'i aşıyor: ücret %${ek} artırılıyor (EMS ${ek}M).` : 'Uçulan mil MPM\'in altında; dolambaçlı da olsa aynı ücretle uçulabilir.';
    };
    this.secim('Rota', ROTA.map((r, i) => [String(i), r.ad] as [string, string]), '0', v => ciz(Number(v)), k);
    ciz(0);
  }

  private mola(k: HTMLElement) {
    let saat = 3;
    const ciz = () => {
      this.alan.replaceChildren();
      const s = svg('svg', { viewBox: '0 0 620 80', role: 'img', 'aria-label': 'Aktarma beklemesi' }, this.alan);
      const x = (h: number) => 10 + Math.min(h, 72) / 72 * 600;
      svg('rect', { x: 10, y: 20, width: x(24) - 10, height: 26, rx: 4, class: 'k-alan-isaret' }, s);
      svg('rect', { x: x(saat) - 3, y: 14, width: 6, height: 38, rx: 3, class: 'k-dolu-vurgu k-gecis' }, s);
      svg('line', { x1: x(4), x2: x(4), y1: 10, y2: 56, class: 'k-hat' }, s).style.strokeDasharray = '3 3';
      svg('line', { x1: x(24), x2: x(24), y1: 10, y2: 56, class: 'k-hat' }, s).style.strokeDasharray = '3 3';
      svg('text', { x: x(4), y: 72, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = '4 sa (iç hat)';
      svg('text', { x: x(24), y: 72, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = '24 sa (dış hat)';
      const dis = saat > 24;
      this.metin.textContent = dis ? `${saat} saat: dış hatta 24 saati aştı, bu artık stopover (mola). Ücretin Cat 8 kuralı izin veriyorsa ek ücretle, vermiyorsa bilet iki ayrı ücrete bölünür.` : `${saat} saat: dış hatta hâlâ bağlantı. Ücret tek parça kalır.`;
    };
    this.kaydirici('Aktarma noktasında bekleme', 1, 72, 1, saat, v => `${v} saat`, v => { saat = v; ciz(); }, k);
    ciz();
  }

  private degisim(k: HTMLElement) {
    let saat = 30, eski = 320, yeni = 410, ceza = 75, gonullu = true;
    const ciz = () => {
      this.alan.replaceChildren();
      const iptal24 = saat <= 24;
      const odeme = !gonullu ? 0 : iptal24 ? 0 : ceza + Math.max(0, yeni - eski);
      binisKarti(this.alan, { ad: 'YOLCU/ORNEK', rota: ['IST', 'LHR'], ucus: 'XX 101', koltuk: '14A', durum: !gonullu ? 'havayolu değiştirdi' : iptal24 ? '24 saat içinde' : 'değişiklik' });
      const r = el('div', { class: 'ks-rozetler' }, '', this.alan);
      const eskiA = this.alan; this.alan = r;
      this.rozet('Değişiklik ücreti', !gonullu || iptal24, !gonullu ? 'waiver: sıfır' : iptal24 ? 'cezasız pencere' : `${ceza} $`);
      this.rozet('Fiyat farkı', !gonullu || iptal24 || yeni <= eski, `${Math.max(0, yeni - eski)} $`);
      this.alan = eskiA;
      el('b', { class: 'ks-toplam' }, `Yolcunun ödediği: ${para(odeme)}`, this.alan);
      this.metin.textContent = !gonullu ? 'Gönülsüz değişiklik: uçuşu havayolu değiştirdi, waiver kodu ceza ve farkı sıfırlıyor.' : iptal24 ? 'Satın almadan sonraki 24 saat içinde (ve kalkışa 7 günden fazla varken) bilet cezasız iptal edilebiliyor.' : 'Ücret "değişiklik ücreti yok" dese bile fiyat farkı hep ödeniyor: yeni uçuş pahalıysa aradaki fark yolcudan.';
    };
    this.kaydirici('Satın almadan bu yana', 1, 72, 1, saat, v => `${v} saat`, v => { saat = v; ciz(); }, k);
    this.kaydirici('Yeni uçuşun fiyatı', 200, 600, 10, yeni, v => `${v} $`, v => { yeni = v; ciz(); }, k);
    this.secim('Kim istedi', [['g', 'Yolcu'], ['h', 'Havayolu']], 'g', v => { gonullu = v === 'g'; ciz(); }, k);
    void eski; void ceza;
    ciz();
  }

  private yolculuk(k: HTMLElement) {
    const TIP: [string, string[], string][] = [
      ['OW', ['IST', 'LHR'], 'Tek yön: dönüş yok. Tek yön ücret, gidiş-dönüşün yarısı değildir.'],
      ['RT', ['IST', 'LHR', 'IST'], 'Gidiş-dönüş: aynı noktaya, aynı rotadan geri.'],
      ['CT', ['IST', 'LHR', 'JFK', 'IST'], 'Daire (circle trip): çıkılan yere başka rotadan dönülüyor.'],
      ['OJ', ['IST', 'LHR', '(kara)', 'MAN', 'IST'], 'Open jaw: LHR\'ye inip MAN\'dan dönüyor; arası kara yolu (ARNK).'],
    ];
    const ciz = (i: number) => {
      this.alan.replaceChildren();
      const yol = el('div', { class: 'ks-duraklar' }, '', this.alan);
      TIP[i][1].forEach((d, j) => { const s = el('div', { class: 'ks-durak' }, d, yol); s.style.animationDelay = `${j * 100}ms`; if (d === '(kara)') s.style.borderStyle = 'dashed'; });
      this.metin.textContent = `${TIP[i][0]}: ${TIP[i][2]}`;
    };
    this.secim('Yolculuk', TIP.map((t, i) => [String(i), t[0]] as [string, string]), '1', v => ciz(Number(v)), k);
    ciz(1);
  }

  private patlama(k: HTMLElement) {
    let ucus = 4, ucret = 6;
    const ciz = () => {
      const bolme = 2 ** (ucus - 1);
      const aday = bolme * ucret ** ucus;
      this.alan.replaceChildren();
      const c = el('div', { class: 'ks-cubuklar' }, '', this.alan);
      const satir = (ad: string, n: number) => { const r = el('div', { class: 'ks-cubuk' }, '', c); el('span', {}, ad, r); const b = el('i', {}, '', r); b.style.transform = `scaleX(${Math.min(1, Math.log10(n + 1) / 9)})`; el('b', {}, n.toLocaleString('tr-TR'), r); };
      satir('Bölme noktası düzeni', bolme); satir('Aday fiyat', aday); satir('Budama sonrası', Math.round(Math.sqrt(aday)));
      this.metin.textContent = `${ucus} uçuşlu bir yolculukta ücretin bölünebileceği ${bolme} farklı düzen var; her parçaya ${ucret} ücret adayı uyunca ${aday.toLocaleString('tr-TR')} kombinasyon çıkıyor. Arama motoru alt sınır ve kurallarla bu ağacı budamak zorunda (çubuklar logaritmik).`;
    };
    this.kaydirici('Uçuş sayısı', 1, 8, 1, ucus, v => `${v}`, v => { ucus = v; ciz(); }, k);
    this.kaydirici('Parça başına ücret adayı', 2, 20, 1, ucret, v => `${v}`, v => { ucret = v; ciz(); }, k);
    ciz();
  }

  private dosyalama(k: HTMLElement) {
    const PENCERE = [1, 5, 9, 13, 17, 21];
    let saat = 10.5;
    const ciz = () => {
      const sonraki = PENCERE.find(p => p > saat) ?? 25;
      const gorunur = sonraki + 1;
      this.alan.replaceChildren();
      const s = svg('svg', { viewBox: '0 0 620 70', role: 'img', 'aria-label': 'ATPCO dosyalama pencereleri' }, this.alan);
      const x = (h: number) => 10 + (h / 26) * 600;
      PENCERE.forEach(p => svg('rect', { x: x(p) - 3, y: 18, width: 6, height: 26, rx: 2, class: 'k-dolu-isaret' }, s));
      svg('circle', { cx: x(saat), cy: 31, r: 7, class: 'k-dolu-vurgu' }, s);
      svg('line', { x1: x(saat), x2: x(gorunur), y1: 31, y2: 31, class: 'k-vurgu' }, s).style.strokeDasharray = '4 4';
      svg('text', { x: x(gorunur), y: 62, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = 'acente ekranında';
      const bek = gorunur - saat;
      this.metin.textContent = `Havayolu fiyatı ${saat.toFixed(1)}'de değiştirdi; bir sonraki dosyalama penceresi ${sonraki}:00, GDS'lere yansıması ~1 saat. Rakibe cevap ${bek.toFixed(1)} saat sonra görünüyor. NDC'de aynı değişiklik bir sonraki istekte.`;
    };
    this.kaydirici('Fiyat kararı saati', 0, 24, 0.5, saat, v => `${Math.floor(v)}:${v % 1 ? '30' : '00'}`, v => { saat = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-ucret-kurali', UcretKurali);
