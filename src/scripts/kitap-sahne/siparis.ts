/**
 * F06 PNR, e-bilet, EMD ve Order. Varyantlar:
 * - yasam: Order kalemleri teklif -> sipariş -> ödendi -> ifa edildi;
 *   her kalemin durumu ayrı ilerliyor, IROPS bir kalemi düşürüyor.
 * - pnr: PNR'ın beş zorunlu alanı (isim, güzergâh, telefon, biletleme,
 *   kaydı yapan). Beşi dolmadan kayıt kapanmıyor.
 * - kupon: 13 haneli bilet numarası (3 hane havayolu + 10 seri) ve 4 kupon
 *   sınırı; segment arttıkça birleşik (conjunction) bilet açılıyor.
 * - emd: hizmet kartlarını EMD-A ya da EMD-S kutusuna koy.
 * - odeme: bölünmüş ödeme; PNR'da form of payment sınırı, Order'da kalem başına ödeme.
 * - gorunurluk: interline PNR'ı kim ne kadar görüyor.
 */
import { Sahne, el } from './ortak';
import { pnrEkrani, biletKocani, emdFisi, orderFisi, ikon } from './belgeler';

type Varyant = 'yasam' | 'pnr' | 'kupon' | 'emd' | 'odeme' | 'gorunurluk';
const DURUM = ['Teklif', 'Sipariş', 'Ödendi', 'İfa edildi'];

class Siparis extends Sahne {
  private v: Varyant = 'yasam';
  private sahne!: HTMLDivElement;
  private metin!: HTMLParagraphElement;

  protected kur() {
    this.v = (this.getAttribute('varyant') as Varyant) || 'yasam';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.sahne = el('div', { class: 'ks-belge-alan' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    ({ yasam: () => this.yasam(k), pnr: () => this.pnr(k), kupon: () => this.kupon(k), emd: () => this.emd(k), odeme: () => this.odeme(k), gorunurluk: () => this.gorunurluk(k) })[this.v]();
  }

  private yasam(k: HTMLElement) {
    const kalem = [{ ad: 'Uçuş IST-LHR', ikon: 'ucak', d: 0 }, { ad: 'Bagaj 23 kg', ikon: 'bavul', d: 0 }, { ad: 'Koltuk 14A', ikon: 'koltuk', d: 0 }, { ad: 'Lounge', ikon: 'fincan', d: 0 }];
    let irops = false;
    const ciz = (yeni = -1) => {
      this.sahne.replaceChildren();
      const o = el('div', { class: 'b-order' }, '', this.sahne);
      const ust = el('div', { class: 'b-order-ust' }, '', o); el('span', {}, 'ORDER', ust); el('b', {}, 'OR-58K2', ust);
      kalem.forEach((c, i) => {
        const r = el('div', { class: 'b-order-kalem ks-durumlu' }, '', o);
        r.append(ikon(c.ikon)); el('span', {}, c.ad, r);
        const d = el('span', { class: `ks-durum d${c.d}` }, c.d < 0 ? 'İfa edilemedi' : DURUM[c.d], r);
        if (i === yeni) d.toggleAttribute('data-yeni', true);
      });
    };
    const ilerle = (hedef: number, ne: number[]) => { ne.forEach(i => { if (kalem[i].d >= 0) kalem[i].d = Math.max(kalem[i].d, hedef); }); };
    this.dugme('Siparişe çevir', () => { ilerle(1, [0, 1, 2, 3]); ciz(); this.metin.textContent = 'Teklif kabul edildi: dört kalem tek siparişte, her birinin durumu ayrı.'; }, k);
    this.dugme('Bileti ve bagajı öde', () => { ilerle(2, [0, 1]); ciz(1); this.metin.textContent = 'Ödeme kalem bazında: uçuş ve bagaj ödendi, koltuk ve lounge hâlâ siparişte bekliyor.'; }, k);
    this.dugme('Kalanı öde', () => { ilerle(2, [2, 3]); ciz(3); this.metin.textContent = 'Bütün kalemler ödendi. İfa da kalem kalem olacak.'; }, k);
    this.dugme('Uçuş günü', () => {
      if (irops) { ilerle(3, [0, 1, 2]); } else ilerle(3, [0, 1, 2, 3]);
      ciz(); this.metin.textContent = irops ? 'Lounge kapalı olduğu için yalnızca o kalem ifa edilemedi; sipariş kalanı teslim etti, lounge için iade kalem bazında yapılabilir.' : 'Uçuş, bagaj, koltuk ve lounge ayrı ayrı ifa edildi.';
    }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement;
    a.append('IROPS: lounge kapalı');
    c.addEventListener('change', () => { irops = c.checked; kalem[3].d = irops ? -1 : Math.max(0, kalem[3].d); ciz(); });
    this.dugme('Baştan', () => { kalem.forEach(x => (x.d = 0)); irops = false; c.checked = false; ciz(); this.metin.textContent = ''; }, k);
    ciz();
    this.metin.textContent = 'Önce teklif var; sipariş olunca her kalem kendi yolunda ilerler. Düğmelerle sırayla ilerlet.';
  }

  private pnr(k: HTMLElement) {
    const ALAN = [
      { k: 'P', ad: 'Telefon', satir: ' AP IST 90 212 000 00 00' },
      { k: 'R', ad: 'Kaydı yapan', satir: ' RF AJANS/MERT' },
      { k: 'I', ad: 'Güzergâh', satir: ' 1 XX101 Y 12MAR ISTLHR HK1' },
      { k: 'N', ad: 'İsim', satir: '1.1YOLCU/ORNEK MR' },
      { k: 'T', ad: 'Biletleme', satir: ' TK TL10MAR/IST1A' },
    ];
    const dolu = new Set<string>();
    let kayit = '';
    const ciz = (yeni?: string) => {
      this.sahne.replaceChildren();
      const satirlar = ALAN.filter(a => dolu.has(a.k)).map(a => ({ metin: a.satir, yeni: a.k === yeni }));
      if (!satirlar.length) satirlar.push({ metin: ' (boş kayıt)', yeni: false });
      pnrEkrani(this.sahne, kayit || '------', satirlar);
    };
    ALAN.forEach(a => this.dugme(`${a.ad} (${a.k})`, () => { dolu.add(a.k); ciz(a.k); this.metin.textContent = `${a.ad} eklendi. ${5 - dolu.size} zorunlu alan kaldı.`; }, k));
    this.dugme('Kaydet (ER)', () => {
      const eksik = ALAN.filter(a => !dolu.has(a.k)).map(a => a.ad);
      if (eksik.length) { this.metin.textContent = `Sistem kaydı reddediyor: ${eksik.join(', ')} eksik. Akılda kalsın diye baş harfleri PRINT.`; return; }
      kayit = 'K7Q2MX'; ciz(); this.metin.textContent = 'Beş alan tamam, kayıt kapandı ve 6 karakterlik kayıt kodu (record locator) verildi.';
    }, k, 'ks-dugme ks-birincil');
    ciz();
    this.metin.textContent = 'Boş bir PNR. Alanları ekle ve kaydetmeyi dene.';
  }

  private kupon(k: HTMLElement) {
    let seg = 3;
    const ciz = () => {
      this.sahne.replaceChildren();
      const n = Math.ceil(seg / 4);
      for (let b = 0; b < n; b++) {
        const kup = Array.from({ length: Math.min(4, seg - b * 4) }, (_, i) => `seg ${b * 4 + i + 1}`);
        biletKocani(this.sahne, { no: `235-24700082${54 + b}`, rota: b ? 'birleşik bilet' : 'IST → … ', kuponlar: kup, baslik: b ? `Birleşik bilet ${b + 1}` : 'E-bilet' });
      }
      const no = el('div', { class: 'ks-bilet-no', 'aria-hidden': 'true' }, '', this.sahne);
      el('b', {}, '235', no); el('span', {}, '2470008254', no);
      this.metin.textContent = `İlk üç hane bileti kesen havayolunun kodu, kalan on hane seri numarası. Bir bilet en fazla 4 kupon taşıyor: ${seg} segment için ${n} bilet numarası gerekiyor${n > 1 ? ', ardışık numaralı birleşik (conjunction) bilet olarak' : ''}.`;
    };
    this.kaydirici('Segment sayısı', 1, 12, 1, seg, v => `${v}`, v => { seg = v; ciz(); }, k);
    ciz();
  }

  private emd(k: HTMLElement) {
    const KART = [
      { ad: 'Fazla bagaj', ikon: 'bavul', dogru: 'A' }, { ad: 'Koltuk seçimi', ikon: 'koltuk', dogru: 'A' },
      { ad: 'Lounge', ikon: 'fincan', dogru: 'S' }, { ad: 'Değişiklik cezası', ikon: 'degis', dogru: 'S' },
      { ad: 'Uçak içi yemek', ikon: 'yemek', dogru: 'A' }, { ad: 'Seyahat sigortası', ikon: 'kalkan', dogru: 'S' },
    ];
    const secim = new Map<number, string>();
    const ciz = () => {
      this.sahne.replaceChildren();
      const iki = el('div', { class: 'ko-iki' }, '', this.sahne);
      for (const [t, ad] of [['A', 'EMD-A · uçuş kuponuna bağlı'], ['S', 'EMD-S · bağımsız']] as const) {
        const y = el('div', { class: 'ko-yan' }, '', iki); el('h3', {}, ad, y);
        KART.forEach((c, i) => { if (secim.get(i) === t) emdFisi(y, { tur: `EMD-${t}` as 'EMD-A', ad: c.ad, ikonAd: c.ikon, bag: c.dogru === t ? '✓' : 'yanlış kutu', yeni: true }); });
      }
      const dogru = KART.filter((c, i) => secim.get(i) === c.dogru).length;
      this.metin.textContent = secim.size < KART.length ? 'Her hizmet için bir kutu seç. Uçuşun kendisinde tüketilen hizmet kupona bağlanır.' : `${dogru}/6 doğru. Bagaj, koltuk ve yemek belirli bir uçuş kuponunda kullanılır (EMD-A); ceza, lounge ve sigorta uçuştan bağımsızdır (EMD-S).`;
    };
    KART.forEach((c, i) => {
      const g = el('div', { class: 'ks-kart-sec' }, '', k);
      g.append(ikon(c.ikon)); el('span', {}, c.ad, g);
      this.dugme('A', () => { secim.set(i, 'A'); ciz(); }, g);
      this.dugme('S', () => { secim.set(i, 'S'); ciz(); }, g);
    });
    ciz();
  }

  private odeme(k: HTMLElement) {
    let kart = 2;
    const ciz = () => {
      this.sahne.replaceChildren();
      const iki = el('div', { class: 'ko-iki' }, '', this.sahne);
      const sol = el('div', { class: 'ko-yan' }, '', iki); el('h3', {}, 'PNR + bilet', sol);
      const satir = Array.from({ length: Math.min(kart, 3) }, (_, i) => ({ metin: ` FP CC${i + 1} ****${4100 + i}` }));
      pnrEkrani(sol, 'K7Q2MX', [{ metin: '1.1YOLCU/ORNEK MR' }, ...satir]);
      for (let i = 3; i < kart; i++) emdFisi(sol, { tur: 'EMD-S', ad: `MCO ödeme ${i + 1}`, ikonAd: 'bilet', bag: 'ayrı belge', yeni: true });
      const sag = el('div', { class: 'ko-yan' }, '', iki); el('h3', {}, 'Order', sag);
      orderFisi(sag, 'OR-58K2', Array.from({ length: kart }, (_, i) => ({ ad: `${['Uçuş', 'Bagaj', 'Lounge', 'Koltuk', 'Yemek', 'Wi-Fi'][i]} · kart ${i + 1}`, ikonAd: ['ucak', 'bavul', 'fincan', 'koltuk', 'yemek', 'wifi'][i] })));
      this.metin.textContent = kart > 3 ? `Bilete en fazla üç ödeme şekli yazılabiliyor; ${kart - 3} ödeme MCO ya da EMD ile ayrı belgeye taşınıyor. Order'da her kalem kendi kartıyla ödeniyor.` : 'Ödeme şekli sayısını artır; bilet tarafında duvara çarpıldığı yeri izle.';
    };
    this.kaydirici('Farklı kartla ödeme', 1, 6, 1, kart, v => `${v}`, v => { kart = v; ciz(); }, k);
    ciz();
  }

  private gorunurluk(k: HTMLElement) {
    const seg = [{ c: 'XX', s: ' 1 XX101 Y IST LHR' }, { c: 'YY', s: ' 2 YY202 M LHR JFK' }, { c: 'ZZ', s: ' 3 ZZ303 K JFK MIA' }];
    let kim = 'GDS';
    const ciz = () => {
      this.sahne.replaceChildren();
      pnrEkrani(this.sahne, kim === 'GDS' ? 'GDS4TR' : kim === 'XX' ? 'XX7KQ2' : kim === 'YY' ? 'YY9PL1' : 'ZZ3MN8', [
        { metin: '1.1YOLCU/ORNEK MR' },
        ...seg.map(g => ({ metin: kim === 'GDS' || kim === g.c ? g.s : ' * * * başka taşıyıcı * * *' })),
      ]);
      this.metin.textContent = kim === 'GDS' ? 'GDS bütün güzergâhı görüyor; her havayolunun sisteminde ise ayrı bir kayıt ve ayrı bir kayıt kodu var.' : `${kim} kendi sisteminde yalnızca kendi segmentini görüyor. Yolcunun bütün yolculuğu hakkında karar veremiyor.`;
    };
    this.secim('Kim bakıyor', [['GDS', 'GDS'], ['XX', 'XX'], ['YY', 'YY'], ['ZZ', 'ZZ']], 'GDS', v => { kim = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-siparis', Siparis);
