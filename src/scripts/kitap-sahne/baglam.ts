/**
 * F21 seyahat bağlamı. arama: anonim arama formundan bağlam olasılığı ve
 * teklif paketi (güven düşükse genel teklif). yogunluk: gelirin yarısı
 * yılda bir uçanlardan. sirala: aynı 8 uçuş segment seçilince yeniden dizilir.
 */
import { Sahne, el, sayiNit, tohumlu, para } from './ortak';
import { ikon } from './belgeler';

const BAGLAM = [
  { k: 'is', ad: 'İş seyahati', teklif: [['Esnek bilet', 'degis'], ['Lounge', 'fincan'], ['Wi-Fi', 'wifi']] },
  { k: 'tatil', ad: 'Tatil', teklif: [['Bagaj', 'bavul'], ['Yan yana koltuk', 'koltuk'], ['Sigorta', 'kalkan']] },
  { k: 'aile', ad: 'Aile', teklif: [['2 bagaj', 'bavul'], ['Yan yana 4 koltuk', 'koltuk'], ['Çocuk menüsü', 'yemek']] },
  { k: 'kacamak', ad: 'Hafta sonu kaçamağı', teklif: [['Kabin çantası', 'bavul'], ['Öncelikli biniş', 'oncelik'], ['Otel', 'kisi']] },
] as const;
const GENEL = [['Bagaj', 'bavul'], ['Koltuk seçimi', 'koltuk'], ['Esnek bilet', 'degis']] as const;

class Baglam extends Sahne {
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'arama';
    if (v === 'yogunluk') this.yogunluk();
    else if (v === 'sirala') this.sirala();
    else this.arama();
  }

  private arama() {
    const d = { yolcu: '1', kalis: '2', gun: 'pzt', cmt: 'yok', ap: '3' };
    const form = el('div', { class: 'kb-form' }, '', this.kok);
    const alan = (ad: string, anahtar: keyof typeof d, sec: [string, string][]) => {
      const k = el('div', { class: 'kb-alan' }, '', form);
      el('span', { class: 'ks-not' }, ad, k);
      this.secim(ad, sec, d[anahtar], v => { d[anahtar] = v; ciz(); }, k);
    };
    alan('Yolcu', 'yolcu', [['1', '1 kişi'], ['2', '2 kişi'], ['4', '2+2 çocuk']]);
    alan('Kalış', 'kalis', [['2', '1-2 gece'], ['5', '3-6 gece'], ['10', '7+ gece']]);
    alan('Gidiş', 'gun', [['pzt', 'Pzt sabah'], ['cum', 'Cum akşam'], ['crs', 'Çarşamba']]);
    alan('Cumartesi gecesi', 'cmt', [['yok', 'Yok'], ['var', 'Var']]);
    alan('Ne zaman', 'ap', [['3', '3 gün kala'], ['30', '30 gün kala'], ['90', '90 gün kala']]);
    const iki = el('div', { class: 'ko-iki' }, '', this.kok);
    const sol = el('div', { class: 'ko-yan' }, '', iki);
    el('h3', {}, 'Bağlam tahmini', sol);
    const cubuklar = el('div', { class: 'ks-cubuklar' }, '', sol);
    const satirlar = BAGLAM.map(b => {
      const s = el('div', { class: 'ks-cubuk' }, '', cubuklar);
      el('span', {}, b.ad, s); const i = el('i', {}, '', s); const v = el('b', {}, '', s);
      return { s, i, v };
    });
    const sag = el('div', { class: 'ko-yan' }, '', iki);
    const baslik = el('h3', {}, '', sag);
    const teklifler = el('div', { class: 'ks-teklifler' }, '', sag);
    const fiyat = el('p', { class: 'ks-not' }, '', sag);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let oncekiBaglam = '';
    const ciz = () => {
      const y = Number(d.yolcu), kal = Number(d.kalis), ap = Number(d.ap);
      const skor = {
        is: (y === 1 ? 1.6 : -1) + (kal <= 2 ? 1.2 : -0.8) + (d.gun === 'pzt' ? 1 : d.gun === 'crs' ? 0.4 : -0.6) + (d.cmt === 'yok' ? 0.8 : -1) + (ap <= 7 ? 1 : -0.7),
        tatil: (y === 2 ? 1.2 : y === 1 ? 0 : 0.2) + (kal >= 5 ? 1.2 : -0.6) + (d.cmt === 'var' ? 0.6 : 0) + (ap >= 30 ? 0.8 : -0.4),
        aile: (y === 4 ? 2.6 : -1.2) + (kal >= 5 ? 0.6 : 0) + (ap >= 30 ? 0.6 : 0),
        kacamak: (kal <= 2 ? 0.8 : -1) + (d.gun === 'cum' ? 1.6 : -0.4) + (d.cmt === 'var' ? 0.8 : -0.6) + (y === 2 ? 0.6 : 0),
      };
      const ex = BAGLAM.map(b => Math.exp(skor[b.k] * 0.55));
      const top = ex.reduce((a, b) => a + b, 0);
      const p = ex.map(e => e / top);
      const en = p.indexOf(Math.max(...p));
      satirlar.forEach((s, j) => { s.i.style.transform = `scaleX(${p[j]})`; s.v.textContent = `%${Math.round(p[j] * 100)}`; s.s.toggleAttribute('data-on', j === en); });
      const guven = p[en] >= 0.5;
      const b = BAGLAM[en];
      const liste = guven ? b.teklif : GENEL;
      const anahtar = guven ? b.k : 'genel';
      baslik.textContent = guven ? `Teklif: ${b.ad.toLowerCase()} paketi` : 'Teklif: genel popüler paket';
      if (anahtar !== oncekiBaglam) {
        teklifler.replaceChildren();
        liste.forEach(([ad, ik], j) => { const t = el('div', { class: 'ks-teklif' }, '', teklifler); t.style.animationDelay = `${j * 0.08}s`; const s = el('span', { class: 'ks-ozellik' }, '', t); s.append(ikon(ik)); s.append(ad); });
        oncekiBaglam = anahtar;
      }
      const kisiBasi = y === 1 ? 269 : 181;
      fiyat.textContent = `Kişi başı ${para(kisiBasi)}${y > 1 ? ' (tek kişide 269 $; kalabalık arama tatil sinyali, iş ücretleri gizlenir)' : ''}`;
      metin.textContent = guven
        ? `Kimse giriş yapmadı, isim yok, geçmiş yok. Yalnızca arama formu %${Math.round(p[en] * 100)} ihtimalle ${b.ad.toLowerCase()} diyor ve teklif ona göre kuruluyor.`
        : `En yüksek tahmin %${Math.round(p[en] * 100)}: güven düşük. Yanlış kişiye lounge satmaya çalışmak yerine herkese uyan popüler paket gösteriliyor.`;
    };
    ciz();
  }

  private yogunluk() {
    const r = tohumlu(sayiNit(this, 'tohum', 8));
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const izgara = el('div', { class: 'kb-yolcular', role: 'img', 'aria-label': '100 yolcu, sık uçanlar vurgulu' }, '', this.kok);
    const yolcular = Array.from({ length: 100 }, (_, i) => i < 15 ? 4 + Math.floor(r() * 20) : 1);
    yolcular.sort(() => r() - 0.5);
    const ikonlar = yolcular.map(u => { const s = ikon('kisi', `b-ikon kb-yolcu${u > 1 ? ' kb-sik' : ''}`); s.title = u > 1 ? `Yılda ${u} uçuş` : 'Yılda bir uçuş'; izgara.append(s); return s; });
    const pay = el('div', { class: 'ks-pay-bar' }, '', this.kok);
    const pS = el('i', {}, '', pay), pR = el('i', {}, '', pay);
    const oku = this.okumalar(['Seyrek uçan', 'Gelirdeki payı', 'Kişiselleştirmenin kapsadığı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const gelirSik = yolcular.filter(u => u > 1).reduce((a, u) => a + u * 180, 0);
    const gelirSeyrek = yolcular.filter(u => u === 1).length * 180 * 2.6; // seyrek uçan bilete ve eke daha çok ödüyor
    const toplam = gelirSik + gelirSeyrek;
    const ciz = (hedef: string) => {
      ikonlar.forEach((s, i) => s.toggleAttribute('data-kapsam', hedef === 'sik' ? yolcular[i] > 1 : hedef === 'hepsi'));
      const kapsam = hedef === 'sik' ? gelirSik : hedef === 'hepsi' ? toplam : 0;
      pS.style.flexGrow = String(gelirSeyrek); pS.textContent = `Yılda bir uçanlar %${Math.round(gelirSeyrek / toplam * 100)}`;
      pR.style.flexGrow = String(gelirSik); pR.textContent = `Sık uçanlar %${Math.round(gelirSik / toplam * 100)}`;
      oku(['%85', `%${Math.round(gelirSeyrek / toplam * 100)}`, `%${Math.round(kapsam / toplam * 100)}`]);
      metin.textContent = hedef === 'sik'
        ? 'Sadakat programının tanıdığı 15 kişiye bire bir teklif yapmak gelirin yarısına bile dokunmuyor.'
        : 'Bağlamı aramadan çıkarmak, hiç tanımadığın 85 kişiye de uygun teklif yapmak demek. Kapsanan gelir bu yüzden ikiye katlanıyor.';
    };
    this.secim('Kişiselleştirme kime', [['sik', 'Yalnızca tanınan sık uçanlar'], ['hepsi', 'Bağlamla herkes']], 'sik', ciz, k);
    ciz('sik');
  }

  private sirala() {
    const UCUS = [
      { no: 'TK 1981', kalkis: 7, sure: 3.9, akt: 0, f: 289, esnek: 1 },
      { no: 'PC 1167', kalkis: 6, sure: 4.0, akt: 0, f: 119, esnek: 0 },
      { no: 'TK 1985', kalkis: 18, sure: 3.9, akt: 0, f: 245, esnek: 1 },
      { no: 'LH 1305', kalkis: 10, sure: 6.5, akt: 1, f: 175, esnek: 1 },
      { no: 'W6 2412', kalkis: 23, sure: 4.1, akt: 0, f: 89, esnek: 0 },
      { no: 'KL 1612', kalkis: 13, sure: 7.2, akt: 1, f: 158, esnek: 0 },
      { no: 'TK 1983', kalkis: 12, sure: 3.9, akt: 0, f: 210, esnek: 1 },
      { no: 'PC 1169', kalkis: 15, sure: 4.0, akt: 0, f: 139, esnek: 0 },
    ];
    const AG: Record<string, { f: number; sure: number; sabah: number; esnek: number; not: string }> = {
      is: { f: 0.2, sure: 1.2, sabah: 1.4, esnek: 1.2, not: 'sabah erken, aktarmasız, esnek' },
      tatil: { f: 1.6, sure: 0.4, sabah: 0, esnek: 0, not: 'ucuz olsun, saat fark etmez' },
      aile: { f: 1, sure: 0.8, sabah: -0.4, esnek: 0.3, not: 'gece yarısı değil, aktarmasız' },
    };
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const liste = el('ol', { class: 'ks-sirali' }, '', this.kok);
    const ogeler = UCUS.map(u => {
      const li = el('li', {}, '', liste);
      el('b', {}, u.no, li);
      el('small', { class: 'ks-not', style: 'inline-size:auto;color:var(--c-muted)' }, `${String(u.kalkis).padStart(2, '0')}:00 · ${u.sure} sa${u.akt ? ' · 1 aktarma' : ''}${u.esnek ? ' · esnek' : ''}`, li);
      el('span', {}, para(u.f), li);
      return li;
    });
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = (seg: string) => {
      const a = AG[seg];
      const puan = UCUS.map(u => -a.f * u.f / 100 - a.sure * (u.sure + u.akt * 2) / 2 + a.sabah * (u.kalkis <= 9 ? 1 : u.kalkis >= 22 ? -1.5 : 0) + a.esnek * u.esnek - (seg === 'aile' && u.kalkis >= 22 ? 3 : 0));
      const sira = UCUS.map((_, i) => i).sort((x, y) => puan[y] - puan[x]);
      const eski = ogeler.map(o => o.getBoundingClientRect().top);
      sira.forEach(i => liste.append(ogeler[i]));
      ogeler.forEach((o, i) => {
        const dy = eski[i] - o.getBoundingClientRect().top;
        if (!dy) return;
        o.style.transition = 'none'; o.style.transform = `translateY(${dy}px)`;
        requestAnimationFrame(() => { o.style.transition = ''; o.style.transform = ''; });
      });
      metin.textContent = `Liste aynı sekiz uçuş. ${seg === 'is' ? 'İş yolcusu' : seg === 'tatil' ? 'Tatil yolcusu' : 'Aile'} için ağırlıklar: ${a.not}. İlk sıradaki ${UCUS[sira[0]].no}.`;
    };
    this.secim('Segment', [['is', 'İş'], ['tatil', 'Tatil'], ['aile', 'Aile']], 'tatil', ciz, k);
    ciz('tatil');
  }
}

customElements.define('c-baglam', Baglam);
