/**
 * F33 ödemeler. Varyantlar:
 * - akis (varsayılan): kart ve hesaptan hesaba (A2A) ödeme; yetkilendirme,
 *   tahsil ve takas günleri, kesinti oranı.
 * - token: kart numarası yerine token; sızan token başka satıcıda işe yaramıyor.
 * - sanal: tek kullanımlık sanal kart; limit ve süre dışı çekim reddediliyor.
 * - pazar: tek ödeme üç tedarikçiye farklı para birimlerinde bölünüyor.
 */
import { Sahne, el, para } from './ortak';

class Odeme extends Sahne {
  private metin!: HTMLParagraphElement;
  protected kur() {
    const v = this.getAttribute('varyant') ?? 'akis';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const alan = el('div', { class: 'ks-belge-alan' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    if (v === 'token') return this.token(k, alan);
    if (v === 'sanal') return this.sanal(k, alan);
    if (v === 'pazar') return this.pazar(k, alan);
    this.akis(k, alan);
  }

  private akis(k: HTMLElement, alan: HTMLElement) {
    const Y = { kart: { adim: [['Yetkilendirme', 0], ['Tahsil (capture)', 1], ['Takas', 3], ['Havayolu hesabında', 5]], kes: 0.022 }, a2a: { adim: [['Banka onayı', 0], ['Havayolu hesabında', 0.01]], kes: 0.004 } } as const;
    const ciz = (m: 'kart' | 'a2a') => {
      alan.replaceChildren();
      const yol = el('div', { class: 'ks-duraklar' }, '', alan);
      Y[m].adim.forEach(([ad, g], i) => { const d = el('div', { class: 'ks-durak' }, `${ad} · ${g < 1 ? 'anında' : `${g}. gün`}`, yol); d.style.animationDelay = `${i * 140}ms`; });
      this.metin.textContent = `500 $'lık bilette kesinti ${para(500 * Y[m].kes)}. ${m === 'kart' ? 'Kartta para birkaç gün sonra geliyor; arada ters ibraz (chargeback) riski.' : 'Hesaptan hesaba ödemede kart ağı yok: para aynı gün havayolunda, kesinti düşük.'}`;
    };
    this.secim('Yöntem', [['kart', 'Kart'], ['a2a', 'Hesaptan hesaba (IATA Pay)']], 'kart', v => ciz(v as 'kart'), k);
    ciz('kart');
  }

  private token(k: HTMLElement, alan: HTMLElement) {
    let tokenli = true;
    const ciz = () => {
      alan.replaceChildren();
      const c = el('div', { class: 'ks-kart-gorsel' }, '', alan);
      el('span', {}, tokenli ? 'tok_9f3K…XX-yalnızca XX' : '4111 1111 1111 1111', c);
      el('small', {}, tokenli ? 'satıcıya bağlı token' : 'gerçek kart numarası', c);
      this.metin.textContent = tokenli ? 'Veri sızsa bile çalınan şey yalnızca XX\'te geçerli bir token; başka sitede kullanılamaz, banka da token\'ı tek tuşla iptal eder.' : 'Kart numarası saklanıyorsa sızıntı her yerde kullanılabilir bir kart demek; bütün PCI yükü havayolunda.';
    };
    this.secim('Saklanan', [['1', 'Token'], ['0', 'Kart numarası']], '1', v => { tokenli = v === '1'; ciz(); }, k);
    this.dugme('Veri sızdı: başka sitede dene', () => { this.metin.textContent = tokenli ? 'Reddedildi: token bu satıcıya ait değil.' : 'Onaylandı: kart numarası her yerde geçiyor.'; }, k);
    ciz();
  }

  private sanal(k: HTMLElement, alan: HTMLElement) {
    let tutar = 480, gun = 2;
    const ciz = () => {
      alan.replaceChildren();
      const c = el('div', { class: 'ks-kart-gorsel' }, '', alan);
      el('span', {}, '5500 00•• •••• 0420', c); el('small', {}, 'sanal kart · limit 500 $ · 5 gün', c);
      const ok = tutar <= 500 && gun <= 5;
      this.metin.textContent = ok ? `Çekim onaylandı: ${tutar} $, ${gun}. gün.` : `Reddedildi: ${tutar > 500 ? 'limit 500 $' : ''}${tutar > 500 && gun > 5 ? ' ve ' : ''}${gun > 5 ? 'kart 5 günlük' : ''}. Acente her rezervasyon için ayrı kart üretiyor; fazla çekim kendiliğinden duruyor.`;
    };
    this.kaydirici('Çekilen tutar', 100, 800, 10, tutar, v => `${v} $`, v => { tutar = v; ciz(); }, k);
    this.kaydirici('Kaçıncı gün', 0, 10, 1, gun, v => `${v}. gün`, v => { gun = v; ciz(); }, k);
    ciz();
  }

  private pazar(k: HTMLElement, alan: HTMLElement) {
    let tl = 30000;
    const ciz = () => {
      alan.replaceChildren();
      const yig = el('div', { class: 'ks-yigin' }, '', alan);
      const P: [string, number, string, number][] = [['Uçuş · XX', 0.55, 'EUR', 35], ['Otel · Lizbon', 0.3, 'EUR', 35], ['Transfer · yerel', 0.1, 'USD', 32], ['Platform payı', 0.05, 'TRY', 1]];
      P.forEach(([ad, p, pb, kur], i) => { const s = el('i', { 'data-i': String(i) }, `${ad}: ${Math.round(tl * p / kur).toLocaleString('tr-TR')} ${pb}`, yig); s.style.flexGrow = String(p); });
      this.metin.textContent = `Yolcu ${tl.toLocaleString('tr-TR')} TL tek ödeme yapıyor; pazar yeri parayı tedarikçilere kendi para birimlerinde bölüyor, kur ve takas farkı onun üstünde.`;
    };
    this.kaydirici('Sepet tutarı', 5000, 80000, 1000, tl, v => `${v.toLocaleString('tr-TR')} TL`, v => { tl = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-odeme', Odeme);
