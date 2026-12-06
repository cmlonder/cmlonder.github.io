/**
 * F29 ağ planlama. hub: aynı altı şehir hub-and-spoke ve noktadan noktaya.
 * banka: hub'a dalga dalga inen uçuşlar ve depeaking. etki: bir rotadaki
 * değişikliğin 1., 2., 3. derece halkaları. d3: talebe göre uçak tipi.
 * qsi: kalkış saati kayınca pazar payı. zincir: bir uçuş değişince bakım
 * ve mürettebat planı kırılır.
 */
import { Sahne, el, svg, para } from './ortak';
import { ikon } from './belgeler';

const SEHIR: [string, number, number][] = [['IST', 310, 150], ['LHR', 90, 60], ['CDG', 150, 190], ['FCO', 330, 270], ['DXB', 540, 230], ['ATH', 470, 70]];

class Ag extends Sahne {
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'hub';
    const f: Record<string, () => void> = { hub: () => this.hub(), banka: () => this.banka(), etki: () => this.etki(), d3: () => this.d3(), qsi: () => this.qsi(), zincir: () => this.zincir() };
    (f[v] ?? f.hub)();
  }

  private hub() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 310', role: 'img', 'aria-label': 'Altı şehirlik ağ' }, this.kok);
    const oku = this.okumalar(['Uçak/rota', 'Bağlanan şehir çifti', 'Aktarmalı yolculuk']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = (mod: string) => {
      s.replaceChildren();
      const hatlar: [number, number][] = [];
      if (mod === 'hub') for (let i = 1; i < 6; i++) hatlar.push([0, i]);
      else for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if ((i + j) % 2 || j - i === 1) hatlar.push([i, j]);
      hatlar.forEach(([a, b], n) => {
        const [, x1, y1] = SEHIR[a], [, x2, y2] = SEHIR[b];
        const yol = svg('path', { d: `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - 30} ${x2} ${y2}`, class: 'k-hat ka-hat' }, s);
        yol.style.animationDelay = `${n * 0.05}s`;
      });
      SEHIR.forEach(([ad, x, y], i) => {
        svg('circle', { cx: x, cy: y, r: mod === 'hub' && i === 0 ? 18 : 10, class: mod === 'hub' && i === 0 ? 'k-dolu-vurgu' : 'k-dolu-metin' }, s);
        svg('text', { x, y: y - (mod === 'hub' && i === 0 ? 26 : 16), 'text-anchor': 'middle' }, s).textContent = ad;
      });
      const cift = 15;
      const dogrudan = hatlar.length;
      oku([`${dogrudan}`, `${cift} / 15`, `${cift - dogrudan}`]);
      metin.textContent = mod === 'hub'
        ? `Beş hatla on beş şehir çiftinin hepsi bağlanıyor: ${cift - dogrudan} çift IST'de aktarmayla. Az uçak, çok pazar; bedeli aktarma ve hub'daki yoğunluk.`
        : `Noktadan noktaya ${dogrudan} hat açıldı ve yalnızca bu çiftler bağlı; aktarma satılmıyor. Yolcu için hızlı, havayolu için her hat kendi talebiyle ayakta durmak zorunda.`;
    };
    this.secim('Ağ', [['hub', 'Hub-and-spoke (FSC)'], ['p2p', 'Noktadan noktaya (LCC)']], 'hub', ciz, k);
    ciz('hub');
  }

  private banka() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 220', role: 'img', 'aria-label': 'Hub saatlik iniş ve kalkışları' }, this.kok);
    const oku = this.okumalar(['Tepe saatte hareket', 'Ortalama aktarma süresi', 'Gerekli kapı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = (mod: string) => {
      s.replaceChildren();
      const saat = Array.from({ length: 18 }, (_, i) => 6 + i);
      const yuk = saat.map(h => mod === 'dalga' ? ([7, 11, 15, 19].some(d => Math.abs(h - d) < 1) ? 18 : [7, 11, 15, 19].some(d => Math.abs(h - d) <= 1) ? 6 : 1) : 6 + ((h * 7) % 3));
      const W = 600 / 18;
      yuk.forEach((y, i) => {
        for (let j = 0; j < y; j++) {
          const u = svg('g', { class: 'ka-ucak', transform: `translate(${14 + i * W + W / 2} ${190 - j * 9})` }, s);
          svg('rect', { x: -9, y: -3, width: 18, height: 6, rx: 3, class: j % 2 ? 'k-dolu-metin' : 'k-dolu-isaret' }, u);
          (u as SVGGElement).style.animationDelay = `${i * 0.03 + j * 0.01}s`;
        }
        svg('text', { x: 14 + i * W + W / 2, y: 210, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = `${saat[i]}`;
      });
      const tepe = Math.max(...yuk);
      oku([`${tepe}`, mod === 'dalga' ? '75 dk' : '150 dk', `${Math.ceil(tepe / 2)}`]);
      metin.textContent = mod === 'dalga'
        ? 'Dalgalı hub: uçuşlar dört bankada birlikte iniyor ve kalkıyor. Aktarma kısa, ama tepe saatte kapı, ekip ve pist sıkışıyor, arada boş kalıyor.'
        : 'Depeaking: aynı uçuşlar güne yayıldı. Kapı ve ekip daha az, uçak daha çok uçuyor; aktarma beklemesi uzuyor, bazı bağlantılar kayboluyor.';
    };
    this.secim('Hub', [['dalga', 'Banka dalgaları'], ['yay', 'Depeaking']], 'dalga', ciz, k);
    ciz('dalga');
  }

  private etki() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 300', role: 'img', 'aria-label': 'Ağ etkisi halkaları' }, this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const HALKA = [
      { r: 0, ad: 'SEA-DFW indirimi', not: 'Promosyon SEA-DFW talebini artırıyor.' },
      { r: 70, ad: '1. derece', not: 'DFW üzerinden aktarmalı SEA-MIA, SEA-AUS gibi O&D\'ler de ucuzluyor; DFW bağlantı koltukları dolmaya başlıyor.' },
      { r: 130, ad: '2. derece', not: 'DFW-MIA bacağı doldu, yerel DFW-MIA yolcusu ve diğer bağlantılar yer bulamıyor; o bacağın bid price\'ı yükseliyor.' },
      { r: 190, ad: '3. derece', not: 'Yükselen bid price MIA üzerinden geçen üçüncü bir rotanın ücretlerini kapatıyor: SEA\'deki indirimin bedeli başka bir pazarda ödeniyor.' },
    ];
    let d = 0;
    const ciz = () => {
      s.replaceChildren();
      HALKA.slice(1, d + 1).forEach((h, i) => {
        const c = svg('circle', { cx: 310, cy: 150, r: h.r, class: 'k-soluk ka-halka' }, s);
        (c as SVGCircleElement).style.animationDelay = `${i * 0.1}s`;
        svg('text', { x: 310 + h.r * 0.72, y: 150 - h.r * 0.72, class: 'k-kucuk' }, s).textContent = h.ad;
      });
      svg('circle', { cx: 310, cy: 150, r: 22, class: 'k-dolu-vurgu' }, s);
      svg('text', { x: 310, y: 155, 'text-anchor': 'middle', class: 'k-dolu-zemin' }, s).textContent = 'DFW';
      const dugum: [string, number, number, number][] = [['SEA', 210, 90, 0], ['MIA', 440, 210, 1], ['AUS', 280, 250, 1], ['ORD', 380, 40, 2], ['LAX', 130, 220, 2], ['BOG', 560, 270, 3]];
      dugum.forEach(([ad, x, y, der]) => {
        const aktif = der <= d;
        svg('line', { x1: 310, y1: 150, x2: x, y2: y, class: aktif ? (der === d ? 'k-vurgu' : 'k-hat') : 'k-cizgi' }, s);
        svg('circle', { cx: x, cy: y, r: 11, class: aktif ? 'k-dolu-metin' : 'k-dolu-soluk' }, s);
        svg('text', { x, y: y - 16, 'text-anchor': 'middle', class: aktif ? '' : 'k-kucuk' }, s).textContent = ad;
      });
      metin.textContent = HALKA[d].not;
      ileri.disabled = d >= 3;
    };
    const ileri = this.dugme('Bir halka ilerle', () => { d++; ciz(); }, k, 'ks-dugme ks-birincil');
    this.dugme('Baştan', () => { d = 0; ciz(); }, k);
    ciz();
  }

  private d3() {
    let talep = 160, gun = 30;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const tipler = el('div', { class: 'ks-teklifler' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const T = [{ ad: 'Küçük', koltuk: 120, maliyet: 15500 }, { ad: 'Planlanan', koltuk: 150, maliyet: 18000 }, { ad: 'Büyük', koltuk: 180, maliyet: 21000 }];
    const ciz = () => {
      tipler.replaceChildren();
      const degistirme = gun < 7 ? 6000 : gun < 14 ? 2000 : 0;
      const net = T.map((t, i) => Math.min(talep, t.koltuk) * 140 - t.maliyet - (i === 1 ? 0 : degistirme));
      const en = net.indexOf(Math.max(...net));
      T.forEach((t, i) => {
        const x = el('div', { class: 'ks-teklif kp-teklif' }, '', tipler);
        if (i === en) x.setAttribute('data-en-iyi', '');
        const sol = el('div', {}, '', x);
        const b = el('b', {}, '', sol); b.append(ikon('ucak', 'b-ikon b-ikon-ic'), `${t.ad} · ${t.koltuk} koltuk`);
        el('small', {}, `taşınan ${Math.min(talep, t.koltuk)} · boş ${Math.max(0, t.koltuk - talep)} · spill ${Math.max(0, talep - t.koltuk)}${i !== 1 && degistirme ? ` · değişim bedeli ${para(degistirme)}` : ''}`, sol);
        el('span', { class: 'ks-fiyat' }, para(net[i]), x);
      });
      metin.textContent = en === 1
        ? `Talep ${talep}, kalkışa ${gun} gün. Plan yerinde kalmalı${degistirme ? ': kalkış yakın, mürettebat ve bakım değişikliğinin bedeli kazancı yiyor' : ''}.`
        : `Talep ${talep}: ${T[en].ad.toLowerCase()} uçak ${para(net[en] - net[1])} daha iyi. D3 kararı kalkışa ne kadar yakın verilirse o kadar pahalı.`;
    };
    this.kaydirici('Tahmini talep', 90, 210, 5, talep, v => `${v} yolcu`, v => { talep = v; ciz(); }, k);
    this.kaydirici('Kalkışa kalan', 1, 60, 1, gun, v => `${v} gün`, v => { gun = v; ciz(); }, k);
    ciz();
  }

  private qsi() {
    let saat = 9;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 150', role: 'img', 'aria-label': 'Günün saatlerine göre tercih edilen kalkış' }, this.kok);
    const oku = this.okumalar(['Bizim pay (QSI)', 'Taşan yolcu', 'Rakip']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const rakip = 8;
    const tercih = (h: number) => Math.exp(-((h - 8) ** 2) / 6) + 0.8 * Math.exp(-((h - 18) ** 2) / 5) + 0.15;
    const ciz = () => {
      s.replaceChildren();
      const X = (h: number) => 20 + (h - 5) / 19 * 580;
      let d = '';
      for (let h = 5; h <= 24; h += 0.25) d += `${d ? 'L' : 'M'}${X(h).toFixed(1)} ${(120 - tercih(h) * 90).toFixed(1)}`;
      svg('path', { d: `${d} L${X(24)} 120 L${X(5)} 120 Z`, class: 'k-alan-soluk' }, s);
      svg('path', { d, class: 'k-soluk' }, s);
      for (let h = 6; h <= 24; h += 3) svg('text', { x: X(h), y: 140, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = `${h}:00`;
      const r = svg('g', { transform: `translate(${X(rakip)} 120)` }, s);
      svg('line', { x1: 0, x2: 0, y1: 0, y2: -100, class: 'k-hat' }, r); svg('text', { x: 4, y: -88, class: 'k-kucuk' }, r).textContent = 'rakip';
      const b = svg('g', { transform: `translate(${X(saat)} 120)`, class: 'k-gecis' }, s);
      svg('line', { x1: 0, x2: 0, y1: 0, y2: -100, class: 'k-vurgu' }, b); svg('text', { x: 4, y: -88, class: 'k-vurgu-yazi' }, b).textContent = 'biz';
      const biz = tercih(saat) * (1 + Math.min(1, Math.abs(saat - rakip) / 3)), o = tercih(rakip);
      const pay = biz / (biz + o);
      const kap = 150, talep = 260 * pay;
      oku([`%${Math.round(pay * 100)}`, `${Math.max(0, Math.round(talep - kap))}`, `%${Math.round((1 - pay) * 100)}`]);
      metin.textContent = `Kalkış ${saat}:00. Yolcunun istediği saate yakın ve rakipten ayrışan bir kalkış payı büyütüyor. ${talep > kap ? `Pay çok büyüyünce ${Math.round(talep - kap)} yolcu uçağa sığmıyor: spill, belki aynı havayolunun başka seferine recapture.` : ''}`;
    };
    this.kaydirici('Kalkış saati', 6, 23, 1, saat, v => `${v}:00`, v => { saat = v; ciz(); }, k);
    ciz();
  }

  private zincir() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 200', role: 'img', 'aria-label': 'Uçak ve ekip rotasyonu' }, this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const X = (h: number) => 80 + (h - 6) / 16 * 520;
    const ciz = (kay: number) => {
      s.replaceChildren();
      const satir = (y: number, ad: string, bloklar: [number, number, string][], kir: (i: number) => boolean) => {
        svg('text', { x: 0, y: y + 16, class: 'k-kucuk' }, s).textContent = ad;
        bloklar.forEach(([a, b, et], i) => {
          const kd = i >= 1 ? kay : 0;
          const bozuk = kir(i);
          svg('rect', { x: X(a + kd), y, width: X(b) - X(a), height: 24, rx: 4, class: bozuk ? 'k-dolu-vurgu' : 'k-dolu-isaret' }, s);
          svg('text', { x: X(a + kd) + 4, y: y + 16, class: 'k-dolu-zemin' }, s).textContent = et;
        });
      };
      for (let h = 6; h <= 22; h += 2) svg('text', { x: X(h), y: 195, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = `${h}:00`;
      satir(20, 'Uçak TC-A', [[6, 8.5, 'IST-ADB'], [9.5, 12, 'ADB-IST'], [13, 16, 'IST-ATH'], [17, 20, 'ATH-IST']], i => kay > 0 && i >= 1);
      satir(70, 'Ekip 1', [[6, 8.5, 'IST-ADB'], [9.5, 12, 'ADB-IST'], [13, 16, 'IST-ATH']], i => kay > 0.5 && i === 2);
      satir(120, 'Bakım', [[20.5, 22, 'gece bakımı']], () => kay > 1.5);
      svg('line', { x1: X(16 + 3.5), x2: X(16 + 3.5), y1: 60, y2: 100, class: 'k-soluk' }, s);
      svg('text', { x: X(16 + 3.5) + 4, y: 98, class: 'k-kucuk' }, s).textContent = 'ekip süre sınırı';
      metin.textContent = kay === 0
        ? 'Uçak, ekip ve bakım birbirine bağlı üç plan: biri kayınca diğer ikisi de etkileniyor.'
        : `${kay} saatlik kayma uçağın sonraki seferlerini itti${kay > 0.5 ? ', ekip görev süresi sınırını aştı' : ''}${kay > 1.5 ? ' ve gece bakım penceresi kaçtı' : ''}. Tek değişiklik, birden çok planın yeniden çözülmesi demek.`;
    };
    this.kaydirici('ADB-IST kayması', 0, 3, 0.5, 0, v => `${v} sa`, ciz, k);
    ciz(0);
  }
}

customElements.define('c-ag', Ag);
