/**
 * F26 seçim modelleri. logit: üç uçuşun fiyatı ve saati değişince MNL
 * olasılıkları; bir uçuş kapatılınca payı diğerlerine orantılı (IIA) dağılır.
 * kapanis: sınıf kapanınca 100 yolcu upsell, recapture ve spill'e ayrılır;
 * çift sayım düzeltmesi açılıp kapanır.
 */
import { Sahne, el, para } from './ortak';
import { ikon } from './belgeler';

class Secim extends Sahne {
  protected kur() {
    if (this.getAttribute('varyant') === 'kapanis') this.kapanis(); else this.logit();
  }

  private logit() {
    const U = [
      { no: 'TK 1', saat: 8, f: 180, acik: true },
      { no: 'TK 3', saat: 13, f: 150, acik: true },
      { no: 'TK 5', saat: 21, f: 120, acik: true },
    ];
    const bF = 0.025, bS = 0.25;
    const kart = el('div', { class: 'ks-kolonlar' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ogeler = U.map((u, i) => {
      const k = el('div', { class: 'ks-kolon ks-secim-ucus' }, '', kart);
      const h = el('h4', {}, '', k); h.append(ikon('ucak', 'b-ikon b-ikon-ic'), `${u.no}`);
      const pay = el('p', { class: 'ks-toplam', 'aria-live': 'polite' }, '', k);
      const bar = el('div', { class: 'kh-pay' }, '', k); const i_ = el('i', {}, '', bar);
      this.kaydirici('Fiyat', 80, 260, 5, u.f, v => `${v} $`, v => { u.f = v; ciz(); }, k);
      this.kaydirici('Kalkış', 6, 23, 1, u.saat, v => `${String(v).padStart(2, '0')}:00`, v => { u.saat = v; ciz(); }, k);
      const a = el('label', { class: 'ks-anahtar' }, '', k);
      const c = el('input', { type: 'checkbox', checked: '' }, '', a) as HTMLInputElement; a.append('Satışta');
      c.addEventListener('change', () => { u.acik = c.checked; ciz(i); });
      return { k, pay, i: i_ };
    });
    let onceki: number[] = [];
    const ciz = (kapanan?: number) => {
      // Fayda: fiyat ve sabah 9 civarı ile akşam 18 civarı tercih.
      const v = U.map(u => -bF * u.f - bS * Math.min(Math.abs(u.saat - 9), Math.abs(u.saat - 18)));
      const e = U.map((u, j) => u.acik ? Math.exp(v[j]) : 0);
      const t = e.reduce((a, b) => a + b, 0) || 1;
      const p = e.map(x => x / t);
      ogeler.forEach((o, j) => {
        o.pay.textContent = U[j].acik ? `%${Math.round(p[j] * 100)}` : 'kapalı';
        o.i.style.transform = `scaleX(${p[j]})`;
        o.k.style.opacity = U[j].acik ? '1' : '.45';
      });
      if (kapanan !== undefined && !U[kapanan].acik && onceki.length) {
        const kalan = U.map((u, j) => j).filter(j => U[j].acik);
        metin.textContent = kalan.length
          ? `${U[kapanan].no} kapandı ve %${Math.round(onceki[kapanan] * 100)} payı diğerlerine eski paylarıyla orantılı dağıldı: ${kalan.map(j => `${U[j].no} %${Math.round(onceki[j] * 100)} → %${Math.round(p[j] * 100)}`).join(', ')}. Logit bunu varsayıyor (IIA); gerçekte akşam uçuşunu kaybeden yolcu başka akşam uçuşuna daha çok kayar.`
          : 'Hiç uçuş kalmadı: talebin tamamı spill.';
      } else {
        metin.textContent = `Her uçuşun bir faydası var: fiyat düştükçe ve kalkış iş saatine yaklaştıkça artıyor. Pay, faydanın üsteli ile orantılı. Bir uçuşun fiyatını oynat, diğer ikisinin payı birlikte değişsin.`;
      }
      onceki = p;
    };
    ciz();
  }

  private kapanis() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kolon = el('div', { class: 'ks-kolonlar ks-dort' }, '', this.kok);
    const oku = this.okumalar(['Upsell', 'Recapture', 'Spill', 'Beklenen gelir']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let up = 0.25, re = 0.35, cift = false;
    const ciz = () => {
      const n = 40;
      const nu = Math.round(n * up), nr = Math.round(n * re), ns = n - nu - nr;
      const eski = new Map([...kolon.querySelectorAll<HTMLElement>('[data-y]')].map(e => [e.dataset.y!, e.getBoundingClientRect()]));
      kolon.replaceChildren();
      const grup: [string, number, string][] = [['Upsell: Y alır', nu, 'ks-is'], ['Recapture: başka uçuş', nr, ''], ['Spill: rakibe gider', ns, '']];
      let idx = 0;
      for (const [ad, say, sinif] of grup) {
        const kk = el('div', { class: 'ks-kolon' }, '', kolon);
        el('h4', {}, `${ad} · ${say}`, kk);
        const ic = el('div', {}, '', kk);
        for (let i = 0; i < say; i++) { const s = ikon('kisi', `b-ikon ks-yolcu ${sinif}`); s.dataset.y = String(idx++); ic.append(s); }
        if (cift && ad.startsWith('Recapture')) {
          el('small', { class: 'ks-not' }, `Aynı ${nr} yolcu ikinci uçuşun talebinde de sayılıyordu; düzeltme açık, bir kez sayıldı.`, kk);
        }
      }
      kolon.querySelectorAll<HTMLElement>('[data-y]').forEach(e => {
        const a = eski.get(e.dataset.y!); if (!a) return;
        const b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
        if (!dx && !dy) return;
        e.style.transition = 'none'; e.style.transform = `translate(${dx}px, ${dy}px)`;
        requestAnimationFrame(() => { e.style.transition = ''; e.style.transform = ''; });
      });
      const gelir = nu * 320 + nr * 180;
      const talep = cift ? n : n + nr;
      oku([`${nu}`, `${nr}`, `${ns}`, para(gelir)]);
      metin.textContent = `M sınıfı (180 $) kapandı, 40 yolcu geldi. ${nu} kişi 320 $'lık Y'yi aldı, ${nr} kişi aynı havayolunun başka uçuşuna kaydı, ${ns} kişi kaybedildi. ${cift ? 'Toplam talep 40.' : `Düzeltme kapalıyken toplam talep ${talep} görünüyor: recapture edilen yolcu iki uçuşta da sayılıyor.`}`;
    };
    this.kaydirici('Upsell oranı', 0, 0.6, 0.05, up, v => `%${Math.round(v * 100)}`, v => { up = Math.min(v, 1 - re); ciz(); }, k);
    this.kaydirici('Recapture oranı', 0, 0.6, 0.05, re, v => `%${Math.round(v * 100)}`, v => { re = Math.min(v, 1 - up); ciz(); }, k);
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement; a.append('Çift sayımı düzelt');
    c.addEventListener('change', () => { cift = c.checked; ciz(); });
    ciz();
  }
}

customElements.define('c-secim', Secim);
