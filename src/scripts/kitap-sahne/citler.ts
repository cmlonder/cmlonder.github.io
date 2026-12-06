/**
 * F12 kural çitleri ve üst sınıftan alta kayma (buy-down). 8 iş, 16 tatil
 * yolcusu. Ucuz ücret üç çitle korunuyor: 21 gün önceden alım, Cumartesi
 * gecesi konaklama, iade yok. Çit kaldırıldıkça iş yolcusu ucuz bilete kayıyor.
 */
import { Sahne, el, sayiNit, tohumlu, para } from './ortak';
import { ikon } from './belgeler';

type Yolcu = { is: boolean; wtp: number; gun: number; cmt: boolean; iade: boolean };
const CIT = [
  { k: 'erken', ad: '21 gün önceden alım' },
  { k: 'cmt', ad: 'Cumartesi gecesi konaklama' },
  { k: 'iade', ad: 'İade yok' },
] as const;

class Citler extends Sahne {
  private yolcular: Yolcu[] = [];
  private acik = { erken: true, cmt: true, iade: true };
  private Y = 600; private Q = 220;
  private kolon!: HTMLDivElement;
  private oku!: (v: string[]) => void;
  private metin!: HTMLParagraphElement;

  protected kur() {
    const r = tohumlu(sayiNit(this, 'tohum', 5));
    for (let i = 0; i < 24; i++) {
      const is = i < 8;
      this.yolcular.push(is
        ? { is, wtp: 650 + r() * 300, gun: Math.floor(r() * 10), cmt: r() < 0.15, iade: r() < 0.6 }
        : { is, wtp: 150 + r() * 280, gun: 10 + Math.floor(r() * 50), cmt: r() < 0.7, iade: r() < 0.1 });
    }
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    for (const c of CIT) {
      const a = el('label', { class: 'ks-anahtar' }, '', k);
      const g = el('input', { type: 'checkbox', checked: '' }, '', a) as HTMLInputElement;
      a.append(c.ad);
      g.addEventListener('change', () => { this.acik[c.k] = g.checked; this.ciz(); });
    }
    this.kolon = el('div', { class: 'ks-kolonlar' }, '', this.kok);
    this.oku = this.okumalar(['Y satışı', 'Q satışı', 'Q\'ya kayan iş yolcusu', 'Gelir']);
    this.metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    this.ciz();
  }

  private ciz() {
    const qUyar = (y: Yolcu) => (!this.acik.erken || y.gun >= 21) && (!this.acik.cmt || y.cmt) && (!this.acik.iade || !y.iade);
    const kutu: Record<string, Yolcu[]> = { Y: [], Q: [], yok: [] };
    for (const y of this.yolcular) {
      if (qUyar(y) && y.wtp >= this.Q) kutu.Q.push(y);
      else if (y.wtp >= this.Y) kutu.Y.push(y);
      else kutu.yok.push(y);
    }
    const eski = new Map([...this.kolon.querySelectorAll<HTMLElement>('[data-y]')].map(e => [e.dataset.y!, e.getBoundingClientRect()]));
    this.kolon.replaceChildren();
    const baslik = { Y: `Y · ${this.Y} $ · kuralsız`, Q: `Q · ${this.Q} $ · çitli`, yok: 'Uçmadı' };
    for (const [ad, list] of Object.entries(kutu)) {
      const k = el('div', { class: 'ks-kolon' }, '', this.kolon);
      el('h4', {}, baslik[ad as keyof typeof baslik], k);
      const ic = el('div', {}, '', k);
      list.forEach(y => {
        const i = this.yolcular.indexOf(y);
        const s = ikon(y.is ? 'bavul' : 'kisi', `b-ikon ks-yolcu${y.is ? ' ks-is' : ''}`);
        s.dataset.y = String(i);
        s.title = y.is ? 'İş yolcusu' : 'Tatil yolcusu';
        ic.append(s);
      });
    }
    // FLIP: yolcu ikonları eski yerinden yenisine kayar (yalnızca transform).
    this.kolon.querySelectorAll<HTMLElement>('[data-y]').forEach(e => {
      const a = eski.get(e.dataset.y!); if (!a) return;
      const b = e.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      e.style.transform = `translate(${dx}px, ${dy}px)`;
      e.style.transition = 'none';
      requestAnimationFrame(() => { e.style.transition = ''; e.style.transform = ''; });
    });
    const kayan = kutu.Q.filter(y => y.is).length;
    this.oku([`${kutu.Y.length}`, `${kutu.Q.length}`, `${kayan}`, para(kutu.Y.length * this.Y + kutu.Q.length * this.Q)]);
    this.metin.textContent = kayan
      ? `${kayan} iş yolcusu artık ucuz bilete uyuyor ve ${this.Y} $ ödemeye razıyken ${this.Q} $ ödüyor. Çit, aynı koltuğu iki fiyata satabilmenin tek yolu.`
      : 'Çitler yerinde: iş yolcusu ya geç alıyor, ya Cumartesi kalmıyor, ya da iade istiyor. Ucuz bilete uymuyor ve pahalıyı alıyor. Bir çiti kaldır.';
  }
}

customElements.define('c-citler', Citler);
