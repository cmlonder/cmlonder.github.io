/**
 * F34 tek seferlik sahneler: kitapta bir kez geçen ama okurun eline bir
 * düğme verilince anlaşılan kavramlar. Her varyant küçük ve bağımsız;
 * ortak yardımcılar kontrol satırı, çubuk listesi ve açıklama kutusu.
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu, para } from './ortak';

type Cubuk = { s: HTMLElement; i: HTMLElement; b: HTMLElement };
const buyuk = (n: number) => n >= 1e15 ? n.toExponential(2).replace('.', ',') : Math.round(n).toLocaleString('tr-TR');

class Tekil extends Sahne {
  private k!: HTMLDivElement;
  private m!: HTMLParagraphElement;

  protected kur() {
    const v = this.getAttribute('varyant') ?? '';
    const f = (this as unknown as Record<string, () => void>)[`v_${v}`];
    this.k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    if (f) f.call(this);
    this.m = this.m ?? el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
  }

  private metin(t: string) { if (!this.m) this.m = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok); this.m.textContent = t; }
  private cubuklar(adlar: string[]): Cubuk[] {
    const l = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    return adlar.map(a => { const s = el('div', { class: 'ks-cubuk' }, '', l); el('span', {}, a, s); const i = el('i', {}, '', s); const b = el('b', {}, '', s); return { s, i, b }; });
  }
  private anahtar(ad: string, cb: (v: boolean) => void, acik = false) {
    const a = el('label', { class: 'ks-anahtar' }, '', this.k);
    const c = el('input', acik ? { type: 'checkbox', checked: '' } : { type: 'checkbox' }, '', a) as HTMLInputElement; a.append(ad);
    c.addEventListener('change', () => cb(c.checked));
  }
  private noktalar(n: number, max = 400) {
    const s = svg('svg', { viewBox: '0 0 620 90', 'aria-hidden': 'true' }, this.kok);
    return (say: number) => {
      s.replaceChildren();
      const g = Math.min(say, max);
      for (let i = 0; i < g; i++) svg('circle', { cx: 6 + (i % 50) * 12.2, cy: 6 + Math.floor(i / 50) * 11, r: 4, class: 'k-dolu-vurgu' }, s);
      if (say > max) svg('text', { x: 614, y: 86, 'text-anchor': 'end', class: 'k-kucuk' }, s).textContent = `+${buyuk(say - max)} daha`;
      void n;
    };
  }

  /* --- sayılar patlıyor --- */
  private v_kombinasyon() {
    const tur = this.getAttribute('formul') ?? 'surum';
    const T: Record<string, { ad: string; min: number; max: number; d: number; f: (n: number) => number; birim: string; yorum: (n: number, s: number) => string }> = {
      surum: { ad: 'NDC sürümü', min: 1, max: 11, d: 3, f: n => n * 6 * 4, birim: 'test kombinasyonu', yorum: (n, s) => `${n} sürüm, 6 IT sağlayıcısı ve 4 mesaj tipi: ${buyuk(s)} kombinasyon test edilmeli. Sürüm sınırı koymak bu çarpanı kesmenin tek yolu.` },
      adaptor: { ad: 'Desteklenen sürüm', min: 1, max: 11, d: 11, f: n => n * (n - 1) / 2 + n, birim: 'adaptör / dönüşüm çifti', yorum: (n, s) => `${n} sürümü aynı anda yaşatmak ${s} dönüşüm çifti demek. Üç sürüm sınırıyla bu sayı 6'ya iner.` },
      matris: { ad: 'Destinasyon', min: 10, max: 350, d: 350, f: n => n * (n - 1) * 365 * 0.22, birim: 'ağ matrisi sütunu', yorum: (n, s) => `${n} destinasyon arasında O&D çiftleri, günler ve sınıflar: yaklaşık ${buyuk(s)} sütun. Tahmin her birine ayrı yapılamaz, çoğu pseudo-local blokta toplanır.` },
      kubit: { ad: 'Kübit', min: 1, max: 60, d: 10, f: n => 2 ** n, birim: 'eşzamanlı durum', yorum: (n, s) => `${n} kübit aynı anda ${buyuk(s)} durumu temsil ediyor. Klasik bit dizisi bunlardan yalnızca birini tutar.` },
      qubo: { ad: 'Değişken', min: 100, max: 11000, d: 11000, f: n => n * (n - 1) / 2, birim: 'ikili etkileşim terimi', yorum: (n, s) => `${buyuk(n)} değişkenli QUBO'da ${buyuk(s)} ikili terim var. Bugünkü kuantum donanımı bunun çok küçük bir kısmını sığdırabiliyor.` },
      otel: { ad: 'Gece', min: 1, max: 10, d: 4, f: n => 8 ** n, birim: 'otel kombinasyonu (8 otel)', yorum: (n, s) => `8 otelde ${n} gece için her gece otel değiştirilebilirse ${buyuk(s)} kombinasyon. Min LOS ve geçiş gecesi kuralları bunu budayan kısıtlar.` },
      rota: { ad: 'Şehir', min: 2, max: 10, d: 4, f: n => { let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; }, birim: 'ziyaret sırası', yorum: (n, s) => `${n} şehir ${buyuk(s)} farklı sırayla gezilebilir; her sıranın fiyatı başka. 4 şehirde 24 sıra, 10 şehirde 3,6 milyon.` },
    };
    const t = T[tur] ?? T.surum;
    const sayac = el('p', { class: 'kt-toplam' }, '', this.kok);
    const nok = this.noktalar(0);
    const ciz = (n: number) => { const s = t.f(n); sayac.textContent = `${buyuk(s)} ${t.birim}`; nok(s); this.metin(t.yorum(n, s)); };
    this.kaydirici(t.ad, t.min, t.max, 1, t.d, v => buyuk(v), ciz, this.k);
    ciz(t.d);
  }

  /* --- vergi --- */
  private v_vergi() {
    let bagaj = 30;
    const c = this.cubuklar(['Bilet ücretinin içinde', 'Ayrı ek hizmet olarak']);
    const oku = this.okumalar(['Yolcu başı vergi farkı', '10 milyon bagajda']);
    const ciz = () => {
      const v = bagaj * 0.075;
      c[0].i.style.transform = `scaleX(${Math.min(1, (bagaj + v) / 120)})`; c[0].b.textContent = `${(bagaj + v).toFixed(2)} $`;
      c[1].i.style.transform = `scaleX(${Math.min(1, bagaj / 120)})`; c[1].b.textContent = `${bagaj.toFixed(2)} $`;
      oku([`${v.toFixed(2)} $`, para(v * 1e7)]);
      this.metin(`Aynı ${bagaj} $ bilet ücretine konursa %7,5 federal bilet vergisine tabi, ek hizmet olarak alınırsa değil. Bagaj ücretinin bilete gömülmeyip ayrılmasının bir nedeni bu.`);
    };
    this.kaydirici('Bagaj ücreti', 10, 100, 5, bagaj, v => `${v} $`, v => { bagaj = v; ciz(); }, this.k);
    ciz();
  }

  /* --- paralel işleme --- */
  private v_paralel() {
    let n = 1;
    const c = this.cubuklar(['Süre', 'Maliyet']);
    const s = svg('svg', { viewBox: '0 0 620 70', 'aria-hidden': 'true' }, this.kok);
    const ciz = () => {
      s.replaceChildren();
      const w = 600 / n;
      for (let i = 0; i < n; i++) svg('rect', { x: 10 + i * w, y: 10, width: Math.max(2, w - 4), height: 50, rx: 3, class: 'k-dolu-isaret ko-dus' }, s);
      const sure = 60 / n + 0.4 * n, maliyet = n * sure;
      c[0].i.style.transform = `scaleX(${Math.min(1, sure / 61)})`; c[0].b.textContent = `${sure.toFixed(1)} dk`;
      c[1].i.style.transform = `scaleX(${Math.min(1, maliyet / 200)})`; c[1].b.textContent = `${maliyet.toFixed(0)} düğüm·dk`;
      this.metin(`Tablo ${n} düğüme bölündü. Her düğüm kendi parçasını aynı anda işliyor; süre kısalıyor ama düğümler arası koordinasyon maliyeti büyüyor. ${n > 12 ? 'Bu noktadan sonra daha çok düğüm süreyi uzatıyor.' : ''}`);
    };
    this.kaydirici('Düğüm sayısı', 1, 32, 1, n, v => `${v}`, v => { n = v; ciz(); }, this.k);
    ciz();
  }

  /* --- batch ve akış --- */
  private v_etl() {
    let aralik = 6;
    const g = grafik(this.kok, { h: 200, etiket: 'OTA önbelleğinin eskiliği' });
    const oku = this.okumalar(['Ortalama eskilik (batch)', 'Streaming']);
    const ciz = () => {
      g.olcek(0, 24, 0, 24, 'saat', 'eskilik (sa)', undefined, undefined, 6);
      g.katman.replaceChildren();
      const p: [number, number][] = [];
      for (let t = 0; t <= 24; t += 0.1) p.push([t, t % aralik]);
      g.yol(p, 'k-hat'); g.yol([[0, 0.05], [24, 0.05]], 'k-vurgu');
      oku([`${(aralik / 2).toFixed(1)} sa`, 'saniyeler']);
      this.metin(`GDS fiyatı değiştiğinde batch hattı bunu ${aralik} saatte bir taşıyor; arada OTA eski fiyatı gösteriyor (testere dişi). Streaming hattı değişikliği geldiği anda iletiyor.`);
    };
    this.kaydirici('Batch aralığı', 1, 24, 1, aralik, v => `${v} sa`, v => { aralik = v; ciz(); }, this.k);
    ciz();
  }

  /* --- görünürlük halkası: MIDT, duty of care, sıfır tıklama --- */
  private v_gorunurluk() {
    const konu = this.getAttribute('konu') ?? 'midt';
    const K: Record<string, { ad: string; d: number; gorunen: string; kor: string; yorum: (p: number) => string }> = {
      midt: { ad: 'NDC / doğrudan payı', d: 30, gorunen: 'GDS (MIDT görüyor)', kor: 'NDC ve doğrudan (kör nokta)', yorum: p => `Satışların %${p}'i GDS dışından geçiyor; MIDT yalnızca %${100 - p}'ini görüyor. Pazar payı analizi görünmeyen dilimi tahmin etmek zorunda.` },
      duty: { ad: 'TMC dışı rezervasyon', d: 35, gorunen: 'TMC üzerinden', kor: 'Doğrudan alınmış (görünmez)', yorum: p => `Kriz anında şirket yolcularının %${p}'ini göremiyor: TMC dışında, doğrudan alınmış biletler. Duty of care bu gri noktalara ulaşamıyor.` },
      sifir: { ad: 'Tıklamasız biten arama', d: 65, gorunen: 'Siteye tıklayan', kor: 'Cevabı arama sayfasında alan', yorum: p => `100 aramanın ${p}'i hiçbir siteye tıklamadan bitiyor. Site o yolcuyu hiç görmüyor; veri havuzu bu oranda kuruyor.` },
    };
    const t = K[konu] ?? K.midt;
    const s = svg('svg', { viewBox: '0 0 620 200', 'aria-hidden': 'true' }, this.kok);
    const ul = el('ul', { class: 'ks-lejant' }, '', this.kok);
    const l1 = el('li', {}, '', ul); el('i', { class: 'l-gs' }, '', l1); l1.append(t.gorunen);
    const l2 = el('li', {}, '', ul); el('i', { class: 'l-nr' }, '', l2); l2.append(t.kor);
    const r = tohumlu(4);
    const yer = Array.from({ length: 100 }, () => [r(), r()]);
    const ciz = (p: number) => {
      s.replaceChildren();
      yer.forEach(([a, b], i) => svg('circle', { cx: 20 + a * 580, cy: 15 + b * 170, r: 7, class: i < 100 - p ? 'k-dolu-isaret' : 'k-dolu-soluk', style: 'transition:fill .4s' }, s));
      this.metin(t.yorum(p));
    };
    this.kaydirici(t.ad, 0, 90, 5, t.d, v => `%${v}`, ciz, this.k);
    ciz(t.d);
  }

  /* --- örneklem --- */
  private v_orneklem() {
    let pazar = 200;
    const c = this.cubuklar(['DB1B %10 örneklem', 'DB1C %40 örneklem']);
    const ciz = () => {
      const ci = (o: number) => 1.96 * Math.sqrt(0.5 * 0.5 / (pazar * o)) * 100;
      const a = ci(0.1), b = ci(0.4);
      c[0].i.style.transform = `scaleX(${Math.min(1, a / 40)})`; c[0].b.textContent = `± %${a.toFixed(1)}`;
      c[1].i.style.transform = `scaleX(${Math.min(1, b / 40)})`; c[1].b.textContent = `± %${b.toFixed(1)}`;
      this.metin(`Çeyrekte ${pazar} yolculu bir pazarda %10 örneklem yalnızca ${Math.round(pazar * 0.1)} bileti görüyor; pazar payı tahmini ±%${a.toFixed(0)} oynuyor. Büyük pazarlarda fark kaybolur, küçüklerde karar değiştirir.`);
    };
    this.kaydirici('Pazar büyüklüğü (yolcu/çeyrek)', 50, 5000, 50, pazar, v => buyuk(v), v => { pazar = v; ciz(); }, this.k);
    ciz();
  }

  /* --- DB1B güzergâh kırpma --- */
  private v_kirpma() {
    const s = svg('svg', { viewBox: '0 0 620 120', role: 'img', 'aria-label': 'PVG-NRT-LAX-LAS güzergâhı' }, this.kok);
    const D: [string, number][] = [['PVG', 40], ['NRT', 200], ['LAX', 430], ['LAS', 580]];
    const ciz = (kirp: boolean) => {
      s.replaceChildren();
      D.forEach(([ad, x], i) => {
        if (i) svg('line', { x1: D[i - 1][1], x2: x, y1: 60, y2: 60, class: kirp && i < 3 ? 'k-cizgi' : 'k-hat' }, s);
        svg('circle', { cx: x, cy: 60, r: 9, class: kirp && i < 2 ? 'k-dolu-soluk' : 'k-dolu-metin' }, s);
        svg('text', { x, y: 40, 'text-anchor': 'middle' }, s).textContent = ad;
      });
      if (kirp) svg('text', { x: 505, y: 92, 'text-anchor': 'middle', class: 'k-vurgu-yazi' }, s).textContent = 'veride kalan: LAX-LAS';
      this.metin(kirp ? 'DB1B yalnızca ABD içindeki kısmı tutuyor. Şanghay\'dan Las Vegas\'a giden yolcu veride LAX-LAS yerel yolcusu gibi görünüyor; gerçek köken pazarı kayboldu.' : 'Yolcu Şanghay\'dan Las Vegas\'a gidiyor: tek yolculuk, üç bacak.');
    };
    this.secim('Görünüm', [['g', 'Gerçek yolculuk'], ['k', 'DB1B\'de kalan']], 'g', v => ciz(v === 'k'), this.k);
    ciz(false);
  }

  /* --- müşteri değeri: RFM, cüzdan payı, düzensizlik --- */
  private v_rfm() {
    const M = [['Ayşe', 5, 12, 4800, 2, 0.4], ['Mert', 200, 2, 900, 1, 0.1], ['Can', 20, 6, 2600, 3, 0.8], ['Elif', 90, 1, 320, 1, 0.05], ['Deniz', 8, 20, 9100, 4, 0.6]] as const;
    let agirlik = 'dengeli';
    const liste = el('ol', { class: 'ks-sirali' }, '', this.kok);
    const ogeler = M.map(([ad, r, f, m, v, t]) => { const li = el('li', {}, '', liste); el('b', {}, ad, li); el('small', { style: 'inline-size:auto;color:var(--c-muted)' }, `son ${r} gün · ${f} uçuş · ${buyuk(m)} $ · ${v} ürün · eğilim ${t}`, li); el('span', {}, '', li); return li; });
    const ciz = () => {
      const w = agirlik === 'deger' ? [0.1, 0.2, 0.5, 0.1, 0.1] : agirlik === 'yeni' ? [0.5, 0.2, 0.1, 0.1, 0.1] : [0.2, 0.2, 0.2, 0.2, 0.2];
      const puan = M.map(([, r, f, m, v, t]) => w[0] * (1 - Math.min(r, 200) / 200) + w[1] * f / 20 + w[2] * m / 9100 + w[3] * v / 4 + w[4] * t);
      const eski = ogeler.map(o => o.getBoundingClientRect().top);
      M.map((_, i) => i).sort((a, b) => puan[b] - puan[a]).forEach(i => { liste.append(ogeler[i]); ogeler[i].querySelector('span')!.textContent = (puan[i] * 100).toFixed(0); });
      ogeler.forEach((o, i) => { const dy = eski[i] - o.getBoundingClientRect().top; if (!dy) return; o.style.transition = 'none'; o.style.transform = `translateY(${dy}px)`; requestAnimationFrame(() => { o.style.transition = ''; o.style.transform = ''; }); });
      this.metin('RFMVT: yenilik, sıklık, harcama, ürün çeşitliliği ve eğilim. Ağırlığı değiştirince "en değerli müşteri" de değişiyor; skor bir tanım, gerçek değil.');
    };
    this.secim('Ağırlık', [['dengeli', 'Dengeli'], ['deger', 'Harcama ağır'], ['yeni', 'Yenilik ağır']], 'dengeli', v => { agirlik = v; ciz(); }, this.k);
    ciz();
  }

  private v_cuzdan() {
    const h = [3000, 1500, 500];
    const pay = el('div', { class: 'ks-pay-bar' }, '', this.kok);
    const p = h.map(() => el('i', {}, '', pay));
    const ciz = () => {
      const t = h.reduce((a, b) => a + b, 0);
      p.forEach((x, i) => { x.style.flexGrow = String(h[i]); x.textContent = `${['Biz', 'Rakip A', 'Rakip B'][i]} %${Math.round(h[i] / t * 100)}`; });
      this.metin(`Müşteri yılda ${buyuk(t)} $ uçuşa harcıyor ve ${buyuk(h[0])} $'ı bize: cüzdan payı %${Math.round(h[0] / t * 100)}. Sadakat programının hedefi yeni müşteri değil, bu çubuğun sol tarafını büyütmek.`);
    };
    ['Biz', 'Rakip A', 'Rakip B'].forEach((ad, i) => this.kaydirici(ad, 0, 6000, 100, h[i], v => `${buyuk(v)} $`, v => { h[i] = v; ciz(); }, this.k));
    ciz();
  }

  private v_clump() {
    const s = svg('svg', { viewBox: '0 0 620 120', role: 'img', 'aria-label': 'İki müşterinin bir yıllık alımları' }, this.kok);
    const A = [20, 70, 120, 170, 220, 270, 320], B = [30, 38, 46, 52, 300, 308, 316];
    [['Düzenli', A, 35], ['Yığılmış', B, 85]].forEach(([ad, l, y]) => {
      svg('text', { x: 0, y: (y as number) + 4, class: 'k-kucuk' }, s).textContent = ad as string;
      svg('line', { x1: 70, x2: 610, y1: y as number, y2: y as number, class: 'k-cizgi' }, s);
      (l as number[]).forEach((g, i) => { const c = svg('circle', { cx: 70 + g * 1.45, cy: y as number, r: 8, class: 'k-dolu-vurgu kp-nokta' }, s); c.style.animationDelay = `${i * 0.08}s`; });
    });
    this.metin('İkisinin de RFM\'i aynı: yedi alım, aynı harcama, son alım aynı gün. Ama alttaki müşteri alımlarını yığıyor; uzun sessizliği "kaybettik" anlamına gelmiyor. Clumpiness bu farkı ölçüyor.');
  }

  /* --- yolcu hakları --- */
  private v_iade() {
    let tur = 'ic', gec = 3, yontem = 'kart';
    const oku = this.okumalar(['İade hakkı', 'Süre']);
    const ciz = () => {
      const esik = tur === 'ic' ? 3 : 6;
      const hak = gec >= esik;
      oku([hak ? 'Var, nakit' : 'Yok', hak ? (yontem === 'kart' ? '7 iş günü' : '20 gün') : '–']);
      this.metin(hak ? `${tur === 'ic' ? 'İç hatta 3' : 'Dış hatta 6'} saati aşan gecikme önemli değişiklik sayılıyor: yolcu seyahat etmezse otomatik nakit iade, ${yontem === 'kart' ? 'kartla ödemede 7 iş günü' : 'diğer yöntemlerde 20 gün'} içinde.` : `Gecikme ${gec} saat, eşik ${esik} saat: otomatik iade hakkı yok. Havayolu kupon önerebilir, yolcu kabul etmek zorunda değil.`);
    };
    this.secim('Uçuş', [['ic', 'İç hat'], ['dis', 'Dış hat']], 'ic', v => { tur = v; ciz(); }, this.k);
    this.kaydirici('Gecikme', 0, 12, 0.5, gec, v => `${v} sa`, v => { gec = v; ciz(); }, this.k);
    this.secim('Ödeme', [['kart', 'Kart'], ['diger', 'Diğer']], 'kart', v => { yontem = v; ciz(); }, this.k);
    ciz();
  }

  private v_tazminat() {
    let mesafe = 2000, gec = 4, olay = 'teknik';
    const oku = this.okumalar(['Tazminat', 'Gerekçe']);
    const ciz = () => {
      const tutar = mesafe <= 1500 ? 250 : mesafe <= 3500 ? 400 : 600;
      const hak = olay !== 'olaganustu' && gec >= 3;
      const yari = hak && mesafe > 3500 && gec < 4;
      oku([hak ? `${yari ? tutar / 2 : tutar} €` : '0 €', olay === 'olaganustu' ? 'olağanüstü durum' : gec < 3 ? '3 saatten az' : yari ? '%50 indirim' : 'tam']);
      this.metin(olay === 'olaganustu' ? 'Hava durumu, grev ya da hava trafiği kısıtı olağanüstü durum: havayolu tazminat ödemiyor ama bakım ve yeniden yönlendirme borcu sürüyor.' : `${mesafe} km uçuşta varışta ${gec} saat gecikme. Tutarı bilet fiyatı değil mesafe belirliyor; 50 $'lık bilete de 600 € çıkabilir.`);
    };
    this.kaydirici('Mesafe', 300, 8000, 100, mesafe, v => `${buyuk(v)} km`, v => { mesafe = v; ciz(); }, this.k);
    this.kaydirici('Varış gecikmesi', 0, 8, 0.5, gec, v => `${v} sa`, v => { gec = v; ciz(); }, this.k);
    this.secim('Neden', [['teknik', 'Teknik arıza'], ['olaganustu', 'Hava / grev']], 'teknik', v => { olay = v; ciz(); }, this.k);
    ciz();
  }

  /* --- bilet yolları --- */
  private v_biletyolu() {
    const Y = { e: ['Rezervasyon', 'BSP raporu', 'e-bilet ihracı', 'Kupon kontrolü', 'Check-in'], n: ['Rezervasyon', 'Havayolu kendi numarası', 'Mutabakat', 'Check-in'], b: ['Rezervasyon (PNR)', 'Check-in'] };
    const ad = { e: 'IATA e-bilet', n: 'Non-IATA bilet', b: 'Biletsiz (PNR yeter)' };
    const liste = el('div', { class: 'ks-duraklar' }, '', this.kok);
    const ciz = (k: keyof typeof Y) => {
      liste.replaceChildren();
      Y[k].forEach((a, i) => { const d = el('span', { class: 'ks-durak' }, a, liste); d.style.animationDelay = `${i * 0.08}s`; });
      this.metin(`${ad[k]}: ${Y[k].length} adım. ${k === 'b' ? 'LCC\'ler interline satmadığı için bilete hiç gerek duymuyor; bu adımların her biri ücret ve hata noktası.' : k === 'e' ? 'Interline ve BSP için gerekli ama her adım bir ücret.' : 'Arada: IATA dışı numara, ama yine de bir belge.'}`);
    };
    this.secim('Yol', [['e', ad.e], ['n', ad.n], ['b', ad.b]], 'e', v => ciz(v as keyof typeof Y), this.k);
    ciz('e');
  }

  /* --- segment bazlı upgrade --- */
  private v_upgrade() {
    const S = [['LAX-JFK', 180], ['JFK-LHR', 640], ['LHR-JFK', 590], ['JFK-LAX', 160]] as const;
    const alan = el('div', { class: 'ks-teklifler' }, '', this.kok);
    const secili = new Set<number>();
    const ciz = () => {
      alan.replaceChildren();
      S.forEach(([r, f], i) => {
        const t = el('button', { type: 'button', class: 'ks-teklif kp-teklif', 'aria-pressed': String(secili.has(i)) }, '', alan);
        if (secili.has(i)) t.setAttribute('data-en-iyi', '');
        const s = el('div', {}, '', t); el('b', {}, r, s); el('small', {}, secili.has(i) ? 'kabul edildi · 72 saat kilitli' : 'business upgrade teklifi', s);
        el('span', { class: 'ks-fiyat' }, para(f), t);
        t.addEventListener('click', () => { if (secili.has(i)) secili.delete(i); else secili.add(i); ciz(); });
      });
      this.metin(secili.size ? `${secili.size} segment yükseltildi, toplam ${para([...secili].reduce((a, i) => a + S[i][1], 0))}. Her segment ayrı teklif; uzun bacağı alan kısa bacakta ekonomide kalabilir.` : 'Dört segmentlik yolculukta her segmente ayrı upgrade teklifi var. Yalnızca istediğine dokun.');
    };
    ciz();
  }

  /* --- fiyat yolu: freeze, al-bekle, garanti, cancel-rebook --- */
  private fiyatYolu() {
    const r = tohumlu(sayiNit(this, 'tohum', 21));
    const P: number[] = [];
    let p = 300;
    for (let d = 0; d <= 60; d++) { p += (r() - 0.45) * 14 + (d > 45 ? 6 : 0); P.push(Math.max(180, p)); }
    return P;
  }
  private v_freeze() {
    const P = this.fiyatYolu();
    let gun = 30, sure = 21;
    const g = grafik(this.kok, { h: 220, etiket: '60 günlük fiyat yolu' });
    const oku = this.okumalar(['Sabitlenen', 'Satın alma günü fiyatı', 'Yolcunun kazancı', 'Sabitleme ücreti']);
    const ciz = () => {
      g.olcek(0, 60, 150, 520, 'gün', 'fiyat', undefined, n => `${Math.round(n)}$`, 6);
      g.katman.replaceChildren();
      g.yol(P.map((v, d) => [d, v]), 'k-hat');
      const son = Math.min(60, gun + sure);
      svg('rect', { x: g.x(gun), y: g.T, width: g.x(son) - g.x(gun), height: g.H - g.B - g.T, class: 'k-alan-isaret' }, g.katman);
      g.yol([[gun, P[gun]], [son, P[gun]]], 'k-vurgu');
      const fark = P[son] - P[gun];
      oku([para(P[gun]), para(P[son]), para(Math.max(0, fark)), para(9)]);
      this.metin(fark > 9 ? `Fiyat ${sure} günde ${para(fark)} arttı; 9 $'lık sabitleme yolcuya kazandırdı, riski satan üstlendi.` : `Fiyat bu sürede artmadı; yolcu 9 $'ı sigorta gibi ödedi, satan kazandı.`);
    };
    this.kaydirici('Sabitleme günü', 0, 50, 1, gun, v => `${v}. gün`, v => { gun = v; ciz(); }, this.k);
    this.kaydirici('Süre', 3, 21, 1, sure, v => `${v} gün`, v => { sure = v; ciz(); }, this.k);
    ciz();
  }
  private v_albekle() {
    const P = this.fiyatYolu();
    let gun = 0;
    const g = grafik(this.kok, { h: 220, etiket: 'Al ya da bekle' });
    const oku = this.okumalar(['Bugün', 'Tavsiye', 'Kalkıştaki fiyat']);
    const ciz = () => {
      g.olcek(0, 60, 150, 520, 'gün', 'fiyat', undefined, n => `${Math.round(n)}$`, 6);
      g.katman.replaceChildren();
      g.yol(P.slice(0, gun + 1).map((v, d) => [d, v]), 'k-hat');
      g.yol(P.slice(gun).map((v, d) => [d + gun, v]), 'k-soluk');
      const ileri = P.slice(gun, Math.min(60, gun + 10) + 1), dus = Math.min(...ileri) < P[gun] - 8;
      g.dikey(gun, dus ? 'k-isaret' : 'k-vurgu', dus ? 'bekle' : 'al');
      oku([para(P[gun]), dus ? 'Bekle' : 'Şimdi al', para(P[60])]);
      this.metin(dus ? 'Model önümüzdeki günlerde düşüş görüyor: bekle. Yanılırsa fiyat düşüş garantisi farkı iade eder; bu garantinin bedeli tahmin isabetine bağlı.' : 'Model düşüş beklemiyor: şimdi al. Soluk çizgi geleceğin gerçekte nasıl gittiği; okur da ajan da onu görmüyor.');
    };
    this.kaydirici('Bugün', 0, 59, 1, gun, v => `${v}. gün`, v => { gun = v; ciz(); }, this.k);
    ciz();
  }
  private v_cfar() {
    let gun = 20;
    const c = this.cubuklar(['Bilet', 'Geri alınan']);
    const ciz = () => {
      const oran = gun >= 2 ? 0.8 : 0.5;
      c[0].i.style.transform = 'scaleX(1)'; c[0].b.textContent = '500 $';
      c[1].i.style.transform = `scaleX(${oran})`; c[1].b.textContent = gun >= 2 ? '400 $ kredi' : '250 $';
      this.metin(`Herhangi bir sebeple iptal: biletin üstüne yaklaşık %10-15 ödenip alınıyor. Kalkışa ${gun} gün kala iptalde bedelin %${Math.round(oran * 100)}'i ${gun >= 2 ? 'krediye' : 'iadeye'} dönüyor; esnek bilet ile ucuz bilet arasında bir ara ürün.`);
    };
    this.kaydirici('Kalkışa kalan', 0, 60, 1, gun, v => `${v} gün`, v => { gun = v; ciz(); }, this.k);
    ciz();
  }
  private v_isabet() {
    let isabet = 0.85;
    const g = grafik(this.kok, { h: 200, etiket: 'Tahmin isabetine göre biriken kâr' });
    const ciz = () => {
      g.olcek(0, 1000, -4000, 6000, 'satılan garanti', 'kâr', undefined, n => `${Math.round(n / 1000)}k$`, 4);
      g.katman.replaceChildren();
      g.yol([[0, 0], [1000, 0]], 'k-cizgi');
      const k = Math.round(1000 * (12 - (1 - isabet) * 40)) + 0;
      g.yol([[0, 0], [1000, k]], k >= 0 ? 'k-hat' : 'k-vurgu');
      this.metin(`Garanti başına 12 $ ücret, yanılınca ortalama 40 $ iade. İsabet %${Math.round(isabet * 100)}: bin garantide ${para(k)}. İsabet %70'in altına inince ürün zarar üretiyor.`);
    };
    this.kaydirici('Tahmin isabeti', 0.4, 0.95, 0.01, isabet, v => `%${Math.round(v * 100)}`, v => { isabet = v; ciz(); }, this.k);
    ciz();
  }
  private v_rebook() {
    const P = this.fiyatYolu().map(v => v * 0.9);
    let esik = 40;
    const g = grafik(this.kok, { h: 200, etiket: 'Fiyat takibi ve yeniden alma' });
    const oku = this.okumalar(['Yeniden alma', 'Tasarruf']);
    const ciz = () => {
      g.olcek(0, 60, 150, 480, 'gün', 'fiyat', undefined, n => `${Math.round(n)}$`, 6);
      g.katman.replaceChildren();
      g.yol(P.map((v, d) => [d, v]), 'k-hat');
      let alis = P[0], n = 0, kaz = 0;
      P.forEach((v, d) => { if (alis - v > esik) { kaz += alis - v - 25; alis = v; n++; svg('circle', { cx: g.x(d), cy: g.y(v), r: 7, class: 'k-dolu-vurgu' }, g.katman); } });
      oku([`${n}`, para(kaz)]);
      this.metin(`Ajan fiyat ${esik} $'dan fazla düşünce iptal edip yeniden alıyor; her seferinde 25 $ ceza. Eşik cezaya yaklaştıkça tasarruf sıfıra iniyor.`);
    };
    this.kaydirici('Yeniden alma eşiği', 20, 100, 5, esik, v => `${v} $`, v => { esik = v; ciz(); }, this.k);
    ciz();
  }

  /* --- sigorta limiti --- */
  private v_sigorta() {
    let tutar = 14000;
    const c = this.cubuklar(['Teminat', 'Açık']);
    const ciz = () => {
      const t = Math.min(tutar, 10000);
      c[0].i.style.transform = `scaleX(${t / 20000})`; c[0].b.textContent = para(t);
      c[1].i.style.transform = `scaleX(${(tutar - t) / 20000})`; c[1].b.textContent = para(tutar - t);
      this.metin(tutar > 10000 ? `Grup yolculuğu ${para(tutar)}; kartın iptal sigortası ${para(10000)}'da bitiyor. ${para(tutar - 10000)} kimsenin üstünde değil.` : 'Tutar teminat içinde.');
    };
    this.kaydirici('Yolculuk tutarı', 2000, 20000, 500, tutar, v => para(v), v => { tutar = v; ciz(); }, this.k);
    ciz();
  }

  /* --- mil ekonomisi --- */
  private v_mil() {
    let breakage = 0.15, banka = 0.6;
    const c = this.cubuklar(['Mil satışından nakit', 'Ertelenmiş gelir (yükümlülük)', 'Breakage geliri']);
    const ciz = () => {
      const ihrac = 100e6, fiyat = 0.012;
      const nakit = ihrac * banka * fiyat, yuk = ihrac * fiyat * (1 - breakage), br = ihrac * fiyat * breakage;
      c[0].i.style.transform = `scaleX(${nakit / 1.2e6})`; c[0].b.textContent = para(nakit);
      c[1].i.style.transform = `scaleX(${yuk / 1.2e6})`; c[1].b.textContent = para(yuk);
      c[2].i.style.transform = `scaleX(${br / 1.2e6})`; c[2].b.textContent = para(br);
      this.metin(`100 milyon mil ihraç edildi, %${Math.round(banka * 100)}'ini bankalar kart harcaması için nakitle aldı. Kullanılacak her mil bilançoda borç; hiç kullanılmayacağı tahmin edilen %${Math.round(breakage * 100)} (breakage) gelire dönüyor. Havayolunun en kârlı ürünü bazen uçmayan koltuk.`);
    };
    this.kaydirici('Banka payı', 0.2, 0.9, 0.05, banka, v => `%${Math.round(v * 100)}`, v => { banka = v; ciz(); }, this.k);
    this.kaydirici('Breakage', 0, 0.4, 0.01, breakage, v => `%${Math.round(v * 100)}`, v => { breakage = v; ciz(); }, this.k);
    ciz();
  }
  private v_odul() {
    let talep = 0.5;
    const c = this.cubuklar(['Sabit tablo', 'Dinamik']);
    const ciz = () => {
      const d = Math.round(12500 + (talep - 0.3) * 60000);
      c[0].i.style.transform = `scaleX(${25000 / 60000})`; c[0].b.textContent = `${buyuk(25000)} mil`;
      c[1].i.style.transform = `scaleX(${Math.max(5000, d) / 60000})`; c[1].b.textContent = `${buyuk(Math.max(5000, d))} mil`;
      this.metin(`Doluluk %${Math.round(talep * 100)}. Sabit tabloda bilet hep 25.000 mil ama koltuk bulunmuyor; dinamik tabloda koltuk hep var, bedeli talep ile gidiyor. Milin değeri artık nakit fiyata bağlı.`);
    };
    this.kaydirici('Beklenen doluluk', 0.3, 1, 0.05, talep, v => `%${Math.round(v * 100)}`, v => { talep = v; ciz(); }, this.k);
    ciz();
  }
  private v_puan() {
    const c = this.cubuklar(['Eski: uçulan mil', 'Yeni: harcanan $ × 5']);
    let mesafe = 5000, fiyat = 300;
    const ciz = () => {
      c[0].i.style.transform = `scaleX(${Math.min(1, mesafe / 12000)})`; c[0].b.textContent = buyuk(mesafe);
      c[1].i.style.transform = `scaleX(${Math.min(1, fiyat * 5 / 12000)})`; c[1].b.textContent = buyuk(fiyat * 5);
      this.metin(`${buyuk(mesafe)} millik uçuş, ${para(fiyat)} bilet. Eski sistem uzak uçanı, yeni sistem çok harcayanı ödüllendiriyor; ucuz uzun uçuş yapan sadık yolcu puanının çoğunu kaybediyor.`);
    };
    this.kaydirici('Mesafe', 500, 12000, 100, mesafe, v => `${buyuk(v)} mil`, v => { mesafe = v; ciz(); }, this.k);
    this.kaydirici('Bilet', 50, 2400, 10, fiyat, v => para(v), v => { fiyat = v; ciz(); }, this.k);
    ciz();
  }
  private v_kartgelir() {
    const pay = el('div', { class: 'ks-pay-bar' }, '', this.kok);
    const p = ['Tüccar', 'Banka', 'Havayolu'].map(() => el('i', {}, '', pay));
    let harcama = 1000;
    const ciz = () => {
      const kom = harcama * 0.022, hav = harcama * 0.01, bank = kom - hav;
      p[0].style.flexGrow = String(harcama - kom); p[0].textContent = `Tüccar ${para(harcama - kom)}`;
      p[1].style.flexGrow = String(bank * 20); p[1].textContent = `Banka ${para(bank)}`;
      p[2].style.flexGrow = String(hav * 20); p[2].textContent = `Havayolu ${para(hav)}`;
      this.metin(`Kartla ${para(harcama)} harcandı. Tüccar %2,2 komisyon ödüyor; bankanın bunun yaklaşık yarısını havayoluna mil karşılığı ödüyor. Havayolu uçak kaldırmadan para kazanıyor. (Çubuklar banka ve havayolu payını büyüterek gösteriyor.)`);
    };
    this.kaydirici('Kart harcaması', 100, 5000, 100, harcama, v => para(v), v => { harcama = v; ciz(); }, this.k);
    ciz();
  }

  /* --- Flight Id --- */
  private v_flightid() {
    let gec = 20;
    const kart = el('div', { class: 'ks-gds' }, '', this.kok);
    const ciz = () => {
      const yeni = gec > 60;
      kart.replaceChildren();
      el('span', {}, `TK1951 / 2026-12-06 / IST ${yeni ? '' : '(pencere içinde)'}`, kart);
      el('b', {}, yeni ? 'Yeni Flight Id: TK1951-0612-B' : 'Flight Id: TK1951-0612-A', kart);
      if (yeni) kart.setAttribute('data-yeni', ''); else kart.removeAttribute('data-yeni');
      this.metin(yeni ? `Kalkış ${gec} dakika kaydı; 60 dakikalık pencerenin dışına çıktı ve sistem yeni bir uçuş kimliği doğurdu. Eski kimliğe bağlı siparişlerin taşınması gerekiyor.` : `Kalkış ${gec} dakika kaydı; pencere içinde, kimlik aynı.`);
    };
    this.kaydirici('Kalkış kayması', 0, 180, 5, gec, v => `${v} dk`, v => { gec = v; ciz(); }, this.k);
    ciz();
  }

  /* --- birliktelik kuralları --- */
  private v_lift() {
    const r = tohumlu(5);
    const R = Array.from({ length: 100 }, () => { const b = r() < 0.4; return { b, k: b ? r() < 0.55 : r() < 0.2 }; });
    const izgara = el('div', { class: 'kb-yolcular' }, '', this.kok);
    R.forEach(x => { const i = el('i', { class: `ka-satir${x.b && x.k ? ' ka-is' : ''}`, title: `${x.b ? 'bagaj' : ''} ${x.k ? 'koltuk' : ''}` }, x.b && x.k ? 'BK' : x.b ? 'B' : x.k ? 'K' : '', izgara); void i; });
    const nB = R.filter(x => x.b).length, nK = R.filter(x => x.k).length, nBK = R.filter(x => x.b && x.k).length;
    this.okumalar(['Destek (B ve K)', 'Güven (B → K)', 'Lift'])([`%${nBK}`, `%${Math.round(nBK / nB * 100)}`, (nBK / nB / (nK / 100)).toFixed(2)]);
    this.metin(`100 rezervasyon: B bagaj, K koltuk. Bagaj alanların %${Math.round(nBK / nB * 100)}'i koltuk da almış; genelde oran %${nK}. Lift 1'den büyük: bagaj alana koltuk önermek rastgele önermekten iyi.`);
  }
  private v_apriori() {
    let esik = 20;
    const S: [string, number][] = [['Bagaj', 40], ['Koltuk', 30], ['Yemek', 18], ['Bagaj+Koltuk', 22], ['Bagaj+Yemek', 9], ['Koltuk+Yemek', 7], ['Bagaj+Koltuk+Yemek', 5]];
    const c = this.cubuklar(S.map(s => s[0]));
    const ciz = () => {
      c.forEach((x, i) => { const s = S[i][1]; x.i.style.transform = `scaleX(${s / 40})`; x.b.textContent = `%${s}`; x.s.style.opacity = s >= esik ? '1' : '.3'; });
      this.metin(`Destek eşiği %${esik}. Eşiği geçemeyen bir küme budanınca onu içeren bütün büyük kümeler de hesaplanmadan atılıyor: Apriori'nin hızı buradan.`);
    };
    this.kaydirici('Destek eşiği', 2, 40, 1, esik, v => `%${v}`, v => { esik = v; ciz(); }, this.k);
    ciz();
  }

  /* --- seyahat grafiği --- */
  private v_graf() {
    const s = svg('svg', { viewBox: '0 0 620 230', role: 'img', 'aria-label': 'Seyahat grafiği' }, this.kok);
    const D: Record<string, [number, number, string]> = { Ann: [90, 60, 'kisi'], Judy: [90, 170, 'kisi'], Ross: [300, 115, 'kisi'], H1: [520, 50, 'otel'], H2: [520, 180, 'otel'] };
    const K: [string, string, string, boolean][] = [['Ann', 'Ross', 'iş arkadaşı', false], ['Judy', 'Ross', 'iş arkadaşı', false], ['Ann', 'H1', 'kaldı', false], ['Ross', 'H1', 'kaldı', false], ['Judy', 'H1', 'önerilir', true], ['Ross', 'H2', 'kaldı', false]];
    let adim = 0, sil = false;
    const ciz = () => {
      s.replaceChildren();
      K.slice(0, adim).forEach(([a, b, et, cik]) => {
        const [x1, y1] = D[a], [x2, y2] = D[b];
        const silindi = sil && (a === 'Ann' || b === 'Ann');
        svg('line', { x1, y1, x2, y2, class: silindi ? 'k-vurgu' : cik ? 'k-soluk' : 'k-hat' }, s);
        svg('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 6, 'text-anchor': 'middle', class: cik ? 'k-vurgu-yazi' : 'k-kucuk' }, s).textContent = et;
      });
      Object.entries(D).forEach(([ad, [x, y, t]]) => {
        svg(t === 'otel' ? 'rect' : 'circle', t === 'otel' ? { x: x - 16, y: y - 16, width: 32, height: 32, rx: 4, class: 'k-dolu-isaret' } : { cx: x, cy: y, r: 16, class: sil && ad === 'Ann' ? 'k-dolu-vurgu' : 'k-dolu-metin' }, s);
        svg('text', { x, y: y + 34, 'text-anchor': 'middle' }, s).textContent = ad === 'H1' ? 'Otel A' : ad === 'H2' ? 'Otel B' : ad;
      });
      this.metin(sil ? 'GDPR silme talebi: Ann düğümüne bağlı her kenar vurgulu. Grafikte silmek, ondan türetilmiş önerileri de geri almak demek.' : adim >= 5 ? 'Kesikli kenar kimsenin girmediği, çıkarılan bir ilişki: Judy, Ross ve Ann\'in kaldığı oteli sevebilir.' : 'Grafiği adım adım kur.');
    };
    this.dugme('Bir kenar ekle', () => { adim = Math.min(K.length, adim + 1); ciz(); }, this.k, 'ks-dugme ks-birincil');
    this.anahtar('Ann silinmek istiyor', v => { sil = v; adim = K.length; ciz(); });
    ciz();
  }
  private v_uclu() {
    const C = [['Yolcu', 'rezerve etti', 'TK1951'], ['TK1951', 'kalkar', 'IST'], ['Yolcu', 'üyesi', 'Miles&Smiles']];
    const s = svg('svg', { viewBox: '0 0 620 200', role: 'img', 'aria-label': 'Cümleden grafiğe' }, this.kok);
    const P: Record<string, [number, number]> = { Yolcu: [100, 100], TK1951: [320, 50], IST: [530, 50], 'Miles&Smiles': [320, 170] };
    let n = 0;
    const ciz = () => {
      s.replaceChildren();
      C.slice(0, n).forEach(([a, r, b]) => { svg('line', { x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], class: 'k-hat ka-hat' }, s); svg('text', { x: (P[a][0] + P[b][0]) / 2, y: (P[a][1] + P[b][1]) / 2 - 6, 'text-anchor': 'middle', class: 'k-vurgu-yazi' }, s).textContent = r; });
      Object.entries(P).filter(([ad]) => C.slice(0, n).some(c => c[0] === ad || c[2] === ad)).forEach(([ad, [x, y]]) => { svg('circle', { cx: x, cy: y, r: 12, class: 'k-dolu-metin' }, s); svg('text', { x, y: y + 28, 'text-anchor': 'middle' }, s).textContent = ad; });
      this.metin(n ? `"${C[n - 1].join(' ')}": özne, ilişki, nesne. Her cümle grafiğe bir kenar ekliyor; model artık metni değil bağlantıları sorguluyor.` : 'Cümleyi üçlülere ayır.');
    };
    this.dugme('Sonraki cümle', () => { n = Math.min(C.length, n + 1); ciz(); }, this.k, 'ks-dugme ks-birincil');
    ciz();
  }

  /* --- revenue integrity --- */
  private v_integrity() {
    let sahte = 15;
    const izgara = el('div', { class: 'ks-koltuk-izgara' }, '', this.kok);
    const ciz = (mod: string) => {
      izgara.replaceChildren();
      for (let i = 0; i < 60; i++) el('i', { class: 'ks-koltuk', 'data-d': i < 30 ? 'satildi' : i < 30 + sahte && mod === 'erte' ? 'pazarlayan' : '' }, '', izgara);
      this.metin(mod === 'erte' ? `Ödeme ertelenmiş: ${sahte} sahte rezervasyon koltuğu süre bitene kadar tutuyor, gerçek yolcu dolu görüyor.` : 'Anında ödemede ödenmeyen rezervasyon koltuk tutamıyor; sahte rezervasyonlar envanteri kilitleyemiyor.');
    };
    let mod = 'erte';
    this.secim('Ödeme', [['erte', 'Ertelenmiş'], ['aninda', 'Anında']], 'erte', v => { mod = v; ciz(mod); }, this.k);
    this.kaydirici('Sahte rezervasyon', 0, 30, 1, sahte, v => `${v}`, v => { sahte = v; ciz(mod); }, this.k);
    ciz(mod);
  }

  /* --- CUTE --- */
  private v_cute() {
    const H = ['TK', 'LH', 'PC', 'AF'];
    const ekran = el('div', { class: 'kt-cute', 'aria-live': 'polite' }, '', this.kok);
    let i = 0;
    const ciz = () => {
      ekran.replaceChildren();
      const e = el('div', { class: 'b-pnr' }, '', ekran);
      el('div', { class: 'b-pnr-ust' }, `CUTE MASA 14 · oturum: ${H[i % 4]}`, e);
      el('div', { class: 'b-pnr-satir', 'data-yeni': '' }, `${H[i % 4]} DCS uygulaması yüklendi · yolcu ${i + 1}`, e);
      this.metin(`Aynı masa ve aynı yazıcı; ${i + 1}. yolcuda ${H[i % 4]} uygulaması açıldı. Havaalanı masayı bir havayoluna kiralamıyor, her yolcuda uygulamayı değiştiriyor.`);
    };
    this.dugme('Sıradaki yolcu', () => { i++; ciz(); }, this.k, 'ks-dugme ks-birincil');
    ciz();
  }

  /* --- hold ve anında bilet --- */
  private v_hold() {
    let onay = 24;
    const c = this.cubuklar(['Hold (opsiyon)', 'Anında biletleme']);
    const ciz = () => {
      c[0].i.style.transform = `scaleX(${Math.min(1, onay / 72)})`; c[0].b.textContent = onay > 24 ? 'opsiyon düştü' : 'fiyat korunur';
      c[1].i.style.transform = 'scaleX(.05)'; c[1].b.textContent = 'hemen';
      this.metin(onay > 24 ? `Şirket onayı ${onay} saat sürüyor, NDC teklifinin opsiyonu 24 saat. Opsiyon düştü; fiyat yeniden aranacak ve büyük ihtimalle yükselecek.` : `Onay ${onay} saat; opsiyon süresinde. Hold fiyatı tutuyor, bilet onaydan sonra kesiliyor.`);
    };
    this.kaydirici('Onay süresi', 1, 72, 1, onay, v => `${v} sa`, v => { onay = v; ciz(); }, this.k);
    ciz();
  }

  /* --- seçici paylaşım --- */
  private v_paylasim() {
    const ALAN = ['Ad soyad', 'Pasaport no', 'Doğum tarihi', 'Adres', 'Sadakat no', 'Kart'];
    const KIM = ['Sınır', 'Havayolu', 'Otel'];
    const varsay = [[1, 1, 1, 0, 0, 0], [1, 1, 1, 0, 1, 1], [1, 0, 0, 1, 0, 1]];
    const t = el('div', { class: 'kt-matris' }, '', this.kok);
    el('span', {}, '', t); KIM.forEach(k => el('b', {}, k, t));
    const ciz = () => { const n = varsay.flat().filter(Boolean).length; this.metin(`Her alıcı yalnızca işini görecek alanı alıyor: toplam ${n} alan paylaşıldı, ${18 - n} alan cüzdanda kaldı. Veri ihlalinde kaybolan, paylaşılanla sınırlı.`); };
    ALAN.forEach((a, i) => {
      el('span', {}, a, t);
      KIM.forEach((_, j) => {
        const b = el('button', { type: 'button', class: 'kt-hucre', 'aria-pressed': String(!!varsay[j][i]), 'aria-label': `${a}, ${KIM[j]}` }, '', t);
        b.addEventListener('click', () => { varsay[j][i] = varsay[j][i] ? 0 : 1; b.setAttribute('aria-pressed', String(!!varsay[j][i])); ciz(); });
      });
    });
    ciz();
  }

  /* --- AI robot --- */
  private v_robot() {
    let dk = 6;
    const c = this.cubuklar(['Dakika başı 0,17 $', 'Çağrı başı 1,75 $']);
    const ciz = () => {
      const a = dk * 0.17;
      c[0].i.style.transform = `scaleX(${Math.min(1, a / 3.5)})`; c[0].b.textContent = `${a.toFixed(2)} $`;
      c[1].i.style.transform = `scaleX(${1.75 / 3.5})`; c[1].b.textContent = '1,75 $';
      this.metin(`Çağrı ${dk} dakika. Dakika modeli ${a < 1.75 ? 'daha ucuz' : 'daha pahalı'}; iki model yaklaşık 10,3 dakikada eşitleniyor.`);
    };
    this.kaydirici('Çağrı süresi', 1, 20, 0.5, dk, v => `${v} dk`, v => { dk = v; ciz(); }, this.k);
    ciz();
  }

  /* --- kurumsal anlaşma --- */
  private v_esik() {
    let harcama = 800, pay = 72;
    const oku = this.okumalar(['Kademe', 'İndirim', 'Pazar payı şartı']);
    const ciz = () => {
      const kad = harcama >= 1000 ? 3 : harcama >= 500 ? 2 : 1, ind = [0, 3, 6, 9][kad];
      const ok = pay >= 70;
      oku([`${kad}`, ok ? `%${ind}` : '%0', ok ? 'tuttu' : 'tutmadı']);
      this.metin(`Şirket yılda ${buyuk(harcama)} bin $ harcıyor; %${ind} indirim kademesi. Ama anlaşma MIDT\'den ölçülen %70 pazar payına bağlı: ${ok ? 'pay tuttu, indirim geçerli.' : `pay %${pay}, indirim düştü.`}`);
    };
    this.kaydirici('Yıllık harcama', 100, 2000, 50, harcama, v => `${buyuk(v)} bin $`, v => { harcama = v; ciz(); }, this.k);
    this.kaydirici('Ölçülen pazar payı', 40, 100, 1, pay, v => `%${v}`, v => { pay = v; ciz(); }, this.k);
    ciz();
  }

  /* --- anket yanlılığı --- */
  private v_anket() {
    const c = this.cubuklar(['Ankette "satın alırım"', 'Gerçek satış (test)']);
    c[0].i.style.transform = 'scaleX(.42)'; c[0].b.textContent = '%42';
    c[1].i.style.transform = 'scaleX(.09)'; c[1].b.textContent = '%9';
    this.metin('Ankette yolcuların %42\'si yeni ürünü alacağını söyledi, canlı testte %9\'u aldı. Söylenen değil yapılan ölçülür; test-öğren bu yüzden.');
  }

  /* --- MRZ --- */
  private v_mrz() {
    const A = [['Tek soyad', 'MARIA GARCIA', 'GARCIA', 'MARIA'], ['İki soyad (İspanya)', 'MARIA GARCIA LOPEZ', 'GARCIA LOPEZ', 'MARIA'], ['Soyadı önce (Kore)', 'KIM MIN JUN', 'KIM', 'MIN JUN']];
    const kart = el('div', { class: 'b-pnr' }, '', this.kok);
    const ciz = (i: number) => {
      kart.replaceChildren();
      const [, tam, soy, ad] = A[i];
      el('div', { class: 'b-pnr-ust' }, 'Pasaport (MRZ yok): ' + tam, kart);
      el('div', { class: 'b-pnr-satir' }, `PNR: ${tam.split(' ').slice(-1)[0]}/${tam.split(' ').slice(0, -1).join(' ')}`, kart);
      el('div', { class: 'b-pnr-satir', 'data-yeni': '' }, `Doğru: ${soy}/${ad}`, kart);
      this.metin(i === 0 ? 'Basit durumda son kelime soyad sayılıyor ve eşleşiyor.' : 'Son kelimeyi soyad sayan kural yanlış bölüyor; PNR\'deki ad pasaporttakiyle eşleşmiyor ve kiosk check-in\'i reddediyor.');
    };
    this.secim('Ad', A.map((a, i) => [String(i), a[0]] as [string, string]), '1', v => ciz(Number(v)), this.k);
    ciz(1);
  }

  /* --- kamçı etkisi --- */
  private v_kamci() {
    let oyna = 5;
    const c = this.cubuklar(['Yolcu talebi', 'OTA tahmini', 'Konsolidatör bloğu', 'Havayolu kapasite planı']);
    const ciz = () => {
      [1, 1.8, 3, 4.6].forEach((k, i) => { const v = oyna * k; c[i].i.style.transform = `scaleX(${Math.min(1, v / 50)})`; c[i].b.textContent = `±%${v.toFixed(0)}`; });
      this.metin(`Yolcu talebinde ±%${oyna} oynama, her kademe kendi emniyet payını ekleyince havayolu planında ±%${(oyna * 4.6).toFixed(0)} oluyor. Kamçının sapı az, ucu çok sallanıyor.`);
    };
    this.kaydirici('Talepteki oynama', 1, 10, 1, oyna, v => `±%${v}`, v => { oyna = v; ciz(); }, this.k);
    ciz();
  }

  /* --- huni çökmesi --- */
  private v_huni() {
    const liste = el('div', { class: 'ks-duraklar' }, '', this.kok);
    const ciz = (ajan: boolean) => {
      liste.replaceChildren();
      (ajan ? ['"Barselona\'ya cuma, 500 $ altı, koridor" → bilet'] : ['İlham', 'Arama', 'Karşılaştırma', 'Satın alma']).forEach((a, i) => { const d = el('span', { class: 'ks-durak' }, a, liste); d.style.animationDelay = `${i * 0.1}s`; });
      this.metin(ajan ? 'Ajan dört aşamayı tek cümlede bitiriyor. Arada reklam, vitrin ya da karşılaştırma ekranı yok; havayolu yolcuya yalnızca ajanın gördüğü teklifle ulaşıyor.' : 'Klasik huni: her aşamada havayolunun yolcuya dokunabileceği bir ekran var.');
    };
    this.secim('Yolculuk', [['h', 'Klasik huni'], ['a', 'Ajanla']], 'h', v => ciz(v === 'a'), this.k);
    ciz(false);
  }

  /* --- edinme ve elde tutma --- */
  private v_edinme() {
    let kat = 7;
    const c = this.cubuklar(['Mevcut müşteriyi tutmak', 'Yeni müşteri kazanmak']);
    const ciz = () => {
      c[0].i.style.transform = `scaleX(${1 / 25})`; c[0].b.textContent = '20 $';
      c[1].i.style.transform = `scaleX(${kat / 25})`; c[1].b.textContent = para(20 * kat);
      this.metin(`Yeni müşteri kazanmak, mevcut müşteriyi tutmaktan ${kat} kat pahalı. ${para(20 * kat)} edinme maliyetini geri almak için yolcunun ${Math.ceil(kat / 2)} kez daha uçması gerek.`);
    };
    this.kaydirici('Çarpan', 5, 25, 1, kat, v => `${v}×`, v => { kat = v; ciz(); }, this.k);
    ciz();
  }

  /* --- TMC ücret modelleri --- */
  private v_tmc() {
    let islem = 400;
    const c = this.cubuklar(['İşlem başı (25 $)', 'Yolculuk başı tek ücret (40 $, 1,6 işlem)', 'Abonelik (8.000 $/yıl)']);
    const ciz = () => {
      const v = [islem * 25, islem / 1.6 * 40, 8000];
      const m = Math.max(...v);
      v.forEach((x, i) => { c[i].i.style.transform = `scaleX(${x / m})`; c[i].b.textContent = para(x); });
      const en = v.indexOf(Math.min(...v));
      this.metin(`Yılda ${islem} işlem: en ucuz model ${['işlem başı', 'tek ücret', 'abonelik'][en]}. Çok değişiklik yapan şirket için işlem başı ücret pahalılaşıyor.`);
    };
    this.kaydirici('Yıllık işlem', 50, 1500, 50, islem, v => `${v}`, v => { islem = v; ciz(); }, this.k);
    ciz();
  }

  /* --- blokzincir --- */
  private v_blok() {
    const B = ['IST-LHR 120 $', 'LHR-JFK 410 $', 'JFK-MIA 95 $', 'MIA-IST 380 $'];
    let duzen = -1;
    const zincir = el('div', { class: 'kt-bloklar' }, '', this.kok);
    const h = (s: string) => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x.toString(16).slice(0, 6); };
    const ciz = () => {
      zincir.replaceChildren();
      let onceki = '000000', kirik = false;
      const gercek: string[] = [];
      let o2 = '000000';
      B.forEach(b => { const x = h(o2 + b); gercek.push(x); o2 = x; });
      B.forEach((b, i) => {
        const icerik = i === duzen ? b.replace(/\d+ \$/, '1 $') : b;
        const hash = h(onceki + icerik);
        if (hash !== gercek[i]) kirik = true;
        const k = el('button', { type: 'button', class: 'kt-blok', 'data-kirik': String(kirik) }, '', zincir);
        el('small', {}, `önceki ${onceki}`, k); el('b', {}, icerik, k); el('small', {}, `hash ${hash}`, k);
        k.addEventListener('click', () => { duzen = duzen === i ? -1 : i; ciz(); });
        onceki = hash;
      });
      this.metin(duzen < 0 ? 'Her blok bir öncekinin hash\'ini taşıyor. Bir bloğa dokun, içindeki tutarı değiştir.' : `${duzen + 1}. bloktaki tutar değişti; o bloğun hash'i değişti, ondan sonraki her blok artık yanlış önceki hash'i taşıyor (vurgulu). Sessizce değiştirmek mümkün değil.`);
    };
    ciz();
  }

  /* --- eVTOL --- */
  private v_evtol() {
    let trafik = 1.5;
    const c = this.cubuklar(['Araçla', 'eVTOL (vertiporta ulaşım dahil)']);
    const ciz = () => {
      const a = 45 * trafik, e = 12 + 15 + 10;
      c[0].i.style.transform = `scaleX(${Math.min(1, a / 140)})`; c[0].b.textContent = `${Math.round(a)} dk`;
      c[1].i.style.transform = `scaleX(${e / 140})`; c[1].b.textContent = `${e} dk`;
      this.metin(`Havalimanından şehre: trafik çarpanı ${trafik.toFixed(1).replace('.', ',')}. eVTOL uçuşu 12 dakika ama vertiporta gitmek ve binmek 25 dakika ekliyor; ${a > e ? 'yine de kazanıyor' : 'trafiksiz saatte araba daha hızlı'}.`);
    };
    this.kaydirici('Trafik', 0.6, 3, 0.1, trafik, v => `${v.toFixed(1)}×`, v => { trafik = v; ciz(); }, this.k);
    ciz();
  }

  /* --- SSM ve ASM --- */
  private v_ssm() {
    const gunler = el('div', { class: 'ks-takvim' }, '', this.kok);
    el('span', { class: 'ks-takvim-ay' }, 'Ara', gunler);
    const h = Array.from({ length: 30 }, () => el('i', {}, '', gunler));
    const ciz = (m: string) => {
      h.forEach((x, i) => x.toggleAttribute('data-on', m === 'ssm' ? i % 7 !== 6 : i === 12));
      this.metin(m === 'ssm' ? 'SSM: sezonluk tarife mesajı bütün seriyi değiştiriyor; kalkış saati her gün için yeni.' : 'ASM: tek bir günün uçuşu değişiyor (örneğin 13 Aralık); serinin geri kalanı aynı.');
    };
    this.secim('Mesaj', [['asm', 'ASM'], ['ssm', 'SSM']], 'asm', ciz, this.k);
    ciz('asm');
  }

  /* --- planlama ufku --- */
  private v_ufuk() {
    const U = [['18+ ay', 'Filo, hub ve yeni destinasyon'], ['6-18 ay', 'Tarife, frekans, uçak tipi'], ['6-9 ay → kalkış', 'Fiyat, envanter, D3, ekip']];
    const liste = el('div', { class: 'ks-duraklar' }, '', this.kok);
    U.forEach(([z, a]) => el('span', { class: 'ks-durak' }, `${z}: ${a}`, liste));
    this.metin('Kalkışa yaklaştıkça kararlar küçülüyor ve hızlanıyor: filo yıllar önce, fiyat dakikalar önce belirleniyor. Her kademe bir öncekinin bıraktığı alanda çalışıyor.');
  }

  /* --- rüzgârlı rota --- */
  private v_ruzgar() {
    let ruzgar = 60;
    const s = svg('svg', { viewBox: '0 0 620 200', role: 'img', 'aria-label': 'Rüzgâra göre rota' }, this.kok);
    const ciz = () => {
      s.replaceChildren();
      for (let y = 30; y <= 170; y += 35) { const l = svg('path', { d: `M10 ${y} h600`, class: 'k-soluk ks-akan' }, s); l.style.opacity = String(Math.abs(ruzgar) / 120 + 0.1); }
      const sap = -ruzgar * 0.9;
      svg('path', { d: `M60 100 Q310 ${100 + sap} 560 100`, class: 'k-vurgu' }, s);
      svg('line', { x1: 60, x2: 560, y1: 100, y2: 100, class: 'k-cizgi' }, s);
      [[60, 'IST'], [560, 'JFK']].forEach(([x, a]) => { svg('circle', { cx: x, cy: 100, r: 8, class: 'k-dolu-metin' }, s); svg('text', { x, y: 125, 'text-anchor': 'middle' }, s).textContent = a as string; });
      this.metin(`Jet akımı ${ruzgar} knot. En kısa yol düz çizgi, en hızlı yol rüzgârı arkaya alan eğri; rota her gün yeniden çiziliyor ve yakıt buna göre yükleniyor.`);
    };
    this.kaydirici('Jet akımı', 0, 120, 10, ruzgar, v => `${v} kt`, v => { ruzgar = v; ciz(); }, this.k);
    ciz();
  }

  /* --- OLAP --- */
  private v_olap() {
    const V: Record<string, [string, number][]> = {
      yil: [['2026 gelir', 4200]],
      bolge: [['Avrupa', 1800], ['Asya', 1300], ['Amerika', 1100]],
      rota: [['IST-LHR', 420], ['IST-FRA', 380], ['IST-CDG', 360], ['IST-AMS', 340], ['Diğer Avrupa', 300]],
    };
    const liste = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    const ciz = (s: string) => {
      liste.replaceChildren();
      V[s].forEach(([a, v], i) => { const r = el('div', { class: 'ks-cubuk' }, '', liste); el('span', {}, a, r); const x = el('i', {}, '', r); x.style.transform = 'scaleX(0)'; el('b', {}, `${buyuk(v)} M$`, r); setTimeout(() => { x.style.transform = `scaleX(${v / 4200})`; }, 40 + i * 70); });
      this.metin(s === 'rota' ? 'Drill-down: Avrupa rotalara açıldı. Roll-up ile geri toplanır; küp aynı veriyi farklı yükseklikten gösteriyor.' : s === 'bolge' ? 'Yıl bölgelere açıldı. Bir adım daha in.' : 'En üst düzey: tek sayı.');
    };
    this.secim('Düzey', [['yil', 'Yıl'], ['bolge', 'Bölge'], ['rota', 'Avrupa rotaları']], 'yil', ciz, this.k);
    ciz('yil');
  }

  /* --- ML ekleri --- */
  private v_artirma() {
    const X = Array.from({ length: 20 }, (_, i) => i / 19), Y = X.map(x => 40 + 80 * x * x + 15 * Math.sin(x * 9));
    let n = 0;
    const g = grafik(this.kok, { h: 220, etiket: 'Gradyan artırma: ağaçlar artıkları düzeltir' });
    const ciz = () => {
      let f = X.map(() => Y.reduce((a, b) => a + b, 0) / Y.length);
      for (let t = 0; t < n; t++) {
        const r = Y.map((y, i) => y - f[i]);
        let best = 0.5, bh = Infinity, bl = 0, br = 0;
        for (let s = 0.05; s < 1; s += 0.05) { const L = r.filter((_, i) => X[i] < s), R = r.filter((_, i) => X[i] >= s); const ml = L.reduce((a, b) => a + b, 0) / (L.length || 1), mr = R.reduce((a, b) => a + b, 0) / (R.length || 1); const h = L.reduce((a, b) => a + (b - ml) ** 2, 0) + R.reduce((a, b) => a + (b - mr) ** 2, 0); if (h < bh) { bh = h; best = s; bl = ml; br = mr; } }
        f = f.map((v, i) => v + 0.7 * (X[i] < best ? bl : br));
      }
      g.olcek(0, 1, 0, 150, 'kalkışa yakınlık', 'talep', n2 => n2.toFixed(1), undefined, 4);
      g.katman.replaceChildren();
      X.forEach((x, i) => { svg('line', { x1: g.x(x), x2: g.x(x), y1: g.y(Y[i]), y2: g.y(f[i]), class: 'k-soluk' }, g.katman); svg('circle', { cx: g.x(x), cy: g.y(Y[i]), r: 4, class: 'k-dolu-metin' }, g.katman); });
      g.yol(X.map((x, i) => [x, f[i]]), 'k-vurgu');
      const hata = Math.sqrt(Y.reduce((a, y, i) => a + (y - f[i]) ** 2, 0) / Y.length);
      this.metin(`${n} ağaç. Her yeni ağaç bir öncekilerin bıraktığı artığa (kesikli çizgiler) bakıp tek bir bölme yapıyor. Hata ${hata.toFixed(1)}.`);
    };
    this.dugme('Bir ağaç ekle', () => { n = Math.min(40, n + 1); ciz(); }, this.k, 'ks-dugme ks-birincil');
    this.dugme('Baştan', () => { n = 0; ciz(); }, this.k);
    ciz();
  }
  private v_karsiolgu() {
    let doluluk = 70;
    const oku = this.okumalar(['Model önerisi', 'Sınıfı açık tutma skoru']);
    const ciz = () => {
      const skor = 1.2 - doluluk / 60;
      oku([skor > 0 ? 'Açık tut' : 'Kapat', skor.toFixed(2)]);
      this.metin(`Doluluk tahmini %${doluluk}. Karşı olgusal açıklama: "Doluluk %72'nin altında olsaydı model sınıfı açık tutardı." Tek bir değerin hangi noktada kararı çevirdiğini söylemek, yüz ağırlığı listelemekten anlaşılır.`);
    };
    this.kaydirici('Tahmini doluluk', 40, 100, 1, doluluk, v => `%${v}`, v => { doluluk = v; ciz(); }, this.k);
    ciz();
  }
  private v_qtablo() {
    const Q = Array.from({ length: 4 }, () => [0, 0]);
    const R = [[1, 2], [0, 3], [5, 1], [2, 8]];
    const t = el('div', { class: 'kt-matris kt-q' }, '', this.kok);
    let adim = 0;
    const ciz = () => {
      t.replaceChildren();
      el('span', {}, 'Durum', t); el('b', {}, 'Fiyatı tut', t); el('b', {}, 'İndir', t);
      Q.forEach((q, s) => { el('span', {}, `${['60+', '30-60', '7-30', '0-7'][s]} gün`, t); q.forEach((v, a) => { const c = el('i', { class: 'kt-hucre' }, v.toFixed(1), t); c.style.opacity = String(0.35 + Math.min(1, v / 10) * 0.65); if (adim && (adim - 1) % 8 === s * 2 + a) c.setAttribute('data-yeni', ''); }); });
      this.metin(adim ? `Bellman güncellemesi: Q(durum, eylem) ← ödül + 0,9 × sonraki durumun en iyi Q'su. ${adim} güncelleme sonra tabloda ilk tercih belirginleşiyor.` : 'Q-tablosu boş. Her adım bir hücreyi günceller.');
    };
    this.dugme('Güncelle', () => {
      const i = adim % 8, s = Math.floor(i / 2), a = i % 2;
      const sonraki = s < 3 ? Math.max(...Q[s + 1]) : 0;
      Q[s][a] += 0.5 * (R[s][a] + 0.9 * sonraki - Q[s][a]);
      adim++; ciz();
    }, this.k, 'ks-dugme ks-birincil');
    ciz();
  }
  private v_geriyayilim() {
    const s = svg('svg', { viewBox: '0 0 620 180', role: 'img', 'aria-label': 'Üç katmanlı ağ' }, this.kok);
    const K = [[40, 90, 140], [60, 120], [90]];
    let geri = false;
    const ciz = () => {
      s.replaceChildren();
      K.forEach((kat, i) => { if (i < 2) kat.forEach(y => K[i + 1].forEach(y2 => { const l = svg('line', { x1: 120 + i * 200, y1: y, x2: 320 + i * 200, y2: y2, class: geri ? 'k-vurgu ks-akan' : 'k-hat' }, s); if (geri) (l as SVGLineElement).style.animationDirection = 'reverse'; })); });
      K.forEach((kat, i) => kat.forEach(y => svg('circle', { cx: 120 + i * 200, cy: y, r: 14, class: 'k-dolu-metin' }, s)));
      svg('text', { x: 540, y: 95, class: geri ? 'k-vurgu-yazi' : '' }, s).textContent = geri ? 'hata' : 'tahmin';
      this.metin(geri ? 'Hata çıkıştan girişe akıyor; her bağlantı tahmine kattığı pay kadar suçu üstleniyor ve ağırlığı o kadar düzeltiliyor.' : 'İleri geçiş: girdi soldan sağa akıyor, tahmin çıkıyor.');
    };
    this.secim('Yön', [['ileri', 'İleri geçiş'], ['geri', 'Geri yayılım']], 'ileri', v => { geri = v === 'geri'; ciz(); }, this.k);
    ciz();
  }
  private v_minimax() {
    let budama = false;
    const s = svg('svg', { viewBox: '0 0 620 200', role: 'img', 'aria-label': 'Oyun ağacı' }, this.kok);
    const yap = [3, 5, 2, 9, 1, 4, 6, 0];
    const ciz = () => {
      s.replaceChildren();
      let budanan = 0;
      const ara = [Math.min(yap[0], yap[1]), Math.min(yap[2], yap[3]), Math.min(yap[4], yap[5]), Math.min(yap[6], yap[7])];
      yap.forEach((v, i) => {
        const b = budama && (i === 3 || i === 5);
        if (b) budanan++;
        const x = 40 + i * 77;
        svg('line', { x1: x, y1: 160, x2: 78 + Math.floor(i / 2) * 154, y2: 100, class: b ? 'k-cizgi' : 'k-hat' }, s);
        svg('circle', { cx: x, cy: 170, r: 12, class: b ? 'k-dolu-soluk' : 'k-dolu-metin' }, s);
        svg('text', { x, y: 175, 'text-anchor': 'middle', class: 'k-dolu-zemin' }, s).textContent = String(v);
      });
      ara.forEach((v, i) => { svg('circle', { cx: 78 + i * 154, cy: 95, r: 13, class: 'k-dolu-isaret' }, s); svg('text', { x: 78 + i * 154, y: 100, 'text-anchor': 'middle', class: 'k-dolu-zemin' }, s).textContent = String(v); svg('line', { x1: 78 + i * 154, y1: 82, x2: 310, y2: 35, class: 'k-hat' }, s); });
      svg('circle', { cx: 310, cy: 28, r: 15, class: 'k-dolu-vurgu' }, s);
      svg('text', { x: 310, y: 33, 'text-anchor': 'middle', class: 'k-dolu-zemin' }, s).textContent = String(Math.max(...ara));
      this.metin(budama ? `Alfa-beta: daha iyisi zaten bilinen dallar açılmadan atlanıyor; ${budanan} yaprak hiç hesaplanmadı, sonuç aynı.` : 'Minimax: rakip en kötüyü (min), biz en iyiyi (maks) seçiyoruz; bütün yapraklar hesaplanıyor.');
    };
    this.anahtar('Alfa-beta budaması', v => { budama = v; ciz(); });
    ciz();
  }
}

customElements.define('c-tekil', Tekil);
