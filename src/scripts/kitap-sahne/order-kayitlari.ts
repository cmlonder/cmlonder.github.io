/**
 * c095: aynı değişiklik eski dünyada kaç kayda ve mesaja, Order dünyasında
 * kaç kaleme dokunuyor. Eski dünya: PNR + e-bilet + EMD-A (uçuşa bağlı) +
 * EMD-S (bağımsız). Bileti kesen ile uçuşu işleten farklıysa associate /
 * disassociate ve gelir paylaşımı mesajları da biniyor.
 * Sayımlar sadeleştirilmiş: her belge değişikliği bir kayıt, her taşıyıcılar
 * arası bildirim bir mesaj.
 */
import { Sahne, el } from './ortak';
import { pnrEkrani, biletKocani, emdFisi, orderFisi, ikon } from './belgeler';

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
  private oncekiKalemler: string[] = [];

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
    el('p', { class: 'ks-not' }, 'Her zarf bir mesaj. Mavi zarflar havayolunun kendi sistemleri arasında kalıyor, diğer renktekiler karşı taşıyıcıya gidiyor.', this.kok);
    this.sifirla();
  }

  private sifirla() {
    this.ucus = 'IST-LHR 101';
    this.biletNo = 1;
    this.emdA = []; this.emdS = [];
    this.kalemler = ['Uçuş · IST-LHR'];
    this.sayac = { eskiKayit: 0, eskiMesaj: 0, yeniKayit: 0, yeniMesaj: 0 };
    this.eskiMesaj.replaceChildren(); this.yeniMesaj.replaceChildren();
    this.eski.replaceChildren();
    this.oncekiKalemler = [...this.kalemler];
    this.ciz([], []);
  }

  private mesaj(hedef: HTMLDivElement, n: number, ortak: boolean) {
    for (let i = 0; i < n; i++) {
      const k = ikon('zarf', ortak ? 'b-ikon ko-ortak' : 'b-ikon');
      hedef.append(k);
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

  private ciz(eskiDokunan: string[], yeniDokunan: string[]) {
    const ilk = this.eski.childElementCount === 0;
    this.eski.replaceChildren(); this.yeni.replaceChildren();
    const lhr = this.ucus.startsWith('IST-LHR');
    const biletNo = `000-24${String(70000000 + this.biletNo * 4127).slice(0, 8)}`;
    const satir = (metin: string, ad: string) => ({ metin, yeni: !ilk && eskiDokunan.includes(ad) });
    const hizmet = [...this.emdA, ...this.emdS].map(e => e.split('|'));
    pnrEkrani(this.eski, 'K7Q2MX', [
      { metin: '1.1YOLCU/ORNEK MR' },
      satir(` 1 XX${lhr ? '101' : '105'} Y 12MAR IST${lhr ? 'LHR' : 'LGW'} HK1`, 'E-bilet'),
      ...hizmet.map(([no, ad]) => satir(` SSR ${ad.startsWith('Bagaj') ? 'XBAG 1PC' : ad.startsWith('Koltuk') ? 'SEAT 14A' : 'LNGE IST'} ${no}`, no)),
      satir(` FA PAX ${biletNo}/ET`, 'E-bilet'),
    ]);
    biletKocani(this.eski, { no: biletNo, rota: lhr ? 'IST → LHR' : 'IST → LGW', kuponlar: [`${lhr ? 'LHR' : 'LGW'} ${this.biletNo > 1 ? 'yeniden' : 'OK'}`], yeni: !ilk && eskiDokunan.includes('E-bilet') });
    const ikonAd = (ad: string) => ad.startsWith('Bagaj') ? 'bavul' : ad.startsWith('Koltuk') ? 'koltuk' : ad.startsWith('Lounge') ? 'fincan' : 'ucak';
    for (const e of this.emdA) {
      const [no, alt] = e.split('|');
      emdFisi(this.eski, { tur: 'EMD-A', ad: `${no.replace('EMD-A ', '#')} ${alt.split(',')[0]}`, ikonAd: ikonAd(alt), bag: '↳ e-bilet kupon 1', yeni: eskiDokunan.includes(no) });
    }
    for (const e of this.emdS) {
      const [no, alt] = e.split('|');
      emdFisi(this.eski, { tur: 'EMD-S', ad: `${no.replace('EMD-S ', '#')} ${alt.split(',')[0]}`, ikonAd: 'fincan', bag: 'uçuşa bağlı değil', yeni: eskiDokunan.includes(no) });
    }
    orderFisi(this.yeni, 'OR-58K2', this.kalemler.map(k => ({ ad: k, ikonAd: ikonAd(k), yeni: !ilk && yeniDokunan.includes(k) && !this.oncekiKalemler.includes(k), dokundu: !ilk && yeniDokunan.includes(k) })));
    this.oncekiKalemler = [...this.kalemler];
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
