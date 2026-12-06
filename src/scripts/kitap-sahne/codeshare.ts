/**
 * F15 codeshare ve interline. Varyantlar:
 * - avs (varsayılan): işleten taşıyıcı sınıfı kapatıyor, AVS mesajı
 *   pazarlayana gecikmeyle varıyor; arada satış "sızıyor".
 * - blok: hard block, soft block ve free sale; satılmayan koltuğun riski kimde.
 * - roller: codeshare, interline ve sanal interline'da bilet sayısı ve
 *   bağlantı kaçarsa sorumluluk.
 */
import { Sahne, el, svg } from './ortak';
import { biletKocani } from './belgeler';

class Codeshare extends Sahne {
  private gecikme = 30;
  private t = 0;
  private s?: SVGSVGElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;

  protected kur() {
    const v = this.getAttribute('varyant');
    if (v === 'blok') return this.blok();
    if (v === 'roller') return this.roller();
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.kaydirici('AVS mesajının gecikmesi', 0, 120, 5, this.gecikme, v2 => `${v2} sn`, v2 => { this.gecikme = v2; this.t = 0; this.girdi(); }, k);
    this.dugme('Tekrar', () => { this.t = 0; this.girdi(); }, k);
    this.s = svg('svg', { viewBox: '0 0 620 170', role: 'img', 'aria-label': 'İşleten ve pazarlayan taşıyıcının ekranı' }, this.kok);
    this.oku = this.okumalar(['İşletende Y', 'Pazarlayanda Y', 'Sızan satış']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz(1e6);
  }

  protected girdi() { if (this.s) this.dongu(dt => { this.t += dt * 20; this.ciz(this.t); return this.t < this.gecikme + 40; }); }

  private ciz(t: number) {
    const s = this.s!; s.replaceChildren();
    const kapanis = 20, varis = kapanis + this.gecikme;
    const hizi = 0.12; // pazarlayanın saniyede sattığı
    const sizan = Math.round(Math.max(0, Math.min(t, varis) - kapanis) * hizi);
    const panel = (x: number, baslik: string, alt: string, acik: boolean) => {
      svg('rect', { x, y: 20, width: 190, height: 110, rx: 10, class: 'k-zemin' }, s);
      svg('text', { x: x + 14, y: 44 }, s).textContent = baslik;
      svg('text', { x: x + 14, y: 62, class: 'k-kucuk' }, s).textContent = alt;
      const r = svg('rect', { x: x + 14, y: 78, width: 162, height: 36, rx: 6, class: acik ? 'k-dolu-isaret' : 'k-dolu-vurgu' }, s);
      r.classList.add('k-gecis');
      svg('text', { x: x + 95, y: 101, 'text-anchor': 'middle', class: 'k-dolu-zemin' }, s).textContent = acik ? 'Y açık' : 'Y kapalı';
    };
    panel(10, 'İşleten: XX 100', 'koltuklar bu sistemde', t < kapanis);
    panel(420, 'Pazarlayan: YY 5100', 'son bildiği durum', t < varis);
    svg('line', { x1: 200, x2: 420, y1: 75, y2: 75, class: 'k-soluk' }, s);
    if (t >= kapanis && t < varis) {
      const u = (t - kapanis) / Math.max(1, this.gecikme);
      const z = svg('g', { transform: `translate(${210 + u * 200} 75)` }, s);
      svg('rect', { x: -12, y: -9, width: 24, height: 18, rx: 2, class: 'k-dolu-vurgu' }, z);
      svg('text', { x: 0, y: -14, 'text-anchor': 'middle', class: 'k-kucuk' }, z).textContent = 'AVS: Y kapandı';
    }
    for (let i = 0; i < sizan; i++) svg('rect', { x: 434 + (i % 12) * 13, y: 140 + Math.floor(i / 12) * 14, width: 10, height: 10, rx: 2, class: 'k-dolu-vurgu' }, s);
    this.oku([t < kapanis ? 'açık' : 'kapalı (0)', t < varis ? 'açık' : 'kapalı', `${sizan}`]);
    this.metin.textContent = `İşleten taşıyıcıda son Y koltuğu satıldı ve sınıf kapandı. Kapanış mesajı ${this.gecikme} saniyede ulaşıyor; o süre boyunca pazarlayan taşıyıcı satmaya devam ediyor. Kırmızı kareler, artık var olmayan koltuğa kesilen biletler.`;
  }

  private blok() {
    let tur: 'hard' | 'soft' | 'free' = 'hard';
    let satis = 12;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const alan = el('div', { class: 'ks-koltuk-izgara' }, '', this.kok);
    this.oku = this.okumalar(['Pazarlayanın sattığı', 'Satılmayan', 'Riski taşıyan']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      alan.replaceChildren();
      for (let i = 0; i < 20; i++) {
        const d = el('span', { class: 'ks-koltuk' }, '', alan);
        if (i < satis) d.dataset.d = 'satildi';
        else d.dataset.d = tur === 'hard' ? 'pazarlayan' : 'isleten';
        d.style.transitionDelay = `${i * 20}ms`;
      }
      const risk = tur === 'hard' ? 'Pazarlayan' : 'İşleten';
      this.oku([`${satis} / 20`, `${20 - satis}`, risk]);
      this.metin.textContent = tur === 'hard'
        ? `Hard block: 20 koltuk pazarlayana satın alındı; satamadığı ${20 - satis} koltuğun parasını yine de ödüyor.`
        : tur === 'soft' ? `Soft block: koltuklar pazarlayana ayrıldı ama bırakma tarihinde satılmayan ${20 - satis} koltuk işletene geri dönüyor; risk işletende.`
        : 'Free sale: ayrılmış koltuk yok, pazarlayan işletenin envanterinden anlık satıyor. Envanter senkronu bozulursa sızıntı burada başlar.';
    };
    this.secim('Anlaşma', [['hard', 'Hard block'], ['soft', 'Soft block'], ['free', 'Free sale']], 'hard', v => { tur = v as typeof tur; ciz(); }, k);
    this.kaydirici('Pazarlayanın satışı', 0, 20, 1, satis, v => `${v}`, v => { satis = v; ciz(); }, k);
    ciz();
  }

  private roller() {
    let mod: 'cs' | 'il' | 'vi' = 'cs';
    let kacti = false;
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const alan = el('div', { class: 'ks-belge-alan' }, '', this.kok);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ciz = () => {
      alan.replaceChildren();
      if (mod === 'cs') biletKocani(alan, { no: '235-2470008254', rota: 'IST → LHR', kuponlar: ['YY 5100', 'işleten XX 100'] });
      if (mod === 'il') biletKocani(alan, { no: '235-2470008254', rota: 'IST → LHR → JFK', kuponlar: ['XX 100', 'YY 200'] });
      if (mod === 'vi') { biletKocani(alan, { no: '235-2470008254', rota: 'IST → LHR', kuponlar: ['XX 100'] }); biletKocani(alan, { no: '125-8820001934', rota: 'LHR → JFK', kuponlar: ['ZZ 300'], baslik: 'İkinci e-bilet' }); }
      const sor = mod === 'vi' ? 'Yolcu: iki ayrı bilet, aktarma onun riski. Bagajı alıp yeniden vermesi gerekiyor.' : mod === 'il' ? 'Tek bilet: bileti kesen taşıyıcı yolcuyu bir sonraki uçuşa almak zorunda, bagaj sona kadar gider.' : 'Tek uçak, iki numara: satan YY, uçuran XX. Operasyonu işleten yürütür.';
      this.metin.textContent = kacti ? `Bağlantı kaçtı. ${sor}` : (mod === 'cs' ? 'Codeshare: bir uçuşa iki uçuş numarası. Bilette pazarlayanın kodu, kuponda işletenin uçuşu.' : mod === 'il' ? 'Interline: iki havayolunun uçuşu tek bilette; aralarında anlaşma var.' : 'Sanal interline: iki ayrı bilet bir aracı tarafından birleştirilmiş; havayolları arasında anlaşma yok.');
    };
    this.secim('Model', [['cs', 'Codeshare'], ['il', 'Interline'], ['vi', 'Sanal interline']], 'cs', v => { mod = v as typeof mod; ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement;
    a.append('İlk uçuş 2 saat rötar yapsın');
    c.addEventListener('change', () => { kacti = c.checked; ciz(); });
    ciz();
  }
}

customElements.define('c-codeshare', Codeshare);
