/**
 * c043: son koltuk kime? Bacak bazlı kontrol aktarmalı bileti mesafeye göre
 * bölüp yalnızca LAX-DFW payına bakar; O&D bazlı kontrol aktarmalı yolcunun
 * DFW-BOS'ta yerinden ettiği satışı (bid price) düşer.
 * Sayılar örnek: mesafeler gerçek (1235 ve 1562 mil), fiyatlar kitabın
 * anlatımına uygun yuvarlak değerler.
 */
import { Sahne, svg, el, para } from './ortak';

const YEREL = 250, AKTARMALI = 400, MIL1 = 1235, MIL2 = 1562;
const PAY = AKTARMALI * MIL1 / (MIL1 + MIL2);
const KOLTUK = 12;
/** DFW-BOS dolulukla artan koltuk değeri; %83 civarında 150 $'ı geçer. */
const bidPrice = (doluluk: number) => 260 * (doluluk / 100) ** 3;
type Mod = 'bacak' | 'od';

class BacakOd extends Sahne {
  private mod: Mod = 'bacak';
  private doluluk = 70;
  private hucre2: SVGRectElement[] = [];
  private kart: SVGGElement[] = [];
  private kisi: SVGGElement[] = [];
  private kartNot: SVGTextElement[] = [];
  private bpYazi!: SVGTextElement;
  private bos!: SVGRectElement;
  private metin!: HTMLParagraphElement;
  private oku!: (v: string[]) => void;

  protected kur() {
    const kontrol = el('div', { class: 'ks-kontrol' }, '', this.kok);
    this.secim<Mod>('Envanter kontrolü', [['bacak', 'Bacak bazlı'], ['od', 'O&D bazlı']], 'bacak', v => { this.mod = v; this.ciz(); }, kontrol);
    this.kaydirici('DFW-BOS doluluğu', 40, 100, 1, this.doluluk, v => `%${v}`, v => { this.doluluk = v; this.ciz(); }, kontrol);

    const s = svg('svg', { viewBox: '0 56 620 264', role: 'img', 'aria-label': 'LAX, DFW ve BOS arasında iki bacak; LAX-DFW uçağında tek boş koltuk' }, this.kok);
    const S = { LAX: [50, 200], DFW: [310, 215], BOS: [570, 160] } as const;
    svg('path', { d: `M${S.LAX} Q180 170 ${S.DFW}`, class: 'k-hat' }, s);
    svg('path', { d: `M${S.DFW} Q450 160 ${S.BOS}`, class: 'k-hat' }, s);
    for (const [ad, [x, y]] of Object.entries(S)) {
      svg('circle', { cx: x, cy: y, r: 7, class: 'k-dolu-metin' }, s);
      svg('text', { x, y: y + 26, 'text-anchor': 'middle' }, s).textContent = ad;
    }

    const serit = (x0: number, baslik: string) => {
      svg('text', { x: x0, y: 72, class: 'k-kucuk' }, s).textContent = baslik;
      return Array.from({ length: KOLTUK }, (_, i) => svg('rect', { x: x0 + i * 12, y: 84, width: 10, height: 22, rx: 3, class: 'k-gecis k-dolu-isaret' }, s));
    };
    const h1 = serit(110, 'LAX-DFW · 1 boş koltuk');
    this.bos = h1[KOLTUK - 1];
    this.bos.setAttribute('class', 'k-cizgi');
    this.bos.style.stroke = 'var(--c-accent)';
    this.bos.style.strokeDasharray = '3 3';
    this.hucre2 = serit(380, 'DFW-BOS');
    this.bpYazi = svg('text', { x: 380, y: 128, class: 'k-kucuk' }, s);

    const kartCiz = (x: number, ad: string, rota: string, fiyat: number) => {
      const g = svg('g', { class: 'k-gecis' }, s);
      svg('rect', { x, y: 250, width: 280, height: 58, rx: 10, class: 'k-yuzey' }, g).style.stroke = 'var(--c-border)';
      svg('text', { x: x + 46, y: 274 }, g).textContent = `${ad} · ${para(fiyat)}`;
      const alt = svg('text', { x: x + 46, y: 294, class: 'k-kucuk' }, g);
      alt.textContent = `${rota} · `;
      this.kartNot.push(svg('tspan', { class: 'k-vurgu-yazi' }, alt) as unknown as SVGTextElement);
      this.kart.push(g);
      const p = svg('g', { class: 'k-gecis' }, s);
      svg('circle', { cy: -4, r: 5, class: 'k-dolu-vurgu' }, p);
      svg('path', { d: 'M-8 12 Q0 -2 8 12 Z', class: 'k-dolu-vurgu' }, p);
      p.dataset.ev = `translate(${x + 24}px, 280px)`;
      p.style.transform = p.dataset.ev;
      this.kisi.push(p);
    };
    kartCiz(10, 'Yerel', 'LAX-DFW', YEREL);
    kartCiz(330, 'Aktarmalı', 'LAX-DFW-BOS', AKTARMALI);

    this.oku = this.okumalar(['Bacağa düşen pay', 'DFW-BOS koltuk değeri', 'Aktarmalının ağa katkısı', 'Masada kalan']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    el('p', { class: 'ks-not' }, `Aktarmalı biletin LAX-DFW payı mesafeyle bölünüyor: ${MIL1} / ${MIL1 + MIL2} mil.`, this.kok);
    this.ciz();
  }

  private ciz() {
    const bp = bidPrice(this.doluluk), net = AKTARMALI - bp;
    const dolu = Math.round(this.doluluk / 100 * KOLTUK);
    this.hucre2.forEach((h, i) => { h.style.opacity = i < dolu ? '1' : '0.18'; });
    this.bpYazi.textContent = `koltuk değeri ${para(bp)}`;

    const aktarmali = this.mod === 'od' ? net > YEREL : PAY > YEREL;
    const kazanan = aktarmali ? 1 : 0;
    const secilen = aktarmali ? net : YEREL, en = Math.max(YEREL, net);
    const bx = Number(this.bos.getAttribute('x')) + 5;
    this.kisi.forEach((k, i) => {
      k.style.transform = i === kazanan ? `translate(${bx}px, 92px) scale(.7)` : k.dataset.ev!;
    });
    this.kart.forEach((k, i) => { k.style.opacity = i === kazanan ? '1' : '0.5'; });
    this.kartNot[0].textContent = kazanan === 0 ? 'koltuk onun' : 'reddedildi';
    this.kartNot[1].textContent = kazanan === 1 ? 'koltuk onun' : 'reddedildi';

    this.oku([para(PAY), para(bp), para(net), en - secilen > 0.5 ? para(en - secilen) : 'yok']);
    if (this.mod === 'bacak') {
      this.metin.textContent = `Bacak bazlı sistem yalnızca LAX-DFW'ye bakıyor. Aktarmalı biletin bu bacağa düşen payı ${para(PAY)}, yerel yolcu ${para(YEREL)} ödüyor, koltuk yerel yolcuya gidiyor.`
        + (net > YEREL ? ` DFW-BOS'ta yer varken aktarmalı yolcu ağa ${para(net - YEREL)} daha fazla bırakırdı.` : ' DFW-BOS da dolmak üzere olduğu için bu sefer karar doğru çıkıyor.');
    } else {
      this.metin.textContent = net > YEREL
        ? `O&D bazlı sistem aktarmalı yolcunun DFW-BOS'ta yerinden ettiği satışı düşüyor: ${para(AKTARMALI)} − ${para(bp)} = ${para(net)}. Bu da ${para(YEREL)}'dan fazla, koltuk aktarmalıya gidiyor.`
        : `DFW-BOS neredeyse dolu, oradaki koltuğun değeri ${para(bp)}. Aktarmalı yolcu ağa yalnızca ${para(net)} bırakıyor, O&D sistemi de yerel yolcuyu seçiyor.`;
    }
  }
}

customElements.define('c-bacak-od', BacakOd);
