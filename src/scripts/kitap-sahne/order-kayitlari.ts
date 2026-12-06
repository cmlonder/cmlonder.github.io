/**
 * c095: aynı değişiklik eski dünyada kaç kayda ve mesaja, Order dünyasında
 * kaç kaleme dokunuyor. Eski dünya: PNR + e-bilet + EMD-A (uçuşa bağlı) +
 * EMD-S (bağımsız). Bileti kesen ile uçuşu işleten farklıysa associate /
 * disassociate ve gelir paylaşımı mesajları da biniyor.
 * Sayımlar sadeleştirilmiş: her belge değişikliği bir kayıt, her taşıyıcılar
 * arası bildirim bir mesaj.
 */
import { Sahne, el } from './ortak';

type Kayit = { ad: string; alt: string; ic?: boolean };
type Islem = 'bagaj' | 'koltuk' | 'ucus' | 'lounge';

class OrderKayitlari extends Sahne {
  private ortak = false;
  private ucus = 'IST-LHR 101';
  private biletNo = 1;
  private emdA: string[] = [];
  private emdS: string[] = [];
  private kalemler: string[] = [];
  private sayac = { eskiKayit: 0, eskiMesaj: 0, yeniKayit: 0, yeniMesaj: 0 };
  private eski!: HTMLDivElement;
  private yeni!: HTMLDivElement;
  private eskiSayac!: HTMLDivElement;
  private yeniSayac!: HTMLDivElement;
  private eskiMesaj!: HTMLDivElement;
  private yeniMesaj!: HTMLDivElement;
  private metin!: HTMLParagraphElement;

  protected kur() {
    const kontrol = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const islemler: [Islem, string][] = [['bagaj', 'Bagaj ekle'], ['koltuk', 'Koltuk seç'], ['ucus', 'Uçuşu değiştir'], ['lounge', 'Lounge ekle']];
    for (const [i, ad] of islemler) this.dugme(ad, () => this.yap(i), kontrol);
    this.dugme('Baştan', () => this.sifirla(), kontrol);
    const anahtar = el('label', { class: 'ks-anahtar' }, '', this.kok);
    const kutu = el('input', { type: 'checkbox' }, '', anahtar) as HTMLInputElement;
    anahtar.append('Bileti kesen ile uçuşu işleten farklı (interline ya da codeshare)');
    kutu.addEventListener('change', () => { this.ortak = kutu.checked; });

    const iki = el('div', { class: 'ko-iki' }, '', this.kok);
    const yan = (baslik: string) => {
      const y = el('div', { class: 'ko-yan' }, '', iki);
      el('h3', {}, baslik, y);
      const sayac = el('div', { class: 'ko-sayac', 'aria-live': 'polite' }, '', y);
      const mesaj = el('div', { class: 'ko-mesaj', 'aria-hidden': 'true' }, '', y);
      return [el('div', { class: 'ko-kayitlar' }, '', y), sayac, mesaj] as const;
    };
    [this.eski, this.eskiSayac, this.eskiMesaj] = yan('PNR, e-bilet ve EMD');
    [this.yeni, this.yeniSayac, this.yeniMesaj] = yan('ONE Order');
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, 'Bilet alındı: eski dünyada bir PNR ve bir e-bilet, Order dünyasında tek sipariş ve bir uçuş kalemi var. Bir işlem seç.', this.kok);
    el('p', { class: 'ks-not' }, 'Her kare bir mesaj. Mavi olanlar havayolunun kendi sistemleri arasında kalıyor, diğer renk karşı taşıyıcıya gidiyor.', this.kok);
    this.sifirla();
  }

  private sifirla() {
    this.ucus = 'IST-LHR 101';
    this.biletNo = 1;
    this.emdA = []; this.emdS = [];
    this.kalemler = ['Uçuş · IST-LHR'];
    this.sayac = { eskiKayit: 0, eskiMesaj: 0, yeniKayit: 0, yeniMesaj: 0 };
    this.eskiMesaj.replaceChildren(); this.yeniMesaj.replaceChildren();
    this.ciz([], []);
  }

  private mesaj(hedef: HTMLDivElement, n: number, ortak: boolean) {
    for (let i = 0; i < n; i++) {
      const k = el('i', ortak ? { class: 'ko-ortak' } : {}, '', hedef);
      k.style.animationDelay = `${i * 90}ms`;
    }
  }

  private yap(islem: Islem) {
    const o = this.ortak;
    const eskiDokunan: string[] = [], yeniDokunan: string[] = [];
    let eM = 0, eO = 0, yO = 0, aciklama = '';
    if (islem === 'bagaj' || islem === 'koltuk') {
      const ad = islem === 'bagaj' ? 'Bagaj' : 'Koltuk';
      const no = `EMD-A ${this.emdA.length + this.emdS.length + 1}`;
      this.emdA.push(`${no}|${ad}, e-bilet kuponuna bağlı`);
      eskiDokunan.push('PNR', no); eM = 1; eO = o ? 2 : 0;
      this.kalemler.push(`${ad} · IST-LHR`); yeniDokunan.push('Order', `${ad} · IST-LHR`); yO = o ? 1 : 0;
      aciklama = `${ad}: eski dünyada yeni bir EMD-A kesiliyor, PNR'a hizmet satırı ekleniyor ve EMD e-bilet kuponuyla ilişkilendiriliyor${o ? '; işleten taşıyıcıya EMD bilgisi ve gelir paylaşımı ayrıca gidiyor' : ''}. Order'da aynı siparişe bir kalem ekleniyor.`;
    } else if (islem === 'ucus') {
      this.ucus = this.ucus.startsWith('IST-LHR') ? 'IST-LGW 105' : 'IST-LHR 101';
      this.biletNo++;
      eskiDokunan.push('PNR', 'E-bilet', ...this.emdA.map(e => e.split('|')[0]));
      eM = 1 + 2 * this.emdA.length; eO = o ? 1 + this.emdA.length : 0;
      const r = this.ucus.slice(0, 7);
      this.kalemler = this.kalemler.map(k => k.includes('·') && !k.startsWith('Lounge') ? k.replace(/IST-L[A-Z]{2}/, r) : k);
      yeniDokunan.push('Order', ...this.kalemler.filter(k => !k.startsWith('Lounge'))); yO = o ? 1 : 0;
      aciklama = `Uçuş değişikliği: PNR'da segment değişiyor, e-bilet yeniden düzenleniyor${this.emdA.length ? ` ve ${this.emdA.length} EMD-A eski kupondan koparılıp yenisine bağlanıyor (her biri disassociate ve associate)` : ''}${o ? '; her belge işleten taşıyıcıya yeniden bildiriliyor' : ''}. Order'da uçuş kalemi değişiyor, ek hizmetler aynı siparişte kalıyor.`;
    } else {
      const no = `EMD-S ${this.emdA.length + this.emdS.length + 1}`;
      this.emdS.push(`${no}|Lounge, uçuşa bağlı değil`);
      eskiDokunan.push('PNR', no);
      this.kalemler.push('Lounge · İstanbul'); yeniDokunan.push('Order', 'Lounge · İstanbul');
      aciklama = 'Lounge: uçuşa bağlı olmadığı için bağımsız bir EMD-S kesiliyor, kupon ilişkilendirmesi yok. Order\'da yine aynı siparişe bir kalem.';
    }
    this.sayac.eskiKayit += eskiDokunan.length;
    this.sayac.eskiMesaj += eM + eO;
    this.sayac.yeniKayit += 1;
    this.sayac.yeniMesaj += yO;
    this.mesaj(this.eskiMesaj, eM, false); this.mesaj(this.eskiMesaj, eO, true);
    this.mesaj(this.yeniMesaj, yO, true);
    this.metin.textContent = aciklama;
    this.ciz(eskiDokunan, yeniDokunan);
  }

  private kart(hedef: HTMLElement, k: Kayit, dokundu: boolean, onceki: Set<string>) {
    const d = el('div', { class: `ko-kayit${k.ic ? ' ko-ic' : ''}` }, '', hedef);
    el('strong', {}, k.ad, d);
    el('span', {}, k.alt, d);
    if (dokundu) d.toggleAttribute('data-dokundu', true);
    if (!onceki.has(k.ad)) d.toggleAttribute('data-yeni', true);
  }

  private ciz(eskiDokunan: string[], yeniDokunan: string[]) {
    const onceE = new Set([...this.eski.querySelectorAll('strong')].map(s => s.textContent ?? ''));
    const onceY = new Set([...this.yeni.querySelectorAll('strong')].map(s => s.textContent ?? ''));
    const ilk = onceE.size === 0;
    this.eski.replaceChildren(); this.yeni.replaceChildren();
    const eski: Kayit[] = [
      { ad: 'PNR', alt: `${this.ucus} · yolcu, iletişim${this.emdA.length + this.emdS.length ? `, ${this.emdA.length + this.emdS.length} hizmet satırı` : ''}` },
      { ad: 'E-bilet', alt: `${this.biletNo}. düzenleme · ödeme, ücret, kuponlar` },
      ...this.emdA.map(e => { const [ad, alt] = e.split('|'); return { ad, alt, ic: true }; }),
      ...this.emdS.map(e => { const [ad, alt] = e.split('|'); return { ad, alt }; }),
    ];
    for (const k of eski) this.kart(this.eski, k, eskiDokunan.includes(k.ad), ilk ? new Set(eski.map(x => x.ad)) : onceE);
    this.kart(this.yeni, { ad: 'Order', alt: `${this.kalemler.length} kalem · tek kayıt, tek ödeme` }, yeniDokunan.includes('Order'), ilk ? new Set(['Order']) : onceY);
    for (const k of this.kalemler) this.kart(this.yeni, { ad: k, alt: 'Order kalemi', ic: true }, yeniDokunan.includes(k), ilk ? new Set(this.kalemler) : onceY);
    const sayacYaz = (h: HTMLElement, kayit: number, mesaj: number) => {
      h.replaceChildren();
      for (const [ad, v] of [['dokunulan kayıt', kayit], ['mesaj', mesaj]] as const) {
        const d = el('div', {}, '', h); el('b', {}, String(v), d); d.append(ad);
      }
    };
    sayacYaz(this.eskiSayac, this.sayac.eskiKayit, this.sayac.eskiMesaj);
    sayacYaz(this.yeniSayac, this.sayac.yeniKayit, this.sayac.yeniMesaj);
  }
}

customElements.define('c-order-kayitlari', OrderKayitlari);
