/**
 * F24 GDS ek ücretleri ve segment ücreti. Varyantlar:
 * - sira (varsayılan): EDIFACT kanalına eklenen ek ücret arttıkça acentenin
 *   fiyata göre sıralı listesinde havayolu aşağı kayıyor.
 * - pay: segment ücretinin bilet içindeki payı; ucuz bilette yükseliyor.
 * - tesvik: GDS'in acenteye verdiği teşvik havuzu NDC payı arttıkça küçülüyor.
 */
import { Sahne, el, para } from './ortak';

class KanalMaliyeti extends Sahne {
  private metin!: HTMLParagraphElement;

  protected kur() {
    const v = this.getAttribute('varyant') ?? 'sira';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    if (v === 'pay') return this.pay(k);
    if (v === 'tesvik') return this.tesvik(k);
    this.sira(k);
  }

  private sira(k: HTMLElement) {
    let ek = 0;
    const liste = el('ol', { class: 'ks-sirali' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const T = [{ ad: 'XX (EDIFACT)', f: 214, ek: true }, { ad: 'YY', f: 222, ek: false }, { ad: 'ZZ', f: 231, ek: false }, { ad: 'WW', f: 246, ek: false }];
    const ciz = () => {
      const eski = new Map([...liste.children].map(c => [(c as HTMLElement).dataset.ad!, c.getBoundingClientRect().top]));
      const s = T.map(t => ({ ...t, top: t.f + (t.ek ? ek : 0) })).sort((a, b) => a.top - b.top);
      liste.replaceChildren();
      s.forEach(t => {
        const li = el('li', { 'data-ad': t.ad }, '', liste);
        el('b', {}, t.ad, li); el('span', {}, para(t.top), li);
        if (t.ek && ek) el('small', {}, `+${ek} $ ek ücret`, li);
        const once = eski.get(t.ad);
        if (once !== undefined) { const fark = once - li.getBoundingClientRect().top; if (fark) { li.style.transform = `translateY(${fark}px)`; li.style.transition = 'none'; requestAnimationFrame(() => { li.style.transition = ''; li.style.transform = ''; }); } }
      });
      const sira = s.findIndex(t => t.ek) + 1;
      this.metin.textContent = sira === 1 ? 'XX en ucuz ve listenin başında.' : `${ek} $'lık kanal ek ücreti XX'i ${sira}. sıraya itti. Acente ekranı fiyata göre sıralıyor; aynı uçuş NDC'den alınsa ek ücret yok ve yine ilk sırada.`;
    };
    this.kaydirici('EDIFACT kanal ek ücreti', 0, 40, 1, ek, v => `${v} $`, v => { ek = v; ciz(); }, k);
    ciz();
  }

  private pay(k: HTMLElement) {
    let fiyat = 120;
    const alan = el('div', { class: 'ks-yigin' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const seg = 2 * 6.5;
      alan.replaceChildren();
      const a = el('i', { 'data-i': '0' }, `bilet ${fiyat - seg} $`, alan); a.style.flexGrow = String(fiyat - seg);
      const b = el('i', { 'data-i': '1' }, `${seg} $`, alan); b.style.flexGrow = String(seg);
      this.metin.textContent = `Gidiş-dönüş iki segment, segment başı ~6,5 $ GDS ücreti. ${fiyat} $'lık bilette bu %${(seg / fiyat * 100).toFixed(1)}; ucuz biletlerde neredeyse kârın tamamı. LCC'lerin GDS'ten uzak durmasının sebebi.`;
    };
    this.kaydirici('Bilet fiyatı', 40, 1200, 10, fiyat, v => `${v} $`, v => { fiyat = v; ciz(); }, k);
    ciz();
  }

  private tesvik(k: HTMLElement) {
    let ndc = 0.1;
    const oku = this.okumalar(['GDS segment geliri', 'Acenteye teşvik', 'Acente geliri NDC\'den']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const seg = 1_000_000 * (1 - ndc), gelir = seg * 6.5, tesvik = gelir * 0.4, ndcGelir = 1_000_000 * ndc * 1.5;
      oku([`${(gelir / 1e6).toFixed(1)} M$`, `${(tesvik / 1e6).toFixed(1)} M$`, `${(ndcGelir / 1e6).toFixed(1)} M$`]);
      this.metin.textContent = `Bir milyon segmentin %${Math.round(ndc * 100)}'i NDC'ye kayınca GDS'in segment geliri ve acenteye dağıttığı teşvik havuzu aynı oranda küçülüyor. Acente kaybı NDC'de servis ücretiyle kapatmak zorunda.`;
    };
    this.kaydirici('NDC payı', 0, 0.8, 0.01, ndc, v => `%${Math.round(v * 100)}`, v => { ndc = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-kanal-maliyeti', KanalMaliyeti);
