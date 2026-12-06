/**
 * F23 arama yükü ve önbellek. Varyantlar:
 * - ttl (varsayılan): önbellek ömrü uzadıkça isabet artıyor ama bayat fiyat da
 *   artıyor; kişiye özel teklif payı önbelleği işe yaramaz hale getiriyor.
 * - l2b: look-to-book; yapay zekâ ajanlarının payı arttıkça satış başına arama.
 * - takvim: altı aylık en düşük fiyat takvimi, bütçe kutusu.
 * - huni: 1000 × 1000 rotasyondan ekrana sığan 50 sonuca.
 */
import { Sahne, el, svg, grafik, sayiNit, tohumlu } from './ortak';

class Onbellek extends Sahne {
  private metin!: HTMLParagraphElement;

  protected kur() {
    const v = this.getAttribute('varyant') ?? 'ttl';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    if (v === 'l2b') return this.l2b(k);
    if (v === 'takvim') return this.takvim(k);
    if (v === 'huni') return this.huni(k);
    this.ttl(k);
  }

  private ttl(k: HTMLElement) {
    let ttl = 600, kisisel = 0.2;
    const g = grafik(this.kok, { h: 220, etiket: 'Önbellek ömrüne göre isabet ve bayat fiyat' });
    const oku = this.okumalar(['İsabet', 'Bayat cevap', 'Havayoluna giden sorgu']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const tH = 90, tP = 1800;
    const isabet = (t: number) => (1 - Math.exp(-t / tH)) * (1 - kisisel);
    const bayat = (t: number) => 1 - (tP / t) * (1 - Math.exp(-t / tP));
    const ciz = () => {
      g.olcek(0, 3600, 0, 1, 'TTL (saniye)', '', n => `${Math.round(n / 60)} dk`, n => `%${Math.round(n * 100)}`);
      g.katman.replaceChildren();
      const xs = Array.from({ length: 61 }, (_, i) => 1 + i * 60);
      g.yol(xs.map(t => [t, isabet(t)]), 'k-isaret');
      g.yol(xs.map(t => [t, bayat(t)]), 'k-vurgu');
      svg('text', { x: g.x(3400), y: g.y(isabet(3400)) - 8, 'text-anchor': 'end' }, g.katman).textContent = 'isabet';
      svg('text', { x: g.x(3400), y: g.y(bayat(3400)) - 8, 'text-anchor': 'end', class: 'k-vurgu-yazi' }, g.katman).textContent = 'bayat fiyat';
      g.dikey(ttl, 'k-soluk');
      oku([`%${Math.round(isabet(ttl) * 100)}`, `%${Math.round(bayat(ttl) * 100)}`, `%${Math.round((1 - isabet(ttl)) * 100)}`]);
      this.metin.textContent = kisisel > 0.5 ? 'Tekliflerin çoğu yolcuya özel: aynı aramanın cevabı başka yolcuya verilemez, önbellek ne kadar uzun tutulursa tutulsun isabet düşük.' : `TTL ${Math.round(ttl / 60)} dakika: sorguların %${Math.round(isabet(ttl) * 100)}'i önbellekten dönüyor, ama bunların %${Math.round(bayat(ttl) * 100)}'inde fiyat çoktan değişmiş. Rezervasyon anında "fiyat değişti" hatası buradan.`;
    };
    this.kaydirici('Önbellek ömrü (TTL)', 10, 3600, 10, ttl, v => `${Math.round(v / 60)} dk`, v => { ttl = v; ciz(); }, k);
    this.kaydirici('Kişiye özel teklif payı', 0, 0.9, 0.05, kisisel, v => `%${Math.round(v * 100)}`, v => { kisisel = v; ciz(); }, k);
    ciz();
  }

  private l2b(k: HTMLElement) {
    let ajan = 0.1;
    const alan = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    const oku = this.okumalar(['Satış başına arama', 'Günlük arama (10.000 satış)', 'Maliyet (0,1 ¢/arama)']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const kanal: [string, number][] = [['TMC', 15], ['OTA', 800], ['Yapay zekâ ajanı', 20000]];
      const oran = (1 - ajan) * 0.5 * 15 + (1 - ajan) * 0.5 * 800 + ajan * 20000;
      alan.replaceChildren();
      for (const [ad, n] of kanal) { const r = el('div', { class: 'ks-cubuk' }, '', alan); el('span', {}, ad, r); const b = el('i', {}, '', r); b.style.transform = `scaleX(${Math.log10(n) / Math.log10(20000)})`; el('b', {}, `${n.toLocaleString('tr-TR')} : 1`, r); }
      oku([`${Math.round(oran).toLocaleString('tr-TR')}`, `${Math.round(oran * 10000).toLocaleString('tr-TR')}`, `${Math.round(oran * 10000 * 0.001).toLocaleString('tr-TR')} $`]);
      this.metin.textContent = `Ajanlar satın almadan önce yüzlerce kez arıyor. Trafiğin %${Math.round(ajan * 100)}'i ajanlardan gelince satış başına arama ${Math.round(oran).toLocaleString('tr-TR')}'e çıkıyor; bu yükü emen bir önbellek katmanı olmadan havayolunun sistemi dayanmaz.`;
    };
    this.kaydirici('Ajanların trafik payı', 0, 0.5, 0.01, ajan, v => `%${Math.round(v * 100)}`, v => { ajan = v; ciz(); }, k);
    ciz();
  }

  private takvim(k: HTMLElement) {
    let butce = 140;
    const r = tohumlu(sayiNit(this, 'tohum', 4));
    const AY = ['Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu'];
    const fiyat = AY.map((_, a) => Array.from({ length: 30 }, (_, g) => Math.round(70 + a * 18 + ((g % 7 === 4 || g % 7 === 6) ? 45 : 0) + r() * 60)));
    const iz = el('div', { class: 'ks-takvim', role: 'img', 'aria-label': 'Altı aylık en düşük fiyat takvimi' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      iz.replaceChildren();
      let uyan = 0;
      fiyat.forEach((ay, a) => {
        el('span', { class: 'ks-takvim-ay' }, AY[a], iz);
        ay.forEach(p => { const c = el('i', { title: `${p} €` }, '', iz); c.style.opacity = String(0.15 + 0.85 * (1 - (p - 70) / 220)); if (p <= butce) { c.toggleAttribute('data-on', true); uyan++; } });
      });
      this.metin.textContent = `Her kare bir günün en düşük fiyatı; koyu kareler ucuz. Bütçeye uyan ${uyan} gün işaretli. Bu takvimi her açılışta canlı hesaplamak 180 arama demek; o yüzden önbellekten geliyor ve "yaklaşık" yazıyor.`;
    };
    this.kaydirici('Bütçe', 80, 300, 5, butce, v => `${v} €`, v => { butce = v; ciz(); }, k);
    ciz();
  }

  private huni(k: HTMLElement) {
    let aktarma = 45;
    const alan = el('div', { class: 'ks-cubuklar' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      const adim: [string, number][] = [['Gidiş × dönüş rotasyonu', 1_000_000], ['Bağlantı süresine uyan', Math.round(1_000_000 * Math.max(0.02, 1 - aktarma / 200))], ['Kurallardan geçen', Math.round(1_000_000 * Math.max(0.02, 1 - aktarma / 200) * 0.08)], ['Ekrana sığan', 50]];
      alan.replaceChildren();
      for (const [ad, n] of adim) { const r = el('div', { class: 'ks-cubuk' }, '', alan); el('span', {}, ad, r); const b = el('i', {}, '', r); b.style.transform = `scaleX(${Math.log10(n) / 6})`; el('b', {}, n.toLocaleString('tr-TR'), r); }
      this.metin.textContent = `Minimum aktarma süresi ${aktarma} dakikaya ayarlıyken aday sayısı ${adim[1][1].toLocaleString('tr-TR')}. Bu parametre kısa bağlantıları sunan bir havayolunu sonuçlardan tamamen silebilir (çubuklar logaritmik).`;
    };
    this.kaydirici('Aranan en kısa aktarma', 30, 180, 5, aktarma, v => `${v} dk`, v => { aktarma = v; ciz(); }, k);
    ciz();
  }
}

customElements.define('c-onbellek', Onbellek);
