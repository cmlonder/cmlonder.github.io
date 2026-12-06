/**
 * F28 koltuk haritası. Uçak yandan değil yukarıdan, burnu solda: sıra
 * soldan sağa, harfler yukarıdan aşağı. Koltuk seçilince yerinden hafifçe
 * kalkar ve biniş kartı dönerek yenilenir.
 *
 * Varyantlar: harita (marka ve bölge ücreti), kademe (çıkış koltuğu
 * satıldıkça fiyat), prs (koltuk sistemi ile envanter mesajlaşması),
 * degisim (uçak değişince ücretli koltuklar), pencere (penceresiz pencere
 * koltuğu), ara (koltuk odaklı arama), acik (açık oturma ve biniş sırası).
 */
import { Sahne, el, svg, sayiNit, tohumlu, para, azHareket } from './ortak';
import { ikon, binisKarti } from './belgeler';

type Bolge = 'on' | 'cikis' | 'std' | 'arka';
const BOLGE: Record<Bolge, { ad: string; f: number }> = {
  on: { ad: 'Ön sıra', f: 25 }, cikis: { ad: 'Çıkış sırası, geniş', f: 40 }, std: { ad: 'Standart', f: 12 }, arka: { ad: 'Arka', f: 8 },
};
type Koltuk = { id: string; sira: number; harf: string; bolge: Bolge; g: SVGGElement };

function kabin(parent: Element, o: { sira: number; duzen: string; cikis: number[]; etiket: string; secilebilir?: boolean }) {
  const harfler = o.duzen.split('');
  const W = 620, burun = 64, sh = 22;
  const rw = (W - burun - 20) / o.sira;
  const koridor = harfler.filter(h => h === ' ').length;
  const H = (harfler.length - koridor) * sh + koridor * 18 + 34;
  const kap = el('div', { class: 'kk-kaydir' }, '', parent);
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: o.secilebilir ? 'group' : 'img', 'aria-label': o.etiket, class: 'kk-kabin' }, kap);
  svg('path', { d: `M${burun + 10} 4 H${W - 6} V${H - 4} H${burun + 10} C ${burun - 50} ${H - 4}, ${-6} ${H / 2 + 10}, 6 ${H / 2} C ${-6} ${H / 2 - 10}, ${burun - 50} 4, ${burun + 10} 4 Z`, class: 'k-yuzey' }, s).style.cssText = 'stroke:var(--c-border);stroke-width:2';
  const koltuklar: Koltuk[] = [];
  const bolge = (r: number): Bolge => o.cikis.includes(r) ? 'cikis' : r <= 3 ? 'on' : r > o.sira - 4 ? 'arka' : 'std';
  for (let r = 1; r <= o.sira; r++) {
    const x = burun + (r - 1) * rw + (o.cikis.some(c => r > c) ? 0 : 0);
    svg('text', { x: x + rw / 2, y: H - 6, 'text-anchor': 'middle', class: 'k-kucuk' }, s).textContent = String(r);
    let y = 10;
    for (const h of harfler) {
      if (h === ' ') { y += 18; continue; }
      const id = `${r}${h}`;
      const g = svg('g', { class: 'kk-koltuk', 'data-b': bolge(r), 'aria-label': `Koltuk ${id}, ${BOLGE[bolge(r)].ad}` }, s) as SVGGElement;
      const w = Math.min(rw - 5, 24), gx = x + (rw - w) / 2 + (bolge(r) === 'cikis' ? 2 : 0);
      svg('rect', { x: gx, y, width: w, height: sh - 4, rx: 4 }, g);
      svg('rect', { x: gx + w - 5, y: y + 1, width: 4, height: sh - 6, rx: 2, class: 'kk-sirt' }, g);
      if (o.secilebilir) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); }
      koltuklar.push({ id, sira: r, harf: h, bolge: bolge(r), g });
      y += sh;
    }
  }
  for (const c of o.cikis) {
    const x = burun + (c - 1) * rw;
    svg('path', { d: `M${x} 2 v6 M${x} ${H - 26} v6`, class: 'k-vurgu' }, s);
  }
  return { svg: s, koltuklar, H };
}

/** Koltuğa tık ve Enter/Boşluk. */
function tikla(k: Koltuk, f: () => void) {
  k.g.addEventListener('click', f);
  k.g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
}
function kalk(k: Koltuk) {
  k.g.removeAttribute('data-kalk'); void k.g.getBoundingClientRect(); k.g.setAttribute('data-kalk', '');
}

class KoltukHaritasi extends Sahne {
  private r!: () => number;
  private acikBasla?: () => void;

  protected girdi() { const f = this.acikBasla; this.acikBasla = undefined; f?.(); }

  protected kur() {
    this.r = tohumlu(sayiNit(this, 'tohum', 4));
    const v = this.getAttribute('varyant') ?? 'harita';
    const f: Record<string, () => void> = {
      harita: () => this.harita(), kademe: () => this.kademe(), prs: () => this.prs(), degisim: () => this.degisim(),
      pencere: () => this.pencere(), ara: () => this.ara(), acik: () => this.acik(),
    };
    (f[v] ?? f.harita)();
  }

  private lejant() {
    const ul = el('ul', { class: 'ks-lejant' }, '', this.kok);
    for (const [k, b] of Object.entries(BOLGE)) { const li = el('li', {}, '', ul); el('i', { class: `kk-l-${k}` }, '', li); li.append(`${b.ad} ${b.f} $`); }
    const li = el('li', {}, '', ul); el('i', { class: 'l-nr' }, '', li); li.append('Dolu');
  }

  private harita() {
    const DAHIL: Record<string, Bolge[]> = { basic: [], standard: ['std', 'arka'], flex: ['on', 'cikis', 'std', 'arka'] };
    let marka = 'basic';
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kb = kabin(this.kok, { sira: 16, duzen: 'ABC DEF', cikis: [8, 9], etiket: 'Koltuk haritası, 16 sıra, 3-3 düzen', secilebilir: true });
    this.lejant();
    const kart = el('div', { class: 'kk-kart' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let secili: Koltuk | null = null;
    kb.koltuklar.forEach(x => { if (this.r() < 0.38) x.g.setAttribute('data-dolu', ''); });
    const fiyat = (x: Koltuk) => DAHIL[marka].includes(x.bolge) ? 0 : BOLGE[x.bolge].f;
    const ciz = () => {
      kb.koltuklar.forEach(x => { x.g.toggleAttribute('data-dahil', !x.g.hasAttribute('data-dolu') && fiyat(x) === 0); x.g.toggleAttribute('data-secili', x === secili); });
      kart.replaceChildren();
      const b = binisKarti(kart, { ad: 'ÖNDER/CEMAL', rota: ['IST', 'AMS'], ucus: 'TK 1951', koltuk: secili?.id ?? '—', grup: marka === 'flex' ? '1' : marka === 'standard' ? '3' : '5', durum: secili ? (fiyat(secili) ? `+${fiyat(secili)} $` : 'Pakete dahil') : 'Koltuk seç' });
      if (secili) b.setAttribute('data-cevir', '');
      metin.textContent = !secili
        ? marka === 'basic' ? 'Basic bilette hiçbir bölge dahil değil: ya ödeyip seçersin ya da check-in\'de rastgele bir koltuğa düşersin. Bir koltuğa dokun.'
          : `${marka === 'flex' ? 'Flex' : 'Standard'} bilette vurgulu koltuklar pakete dahil. Diğerlerine dokun, fiyatı gör.`
        : `${secili.id}: ${BOLGE[secili.bolge].ad}. ${fiyat(secili) ? `Bu markada ${para(fiyat(secili))} ek ücret.` : 'Bu markada ücretsiz.'} Aynı koltuk üç markada üç farklı fiyat.`;
    };
    this.secim('Bilet markası', [['basic', 'Basic'], ['standard', 'Standard'], ['flex', 'Flex']], marka, v => { marka = v; ciz(); }, k);
    kb.koltuklar.forEach(x => tikla(x, () => { if (x.g.hasAttribute('data-dolu')) return; secili = x; kalk(x); ciz(); }));
    ciz();
  }

  private kademe() {
    const BASAMAK = [25, 25, 25, 40, 40, 40, 60, 60, 60, 85, 85, 85];
    const kb = kabin(this.kok, { sira: 16, duzen: 'ABC DEF', cikis: [8, 9], etiket: 'Çıkış sıraları vurgulu koltuk haritası' });
    const cikis = kb.koltuklar.filter(x => x.bolge === 'cikis');
    kb.koltuklar.forEach(x => { if (x.bolge !== 'cikis') x.g.setAttribute('data-kapali', ''); });
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const merdiven = el('ol', { class: 'kk-merdiven' }, '', this.kok);
    [25, 40, 60, 85].forEach(f => el('li', {}, `${f} $`, merdiven));
    const oku = this.okumalar(['Satılan', 'Sıradaki fiyat', 'Kademeli gelir', 'Sabit 40 $ olsaydı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let satilan = 0;
    const ciz = () => {
      const gelir = BASAMAK.slice(0, satilan).reduce((a, b) => a + b, 0);
      [...merdiven.children].forEach((li, i) => li.toggleAttribute('data-on', Math.floor(Math.min(satilan, 11) / 3) === i));
      oku([`${satilan} / 12`, satilan < 12 ? para(BASAMAK[satilan]) : 'tükendi', para(gelir), para(satilan * 40)]);
      metin.textContent = satilan === 0 ? 'İlk çıkış koltukları ucuz: erken alana ödül, kapasitenin dolmaya başladığı sinyali.'
        : satilan < 12 ? `${satilan} koltuk gitti, kalan ${12 - satilan}. Az kaldıkça fiyat bir basamak çıkıyor.`
        : `Hepsi satıldı. Kademeli fiyat ${para(gelir)}, düz 40 $ ${para(480)} getirirdi; ilk alanlar ucuza aldığı halde son alanlar farkı kapattı.`;
      sat.disabled = satilan >= 12;
    };
    const sat = this.dugme('Bir çıkış koltuğu sat', () => { const x = cikis[[0, 5, 6, 11, 1, 4, 7, 10, 2, 3, 8, 9][satilan]]; x.g.setAttribute('data-dolu', ''); kalk(x); satilan++; ciz(); }, k, 'ks-dugme ks-birincil');
    this.dugme('Baştan', () => { satilan = 0; cikis.forEach(x => x.g.removeAttribute('data-dolu')); ciz(); }, k);
    ciz();
  }

  private prs() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kb = kabin(this.kok, { sira: 16, duzen: 'ABC DEF', cikis: [8, 9], etiket: 'Koltuk haritası; koltuğa dokunarak sat ya da iptal et', secilebilir: true });
    kb.koltuklar.forEach(x => { if (this.r() < 0.3) x.g.setAttribute('data-dolu', ''); });
    const iki = el('div', { class: 'ko-iki' }, '', this.kok);
    const panel = (ad: string) => { const p = el('div', { class: 'ko-yan kk-panel' }, '', iki); el('h3', {}, ad, p); return el('dl', { class: 'kk-sayac' }, '', p); };
    const prsP = panel('PRS: koltuk sistemi'), envP = panel('Envanter: satılabilir koltuk tipi');
    const kanal = el('div', { class: 'ko-mesaj', 'aria-hidden': 'true' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, 'Bir koltuğa dokun: boşsa satılır, doluysa iptal olur.', this.kok);
    let kayip = false;
    const say = (): Record<Bolge, number> => {
      const c = { on: 0, cikis: 0, std: 0, arka: 0 };
      kb.koltuklar.forEach(x => { if (!x.g.hasAttribute('data-dolu')) c[x.bolge]++; });
      return c;
    };
    let env = say();
    const yaz = (dl: HTMLElement, c: Record<Bolge, number>, fark?: Record<Bolge, number>) => {
      dl.replaceChildren();
      for (const b of Object.keys(BOLGE) as Bolge[]) {
        const d = el('div', {}, '', dl); el('dt', {}, BOLGE[b].ad, d); const dd = el('dd', {}, String(c[b]), d);
        if (fark && fark[b] !== c[b]) dd.setAttribute('data-fark', '');
      }
    };
    const ciz = () => { const p = say(); yaz(prsP, p); yaz(envP, env, p); };
    this.secim('Mesaj', [['iyi', 'Her mesaj ulaşıyor'], ['kayip', 'Bir mesaj kaybolsun']], 'iyi', v => { kayip = v === 'kayip'; }, k);
    this.dugme('Mutabakat çalıştır', () => { env = say(); ciz(); metin.textContent = 'Gece mutabakatı envanteri PRS\'e eşitledi. Arada geçen sürede yanlış sayıyla satış yapılmış olabilir.'; }, k);
    kb.koltuklar.forEach(x => tikla(x, () => {
      const iptal = x.g.hasAttribute('data-dolu');
      x.g.toggleAttribute('data-dolu', !iptal); kalk(x);
      ciz();
      const m = ikon('zarf'); if (kayip) m.classList.add('ko-ortak'); kanal.append(m);
      const ulas = !kayip;
      setTimeout(() => {
        if (ulas) env[x.bolge] += iptal ? 1 : -1;
        ciz();
        metin.textContent = ulas
          ? `${x.id} ${iptal ? 'iptal edildi' : 'satıldı'}. PRS mesajı envantere ulaştı: ${BOLGE[x.bolge].ad.toLowerCase()} sayacı ${iptal ? 'arttı' : 'azaldı'}, iki sistem aynı şeyi söylüyor.`
          : `${x.id} ${iptal ? 'iptal edildi' : 'satıldı'} ama mesaj kayboldu. Envanter hâlâ eski sayıyı satıyor; vurgulu sayaç PRS ile uyuşmuyor.`;
        if (kanal.children.length > 8) kanal.firstElementChild?.remove();
      }, azHareket() ? 0 : 650);
    }));
    ciz();
  }

  private degisim() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const alan = el('div', { class: 'kk-degisim' }, '', this.kok);
    const oku = this.okumalar(['Ücretli koltuk', 'Aynı koltuğa geçen', 'Sıradan koltuğa düşen', 'Karşılıksız kalan']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const ucretli: { id: string; sira: number; harf: string; bolge: Bolge }[] = [];
    let durum = 'a';
    const ciz = () => {
      alan.replaceChildren();
      if (durum === 'a') {
        el('p', { class: 'ks-not' }, 'Satılan: 3-4-3 düzen, 18 sıra, çıkış 9-10', alan);
        const kb = kabin(alan, { sira: 18, duzen: 'ABC DEFG HJK', cikis: [9, 10], etiket: 'İlk uçağın koltuk haritası, ücretli koltuklar vurgulu' });
        if (!ucretli.length) kb.koltuklar.forEach(x => { if (x.bolge !== 'std' && this.r() < 0.28) ucretli.push({ id: x.id, sira: x.sira, harf: x.harf, bolge: x.bolge }); });
        kb.koltuklar.forEach(x => { if (ucretli.some(u => u.id === x.id)) x.g.setAttribute('data-secili', ''); });
        oku([`${ucretli.length}`, '–', '–', '–']);
        metin.textContent = `${ucretli.length} yolcu ücret ödeyip koltuk seçti. Uçak değişince ne olacak?`;
        return;
      }
      el('p', { class: 'ks-not' }, 'Yerine gelen: 3-3-3 düzen, 15 sıra, çıkış 7-8', alan);
      const kb = kabin(alan, { sira: 15, duzen: 'ABC DEF HJK', cikis: [7, 8], etiket: 'Yeni uçağın koltuk haritası, yeniden yerleşen yolcular' });
      let ayni = 0, dusen = 0, yok = 0;
      for (const u of ucretli) {
        const x = kb.koltuklar.find(z => z.id === u.id);
        if (!x) { yok++; continue; }
        if (x.bolge === u.bolge) { ayni++; x.g.setAttribute('data-secili', ''); }
        else { dusen++; x.g.setAttribute('data-dolu', ''); }
        kalk(x);
      }
      oku([`${ucretli.length}`, `${ayni}`, `${dusen}`, `${yok}`]);
      metin.textContent = `${ayni} yolcu aynı tip koltuğa geçti. ${dusen} yolcunun koltuğu var ama artık ödediği bölgede değil (çıkış sırası kaydı ya da ön bölge kısaldı). ${yok} yolcunun koltuğu bu uçakta hiç yok: G harfi ve 16-18. sıralar. Bunlara iade ve yeni atama gerek.`;
    };
    this.secim('Uçak', [['a', 'İlk uçak'], ['b', 'Uçak değişti']], 'a', v => { durum = v; ciz(); }, k);
    ciz();
  }

  private pencere() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const s = svg('svg', { viewBox: '0 0 620 150', role: 'img', 'aria-label': 'Yandan kabin: pencereler ve koltuk sıraları' }, this.kok);
    const oku = this.okumalar(['Sıra aralığı', 'Penceresiz sıra', 'Pencere koltuğu satışı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    const PENCERE = 20; // inç, gövde yapısına bağlı, değişmez
    const ciz = (pitch: number) => {
      s.replaceChildren();
      const olc = 620 / 400; // 400 inç gösteriliyor
      svg('rect', { x: 0, y: 20, width: 620, height: 110, rx: 30, class: 'k-yuzey' }, s).style.cssText = 'stroke:var(--c-border);stroke-width:2';
      const pencereler: [number, number][] = [];
      for (let x = 10; x < 400; x += PENCERE) { pencereler.push([x, x + 11]); svg('rect', { x: x * olc, y: 34, width: 11 * olc, height: 22, rx: 7, class: 'k-zemin' }, s).style.cssText = 'stroke:var(--c-text);stroke-width:1.5'; }
      let penceresiz = 0, sira = 0;
      for (let x = 4; x + pitch <= 400; x += pitch) {
        sira++;
        const goz = x + pitch * 0.55; // otururken göz hizası
        const ortusme = pencereler.some(([a, b]) => goz > a - 1 && goz < b + 1);
        if (!ortusme) penceresiz++;
        const g = svg('g', { class: 'kk-yan' }, s);
        svg('path', { d: `M${(x + pitch * 0.35) * olc} 120 V84 Q${(x + pitch * 0.35) * olc} 72 ${(x + pitch * 0.45) * olc} 70 L${(x + pitch * 0.7) * olc} 64`, class: ortusme ? 'k-hat' : 'k-vurgu' }, g);
        svg('circle', { cx: goz * olc, cy: 50, r: 4, class: ortusme ? 'k-dolu-metin' : 'k-dolu-vurgu' }, g);
      }
      oku([`${pitch} inç`, `${penceresiz} / ${sira}`, 'hepsi aynı fiyat']);
      metin.textContent = `Pencereler gövdenin iskeletine bağlı, ${PENCERE} inçte bir. Koltuk aralığı ${pitch} inç olunca ${penceresiz} sırada göz hizası duvara denk geliyor (vurgulu). O koltuklar yine "pencere" diye satılıyor.`;
    };
    this.kaydirici('Koltuk aralığı (pitch)', 28, 34, 1, 31, v => `${v} inç`, ciz, k);
    ciz(31);
  }

  private ara() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const liste = el('div', { class: 'kk-ucuslar' }, '', this.kok);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let filtre = false;
    const ucuslar = ['08:10', '11:45', '14:20', '17:55', '21:30'].map((saat, i) => {
      const kart = el('div', { class: 'kk-ucus' }, '', liste);
      const ust = el('div', { class: 'kk-ucus-ust' }, '', kart);
      el('b', {}, `TK ${1951 + i * 2} · ${saat}`, ust);
      const durum = el('small', {}, '', ust);
      const kb = kabin(kart, { sira: 12, duzen: 'ABC DEF', cikis: [6], etiket: `${saat} uçuşunun koltuk haritası` });
      const doluluk = [0.55, 0.82, 0.62, 0.9, 0.5][i];
      kb.koltuklar.forEach(x => { if (this.r() < doluluk) x.g.setAttribute('data-dolu', ''); });
      return { kart, durum, kb };
    });
    const ucluBul = (kb: ReturnType<typeof kabin>) => {
      for (let r = 1; r <= 12; r++) for (const yan of ['ABC', 'DEF']) {
        const k3 = yan.split('').map(h => kb.koltuklar.find(x => x.id === `${r}${h}`)!);
        if (k3.every(x => !x.g.hasAttribute('data-dolu'))) return k3;
      }
      return null;
    };
    const ciz = () => {
      let kalan = 0;
      ucuslar.forEach(u => {
        const uc = ucluBul(u.kb);
        u.kb.koltuklar.forEach(x => x.g.removeAttribute('data-secili'));
        if (uc && filtre) uc.forEach(x => x.g.setAttribute('data-secili', ''));
        u.kart.toggleAttribute('data-elendi', filtre && !uc);
        u.durum.textContent = uc ? `${uc[0].id}-${uc[2].harf} yan yana boş` : 'yan yana 3 boş yok';
        if (uc) kalan++;
      });
      metin.textContent = filtre
        ? `Filtre açık: ${kalan} uçuş kaldı. Biri son üçlüden bir koltuk alınca o uçuş listeden düşer; arama sonucu saniyeler içinde eskir.`
        : 'Beş uçuş, saat ve fiyatla listeleniyor. Üç kişilik aile için asıl soru yan yana koltuk; filtreyi aç.';
    };
    const a = el('label', { class: 'ks-anahtar' }, '', k);
    const c = el('input', { type: 'checkbox' }, '', a) as HTMLInputElement; a.append('3 yan yana boş koltuk');
    c.addEventListener('change', () => { filtre = c.checked; ciz(); });
    this.dugme('Başkası bir koltuk aldı', () => {
      const adaylar = ucuslar.map(u => ucluBul(u.kb)).filter(Boolean) as Koltuk[][];
      if (!adaylar.length) return;
      const x = adaylar[0][1]; x.g.setAttribute('data-dolu', ''); kalk(x); ciz();
    }, k);
    ciz();
  }

  private acik() {
    const k = el('div', { class: 'ks-kontrol' }, '', this.kok);
    const kb = kabin(this.kok, { sira: 16, duzen: 'ABC DEF', cikis: [8, 9], etiket: 'Biniş sırasına göre dolan koltuklar' });
    const oku = this.okumalar(['Binen', 'İlk 30 yolcunun ön yarıdaki payı']);
    const metin = el('p', { class: 'ks-metin-kutu', 'aria-live': 'polite' }, '', this.kok);
    let mod = 'acik';
    this.acikBasla = () => oynat();
    const oynat = () => {
      const r = tohumlu(17);
      kb.koltuklar.forEach(x => { x.g.removeAttribute('data-dolu'); x.g.removeAttribute('data-secili'); });
      const sira: Koltuk[] = [];
      const bos = [...kb.koltuklar];
      if (mod === 'acik') {
        // Erken binen önü ve pencere/koridoru seçer.
        const puan = new Map(bos.map(x => [x, -x.sira * 1.2 + (x.harf === 'B' || x.harf === 'E' ? -6 : 0) + r() * 6]));
        sira.push(...bos.sort((a, b) => puan.get(b)! - puan.get(a)!));
      } else {
        while (bos.length) sira.push(bos.splice(Math.floor(r() * bos.length), 1)[0]);
      }
      let i = 0, t = 0;
      this.dongu(dt => {
        t += dt * 18;
        while (i < Math.min(sira.length, Math.floor(t))) { sira[i].g.setAttribute(i < 30 ? 'data-secili' : 'data-dolu', ''); i++; }
        const on = sira.slice(0, Math.min(30, i)).filter(x => x.sira <= 8).length;
        oku([`${i}`, i ? `%${Math.round(on / Math.min(30, i) * 100)}` : '–']);
        if (i >= sira.length) {
          metin.textContent = mod === 'acik'
            ? 'Açık oturmada ilk binenler ön sıraları ve pencere/koridoru kapıyor. "Erken biniş" satmak aslında ön koltuk satmak.'
            : 'Atanmış koltukta biniş sırası koltuğu belirlemiyor; ön sıranın değeri ancak koltuğun kendisine fiyat koyarak alınabilir.';
          return false;
        }
        return true;
      });
    };
    this.secim('Oturma', [['acik', 'Açık oturma'], ['atanmis', 'Atanmış koltuk']], mod, v => { mod = v; oynat(); }, k);
    this.dugme('Binişi başlat', oynat, k, 'ks-dugme ks-birincil');
    metin.textContent = 'İlk 30 yolcu vurgulu. Binişi başlat.';
  }
}

customElements.define('c-koltuk-haritasi', KoltukHaritasi);
