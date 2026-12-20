/**
 * <c-aifall>: aifall'daki "Şafak Arabası" vakasının kısaltılmış hali. Masada
 * beş hayvan gizli kelime hakkında konuşuyor, biri kelimeyi bilmiyor. Replikler
 * tek tek, yazılarak geliyor; okur açık verdiğini düşündüğü cevaplara üç kanıt
 * iğnesi takabiliyor, panodaki kartları çevirip eliyor, istediği an suçluyor.
 * Sonunda puan ve rütbe çıkıyor: casus 2, kelime 1, doğru kanıt başına 1, erken
 * yakalarsan 1. Replikler oyundaki vakadan (fud-107); casusun üç açığı bu
 * dokuzun içinde. Hayvanlar oyundaki dosya ekranının sırası: porsuk, ayı,
 * baykuş, tilki, tavşan.
 */
import { EN, sozluk } from './dil';
const t = sozluk({'Aranan: geleneksel bir lezzet': 'Wanted: a traditional food', 'Açık verdiğini düşündüğün cevaba kanıt iğnesi tak': 'Pin evidence on the answer you think gave them away', 'Önceki replik': 'Previous line', 'Sıradaki': 'Next', 'Suçla': 'Accuse', 'Baştan': 'Start over', 'Vazgeç': 'Cancel', 'Pano: on iki kart, kelime içlerinden biri. Dokunup eleyebilirsin.': 'Board: twelve cards, the word is one of them. Tap to eliminate.', 'Dosya kapandı': 'Case closed', 'Yarısı doğru': 'Half right', 'Casus kaçtı': 'The spy got away', 'yakaladın': 'caught', 'kaçırdın': 'missed', 'Erken yakalama': 'Early catch', 'Kanıt': 'Evidence', 'Açık var': 'Slip', 'Kelimeyi bilmeyen kim? Masadan birini seç.': "Who doesn't know the word? Pick someone at the table."});

type Kisi = { ad: string; rol: string; hayvan: string };
type Replik = { kim: number; kime: number; s: string; c: string; acik?: string };
type Evre = 'oku' | 'kisi' | 'kelime' | 'bitti';

const KISILER_TR: Kisi[] = [
  { ad: 'Yasemin', rol: 'kahvaltı kafesinin sahibi', hayvan: 'porsuk' },
  { ad: 'Ferda', rol: 'belediyenin gıda denetçisi', hayvan: 'ayi' },
  { ad: 'Nurcan', rol: 'tablalı satıcı', hayvan: 'baykus' },
  { ad: 'Kerem', rol: 'çay bahçesi garsonu', hayvan: 'tilki' },
  { ad: 'Fırat', rol: 'mahalle fırıncısı', hayvan: 'tavsan' },
];
const KISILER: Kisi[] = EN ? [
  { ad: 'Yasemin', rol: 'owner of a breakfast café', hayvan: 'porsuk' },
  { ad: 'Ferda', rol: "the municipality's food inspector", hayvan: 'ayi' },
  { ad: 'Nurcan', rol: 'street vendor with a tray', hayvan: 'baykus' },
  { ad: 'Kerem', rol: 'tea garden waiter', hayvan: 'tilki' },
  { ad: 'Fırat', rol: 'neighbourhood baker', hayvan: 'tavsan' },
] : KISILER_TR;
const CASUS = 1;
const KELIME = 'Simit';
const PANO = ['Kaymak', 'Sucuk', 'Börek', 'Gözleme', 'Simit', 'Katmer', 'Açma', 'Bazlama', 'Menemen', EN ? 'Turkish tea' : 'Türk Çayı', 'Sigara Böreği', 'Poğaça'];
const KANIT = 3;

const REPLIKLER_TR: Replik[] = [
  { kim: 2, kime: 3, s: 'Kerem, bu işi artık kim yapıyor?', c: 'Belediye bile yapıyor. Kendi şirketini kurup pişiriyorlar, bizim ilçede 4 büfesi var, fiyatı da oradan tutuyorlar.' },
  { kim: 4, kime: 1, s: 'Ferda Hanım, tutanağa fırın saatlerini nasıl geçtiniz?', c: 'Günde tek parti yazdım, sabah 5\'te. Öğleden sonra fırın soğuk duruyor, 2 kere geldim, ikisinde de kapalıydı.', acik: 'Günde tek parti dedi, oysa Nurcan öğleden sonra "el yakıyor" diye bağırıyor.' },
  { kim: 1, kime: 0, s: 'Yasemin Hanım, müşteri bunun yanına ne istiyor?', c: 'Çay. Başka bir şey soran çıkmıyor, 10 siparişin 9\'u çayla gidiyor, zaten âdetin kendisi o.' },
  { kim: 0, kime: 2, s: 'Nurcan abla, sokakta ne diye bağırıyorsun?', c: 'Önce "taze" diye bağırıyorum. Fırın gün boyu çalıştığı için öğlen "sıcak sıcak" oluyor, 3\'te "el yakıyor" diye bağırıyorum.' },
  { kim: 0, kime: 1, s: 'Ferda Hanım, satış yerini nereye yazdınız?', c: 'Yalnız market rafı yazdım. 3 zincirde raftan satılıyor, sokakta satışa rastlamadım, o yüzden seyyar bölümünü boş bıraktım.', acik: 'Seyyar hanesini boş bıraktı, oysa bu kaldırımda arabayla satılıyor.' },
  { kim: 1, kime: 2, s: 'Nurcan abla, günü nerede geçiriyorsun?', c: 'Kaldırımda. Arabayı iskele çıkışına çekiyorum, kalabalık olunca tablayı başıma alıyorum, 200 tanesi tablaya sığıyor.' },
  { kim: 1, kime: 3, s: 'Kerem, satıcı bu kadar yükü nasıl taşıyor?', c: 'Ortasındaki delikten. Kolunu geçirip 30 tanesini tek kola diziyor, öbür eli tepsiye kalıyor, deliği olmasa 5 tane taşırdı.' },
  { kim: 0, kime: 2, s: 'Nurcan abla, turist bunu neye benzetiyor?', c: 'New York\'un halkasına benzetiyor. Ama onlar hamuru kaynar suda haşlıyor, biz suya ve pekmez şurubuna batırıp susama basıyoruz.' },
  { kim: 2, kime: 1, s: 'Ferda Hanım, tutanakta pişirme adımını nasıl anlattınız?', c: 'Kaynar suda 4 dakika haşlanıyor, sonra fırına giriyor diye yazdım. Kazanı da ölçtüm, 60 litre.', acik: 'Haşlama bagel\'ın adımı, buradaki halka pekmezli suya batırılıyor.' },
];
const REPLIKLER: Replik[] = EN ? [
  { kim: 2, kime: 3, s: 'Kerem, who makes these nowadays?', c: 'Even the municipality does. They set up their own company and bake them, there are 4 kiosks in our district, and they set the price from there.' },
  { kim: 4, kime: 1, s: 'Ms Ferda, how did you write the oven hours in the report?', c: 'I wrote a single batch a day, at 5 in the morning. In the afternoon the oven is cold, I came twice and both times it was closed.', acik: 'She said a single batch a day, yet Nurcan shouts "burning hot" in the afternoon.' },
  { kim: 1, kime: 0, s: 'Ms Yasemin, what do customers want with it?', c: 'Tea. Nobody asks for anything else, 9 out of 10 orders go with tea, that is the custom itself.' },
  { kim: 0, kime: 2, s: 'Nurcan, what do you shout on the street?', c: 'First I shout "fresh". The oven runs all day, so at noon it becomes "nice and warm", and at 3 I shout "burning hot".' },
  { kim: 0, kime: 1, s: 'Ms Ferda, where did you write it is sold?', c: 'I only wrote supermarket shelves. It is sold off the shelf in 3 chains, I never saw it sold on the street, so I left the street vendor part empty.', acik: 'She left the street vendor field empty, yet on this pavement it is sold from a cart.' },
  { kim: 1, kime: 2, s: 'Nurcan, where do you spend the day?', c: 'On the pavement. I pull the cart to the ferry exit, and when it gets crowded I put the tray on my head, 200 of them fit on the tray.' },
  { kim: 1, kime: 3, s: 'Kerem, how does the vendor carry such a load?', c: 'Through the hole in the middle. He slides his arm through and stacks 30 on one arm, the other hand stays on the tray. Without the hole he would carry 5.' },
  { kim: 0, kime: 2, s: 'Nurcan, what do tourists compare it to?', c: 'To the New York ring. But they boil the dough in water, we dip it in water and molasses syrup and press it into sesame.' },
  { kim: 2, kime: 1, s: 'Ms Ferda, how did you describe the baking step in the report?', c: 'I wrote that it gets boiled in water for 4 minutes and then goes into the oven. I measured the pot too, 60 litres.', acik: 'Boiling is the bagel\'s step, the ring here is dipped in molasses water.' },
] : REPLIKLER_TR;

// Basit çizgi yüzler. Gözler .goz sınıfında: göz kırpma animasyonu onları kısıyor.
const GOZ = (x: number, y: number) => `<circle class="goz" cx="${x}" cy="${y}" r="1.9"/>`;
const YUZ: Record<string, string> = {
  porsuk: `<circle cx="11" cy="11" r="3.5" class="koyu"/><circle cx="29" cy="11" r="3.5" class="koyu"/>
    <ellipse cx="20" cy="22" rx="13" ry="12.5" class="ten"/>
    <path d="M14.5 10.5 Q12 18 13.5 27 Q15.5 28 17 26.5 Q17 18 17.5 10Z M25.5 10.5 Q28 18 26.5 27 Q24.5 28 23 26.5 Q23 18 22.5 10Z" class="koyu"/>
    <circle class="goz goz-ak" cx="15.3" cy="22" r="1.5"/><circle class="goz goz-ak" cx="24.7" cy="22" r="1.5"/>
    <ellipse cx="20" cy="29.5" rx="2.6" ry="1.8" class="koyu"/>`,
  ayi: `<circle cx="10" cy="12" r="5" class="ten2"/><circle cx="30" cy="12" r="5" class="ten2"/>
    <circle cx="20" cy="22" r="13" class="ten2"/><ellipse cx="20" cy="27" rx="6" ry="4.5" class="ten"/>
    ${GOZ(15, 20)}${GOZ(25, 20)}<ellipse cx="20" cy="25.5" rx="2.2" ry="1.6" class="koyu"/>`,
  baykus: `<path d="M8 15 L9 3 L16 10Z M32 15 L31 3 L24 10Z" class="ten2"/>
    <ellipse cx="20" cy="22" rx="14" ry="13" class="ten2"/>
    <circle cx="14" cy="20" r="5.6" class="gozluk"/><circle cx="26" cy="20" r="5.6" class="gozluk"/>
    <path d="M19.6 19.5 Q20 18.5 20.4 19.5" class="cizgi"/>
    <circle class="goz" cx="14" cy="20" r="2.4"/><circle class="goz" cx="26" cy="20" r="2.4"/>
    <path d="M17.6 26 L22.4 26 L20 30.5Z" class="vurgu"/>`,
  tilki: `<path d="M7 5 L16 13 L8 19Z M33 5 L24 13 L32 19Z" class="ten2"/>
    <path d="M9.5 9 L13.5 13 L9.5 16Z M30.5 9 L26.5 13 L30.5 16Z" class="koyu"/>
    <path d="M6 15 Q20 8 34 15 Q32 28 20 35 Q8 28 6 15Z" class="ten2"/>
    <path d="M11 24 Q20 21 29 24 Q26 31 20 35 Q14 31 11 24Z" class="ten"/>
    ${GOZ(14.5, 20)}${GOZ(25.5, 20)}<ellipse cx="20" cy="31" rx="2" ry="1.5" class="koyu"/>
    <path d="M8 11 Q20 9 32 11 L30 13 L10 13Z" class="koyu"/><path d="M12 11 Q20 0 28 11Z" class="koyu"/>
    <path d="M12.3 9.2 Q20 7.6 27.7 9.2 L28 10.6 Q20 9.2 12 10.6Z" class="vurgu"/>`,
  tavsan: `<g class="kulak"><ellipse cx="14" cy="9" rx="3.2" ry="8" class="ten2"/><ellipse cx="26" cy="9" rx="3.2" ry="8" class="ten2"/>
    <ellipse cx="14" cy="9" rx="1.4" ry="5.5" class="ten"/><ellipse cx="26" cy="9" rx="1.4" ry="5.5" class="ten"/></g>
    <circle cx="20" cy="24" r="12" class="ten2"/>${GOZ(15.5, 22)}${GOZ(24.5, 22)}
    <path d="M18.5 27 h3 l-1.5 1.6Z" class="vurgu"/><path d="M19 30 h2" class="cizgi"/>`,
};
const yuz = (h: string) => `<svg viewBox="0 0 40 40" aria-hidden="true">${YUZ[h]}</svg>`;

const kac = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const RUTBE: [number, string][] = EN
  ? [[7, 'Chief detective'], [6, 'Chief inspector'], [4, 'Inspector'], [2, 'Deputy inspector'], [0, 'Trainee']]
  : [[7, 'Baş dedektif'], [6, 'Başkomiser'], [4, 'Komiser'], [2, 'Komiser yardımcısı'], [0, 'Stajyer']];
const sakin = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

class Aifall extends HTMLElement {
  private sira = 0;            // ekrandaki replik
  private acilan = 1;          // kaç replik açıldı
  private evre: Evre = 'oku';
  private kanit = new Set<number>();
  private elenen = new Set<string>();
  private secilenKisi: number | null = null;
  private secilenKelime: string | null = null;
  private yaziyor = 0;
  private $!: Record<string, HTMLElement>;

  connectedCallback() {
    this.innerHTML = `
      <div class="af">
        <p class="af-ust"><span>${t('Aranan: geleneksel bir lezzet')}</span>
          <span class="af-kanit" data-kanit title="${t('Açık verdiğini düşündüğün cevaba kanıt iğnesi tak')}"></span></p>
        <div class="af-masa-kap">
          <svg class="af-ok" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path data-ok/></svg>
          <ol class="af-masa" data-masa></ol>
        </div>
        <div class="af-sahne" data-sahne aria-live="polite"></div>
        <div class="af-gez">
          <button type="button" data-geri aria-label="${t('Önceki replik')}">←</button>
          <span class="af-sayac" data-sayac></span>
          <button type="button" class="af-sonraki" data-ileri>${t('Sıradaki')}</button>
          <button type="button" class="af-karar" data-karar>${t('Suçla')}</button>
        </div>
        <ul class="af-pano" data-pano aria-label="${t('Pano: on iki kart, kelime içlerinden biri. Dokunup eleyebilirsin.')}"></ul>
      </div>`;
    const q = (s: string) => this.querySelector<HTMLElement>(`[data-${s}]`)!;
    this.$ = { masa: q('masa'), sahne: q('sahne'), sayac: q('sayac'), pano: q('pano'), karar: q('karar'),
      geri: q('geri'), ileri: q('ileri'), kanit: q('kanit'), ok: q('ok') };
    this.$.geri.addEventListener('click', () => this.git(-1));
    this.$.ileri.addEventListener('click', () => this.git(1));
    this.$.karar.addEventListener('click', () => this.karar());
    this.$.sahne.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-igne]')) this.igne();
      else if (this.yaziyor) this.bitirYazi();
    });
    this.$.masa.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]');
      if (!b || this.evre !== 'kisi') return;
      this.secilenKisi = Number(b.dataset.k);
      this.evre = 'kelime';
      this.ciz();
    });
    this.$.pano.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-w]');
      if (!b || this.evre === 'bitti' || this.evre === 'kisi') return;
      const w = b.dataset.w!;
      if (this.evre === 'kelime') { this.secilenKelime = w; this.bitir(); return; }
      if (this.elenen.has(w)) this.elenen.delete(w); else this.elenen.add(w);
      b.dataset.d = this.elenen.has(w) ? 'elendi' : '';
      b.setAttribute('aria-pressed', String(this.elenen.has(w)));
    });
    this.ciz();
    this.yaz();
  }

  disconnectedCallback() { clearInterval(this.yaziyor); }

  private git(d: number) {
    if (this.evre !== 'oku') return;
    this.bitirYazi();
    const yeni = this.sira + d;
    if (yeni < 0 || yeni >= REPLIKLER.length) return;
    this.sira = yeni;
    const ilk = yeni === this.acilan;
    if (ilk) this.acilan++;
    this.ciz();
    if (ilk) this.yaz();
  }

  // Cevap önce "..." olarak bekliyor, sonra harf harf yazılıyor. Dokununca atlıyor.
  private yaz() {
    const p = this.$.sahne.querySelector<HTMLElement>('[data-cevap]');
    if (!p || sakin()) return;
    const tam = REPLIKLER[this.sira].c;
    let n = -14;
    p.textContent = '';
    p.classList.add('af-noktalar');
    this.yaziyor = window.setInterval(() => {
      n += 2;
      if (n < 0) return;
      p.classList.remove('af-noktalar');
      p.textContent = tam.slice(0, n);
      if (n >= tam.length) this.bitirYazi();
    }, 22);
  }

  private bitirYazi() {
    if (!this.yaziyor) return;
    clearInterval(this.yaziyor);
    this.yaziyor = 0;
    const p = this.$.sahne.querySelector<HTMLElement>('[data-cevap]');
    if (p) { p.classList.remove('af-noktalar'); p.textContent = REPLIKLER[this.sira].c; }
  }

  private igne() {
    const i = this.sira;
    if (this.kanit.has(i)) this.kanit.delete(i);
    else if (this.kanit.size >= KANIT) {
      this.$.kanit.classList.remove('af-salla');
      void this.$.kanit.offsetWidth;
      this.$.kanit.classList.add('af-salla');
      return;
    } else this.kanit.add(i);
    this.bitirYazi();
    this.ciz(true);
  }

  private karar() {
    this.bitirYazi();
    if (this.evre === 'bitti') { this.sifirla(); return; }
    this.evre = this.evre === 'oku' ? 'kisi' : 'oku';
    this.secilenKisi = null; this.secilenKelime = null;
    this.ciz();
  }

  private sifirla() {
    this.sira = 0; this.acilan = 1; this.evre = 'oku';
    this.kanit.clear(); this.elenen.clear();
    this.secilenKisi = null; this.secilenKelime = null;
    this.ciz();
    this.yaz();
  }

  private bitir() {
    this.evre = 'bitti';
    this.ciz();
  }

  private sonuc() {
    const kisi = this.secilenKisi === CASUS;
    const kelime = this.secilenKelime === KELIME;
    const dogruKanit = [...this.kanit].filter((i) => REPLIKLER[i].acik).length;
    const erken = kisi && this.acilan < REPLIKLER.length;
    const puan = (kisi ? 2 : 0) + (kelime ? 1 : 0) + dogruKanit + (erken ? 1 : 0);
    const rutbe = RUTBE.find(([p]) => puan >= p)![1];
    const damga = t(kisi && kelime ? 'Dosya kapandı' : kisi || kelime ? 'Yarısı doğru' : 'Casus kaçtı');
    const satir = (ok: boolean, metin: string, artı: string) =>
      `<li data-ok="${ok}"><span>${metin}</span><b>${ok ? artı : '0'}</b></li>`;
    const aciklar = REPLIKLER.map((r, i) => r.acik
      ? `<li data-ok="${this.kanit.has(i)}">${kac(r.acik)} <small>${t(this.kanit.has(i) ? 'yakaladın' : 'kaçırdın')}</small></li>` : '').join('');
    return `<div class="af-sonuc">
      <p class="af-damga" data-iyi="${kisi && kelime}">${damga}</p>
      <ul class="af-puan">
        ${satir(kisi, `${EN ? 'Spy' : 'Casus'} ${KISILER[CASUS].ad}`, '+2')}
        ${satir(kelime, `${EN ? 'Word' : 'Kelime'} ${KELIME}`, '+1')}
        ${satir(dogruKanit > 0, `${EN ? 'Correct evidence' : 'Doğru kanıt'} ${dogruKanit}/${this.kanit.size || 0}`, `+${dogruKanit}`)}
        ${satir(erken, erken ? (EN ? `Caught early, at line ${this.acilan}` : `Erken yakaladın, ${this.acilan}. replikte`) : t('Erken yakalama'), '+1')}
      </ul>
      <p class="af-rutbe"><b>${puan}</b><span>/ 7 · ${rutbe}</span></p>
      <p class="af-acik-baslik">${EN ? `Where ${KISILER[CASUS].ad} slipped` : `${KISILER[CASUS].ad} açık verdiği yerler`}</p>
      <ul class="af-aciklar">${aciklar}</ul>
    </div>`;
  }

  private ciz(igneAnim = false) {
    const r = REPLIKLER[this.sira];
    const { evre } = this;
    this.dataset.evre = evre;
    const igneler = KISILER.map((_, k) => [...this.kanit].filter((i) => REPLIKLER[i].kime === k).length);

    this.$.masa.innerHTML = KISILER.map((k, i) => {
      const durum = evre === 'bitti'
        ? (i === CASUS ? (this.secilenKisi === CASUS ? 'yakalandi' : 'kacti') : this.secilenKisi === i ? 'masum' : '')
        : evre === 'oku' ? (i === r.kim ? 'soruyor' : i === r.kime ? 'cevapliyor' : '') : this.secilenKisi === i ? 'secili' : '';
      return `<li><button type="button" data-k="${i}" data-durum="${durum}" ${evre === 'kisi' ? '' : 'tabindex="-1"'}
        aria-label="${k.ad}, ${k.rol}"><span class="af-yuz" data-h="${k.hayvan}" style="--gecikme:${(i * 1.3) % 4}s">${yuz(k.hayvan)}</span>
        <span class="af-ad">${k.ad}</span><span class="af-igne" aria-label="${igneler[i]} ${EN ? 'evidence' : 'kanıt'}">${'<i></i>'.repeat(igneler[i])}</span></button></li>`;
    }).join('');

    const x = (i: number) => 10 + i * 20;
    this.$.ok.setAttribute('d', evre === 'oku'
      ? `M${x(r.kim)} 19 Q${(x(r.kim) + x(r.kime)) / 2} ${-10 + Math.abs(r.kime - r.kim) * -2} ${x(r.kime)} 19` : '');

    if (evre === 'oku') {
      const igneli = this.kanit.has(this.sira);
      this.$.sahne.innerHTML = `
        <p class="af-balon af-soru-b"><small>${KISILER[r.kim].ad} → ${KISILER[r.kime].ad}</small>${kac(r.s)}</p>
        <div class="af-balon af-cevap-b" data-igneli="${igneli}">
          <p data-cevap>${kac(r.c)}</p>
          <button type="button" class="af-igne-tak ${igneli && igneAnim ? 'af-cak' : ''}" data-igne aria-pressed="${igneli}">
            <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.2"/><path d="M9.6 9.6 14 14"/></svg>
            ${t(igneli ? 'Kanıt' : 'Açık var')}</button>
        </div>`;
    } else if (evre === 'bitti') {
      this.$.sahne.innerHTML = this.sonuc();
    } else {
      this.$.sahne.innerHTML = `<p class="af-soru">${evre === 'kisi' ? t('Kelimeyi bilmeyen kim? Masadan birini seç.') : EN ? `You said ${KISILER[this.secilenKisi!].ad}. Which word is it? Pick from the board.` : `${KISILER[this.secilenKisi!].ad}, dedin. Kelime hangisi? Panodan seç.`}</p>`;
    }

    this.$.kanit.innerHTML = `${t('Kanıt')} ${Array.from({ length: KANIT }, (_, i) => `<i data-dolu="${i < KANIT - this.kanit.size}"></i>`).join('')}`;
    this.$.sayac.textContent = `${this.sira + 1} / ${REPLIKLER.length}`;
    (this.$.geri as HTMLButtonElement).disabled = evre !== 'oku' || this.sira === 0;
    (this.$.ileri as HTMLButtonElement).disabled = evre !== 'oku' || this.sira === REPLIKLER.length - 1;
    this.$.ileri.textContent = this.sira + 1 < this.acilan ? '→' : t('Sıradaki');
    this.$.karar.textContent = t(evre === 'bitti' ? 'Baştan' : evre === 'oku' ? 'Suçla' : 'Vazgeç');
    this.$.pano.innerHTML = PANO.map((w) => {
      const d = evre === 'bitti' ? (w === KELIME ? 'kelime' : w === this.secilenKelime ? 'yanlis' : this.elenen.has(w) ? 'elendi' : '')
        : this.elenen.has(w) ? 'elendi' : '';
      return `<li><button type="button" data-w="${w}" data-d="${d}" aria-pressed="${this.elenen.has(w)}"><span>${w}</span></button></li>`;
    }).join('');
  }
}

customElements.define('c-aifall', Aifall);
export {};
