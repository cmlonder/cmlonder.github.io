/**
 * Vurgu yorumları: okur metinden bir parça seçer, altı çizilir, kenarda
 * yorum balonu açılır. Yorumlar repodaki GitHub Discussions'ta, okurun
 * kendi GitHub hesabıyla duruyor (workers/vurgu ara katmanı üzerinden).
 *
 * Kapsam `[data-vurgu]` taşıyan öğe; değeri sayfanın kalıcı yolu, yani
 * tartışmanın anahtarı. Çapa metin alıntısı + önündeki ve arkasındaki
 * birkaç kelime: metin biraz değişse de alıntı bulunuyor, bulunamazsa
 * yorum kaybolmuyor, metnin altında alıntısıyla listeleniyor.
 *
 * Geniş ekranda balonlar metnin sağındaki boşlukta; yer yoksa vurgulu
 * metne dokununca alttan bir sayfa açılıyor.
 */
import './vurgu.css';

type Capa = { q: string; p: string; s: string };
type Yorum = {
  id: string; url: string; tarih: string; metin: string; capa: Capa;
  yazar: { ad: string; avatar: string; url: string };
};
type Grup = { id: string; capa: Capa; yorumlar: Yorum[]; taslak?: boolean };
type Alan = {
  el: HTMLElement; anahtar: string; cerceve: HTMLElement;
  gruplar: Grup[]; kenar?: HTMLElement; yetim?: HTMLElement;
};

const BAGLAM = 32;
const TOKEN = 'vurgu-token';
const TASLAK = 'vurgu-taslak';

const alanlar: Alan[] = [...document.querySelectorAll<HTMLElement>('[data-vurgu]')].map((el) => ({
  el, anahtar: el.dataset.vurgu!, cerceve: el.closest<HTMLElement>('[data-vurgu-cerceve]') ?? el.parentElement!, gruplar: [],
}));
const API = (alanlar[0]?.el.dataset.vurguApi ?? '').replace(/\/$/, '');

let acik: { alan: Alan; grup: Grup } | null = null;
let ben: { ad: string; avatar: string } | null = null;

// ── Metin ve ofset ─────────────────────────────────────────────────────────

function metinDugumleri(el: HTMLElement) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n as Text);
  return out;
}
const duzMetin = (el: HTMLElement) => metinDugumleri(el).map((t) => t.data).join('');

/** Bir sınır noktasının alan metnindeki karakter ofseti. */
function ofset(el: HTMLElement, node: Node, off: number) {
  const r = document.createRange();
  r.setStart(el, 0); r.setEnd(node, off);
  let n = 0;
  for (const t of metinDugumleri(el)) {
    if (!r.intersectsNode(t)) continue;
    n += t === r.endContainer ? r.endOffset : t.length;
    if (t === r.endContainer) break;
  }
  return n;
}

/** Alıntının metindeki yeri: birebir eşleşmeler arasında bağlamı en çok tutan; yoksa boşluklar katlanarak. */
function bul(metin: string, c: Capa): [number, number] | null {
  const puan = (i: number, j: number) => {
    let a = 0, b = 0;
    while (a < c.p.length && metin[i - 1 - a] === c.p[c.p.length - 1 - a]) a++;
    while (b < c.s.length && metin[j + b] === c.s[b]) b++;
    return a + b;
  };
  let en: [number, number] | null = null, enP = -1;
  for (let i = metin.indexOf(c.q); i !== -1; i = metin.indexOf(c.q, i + 1)) {
    const p = puan(i, i + c.q.length);
    if (p > enP) { enP = p; en = [i, i + c.q.length]; }
  }
  if (en) return en;

  // Boşluk farkı (satır sonu, çift boşluk) eşleşmeyi bozmasın.
  const harita: number[] = [];
  let kat = '';
  for (let i = 0; i < metin.length; i++) {
    const bosluk = /\s/.test(metin[i]);
    if (bosluk && kat.endsWith(' ')) continue;
    kat += bosluk ? ' ' : metin[i]; harita.push(i);
  }
  const q = c.q.replace(/\s+/g, ' ');
  const i = kat.indexOf(q);
  if (i === -1) return null;
  return [harita[i], harita[i + q.length - 1] + 1];
}

function sar(el: HTMLElement, [a, b]: [number, number], grup: Grup) {
  const hedef: [Text, number, number][] = [];
  let n = 0;
  for (const t of metinDugumleri(el)) {
    const s = n, e = n + t.length; n = e;
    if (e <= a || s >= b) continue;
    if (!t.data.trim() && t.parentElement?.closest('ul,ol,table')) continue;
    hedef.push([t, Math.max(a, s) - s, Math.min(b, e) - s]);
  }
  hedef.forEach(([t, x, y], i) => {
    let orta = t;
    if (x > 0) orta = orta.splitText(x);
    if (y - x < orta.length) orta.splitText(y - x);
    const m = document.createElement('mark');
    m.className = 'vurgu' + (grup.taslak ? ' taslak' : '');
    m.dataset.g = grup.id;
    if (i === 0) {
      m.tabIndex = 0;
      m.setAttribute('role', 'button');
      m.setAttribute('aria-label', grup.taslak ? 'Yeni yorum' : `${grup.yorumlar.length} yorum`);
    }
    orta.replaceWith(m); m.append(orta);
  });
  return hedef.length > 0;
}

function sok(el: HTMLElement) {
  el.querySelectorAll('mark.vurgu').forEach((m) => m.replaceWith(...m.childNodes));
  el.normalize();
}

// ── Çizim ──────────────────────────────────────────────────────────────────

const kenarModu = (a: Alan) => {
  const r = a.cerceve.getBoundingClientRect();
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return r.right + 18.5 * rem <= document.documentElement.clientWidth;
};

const goreli = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' });
function ne_zaman(iso: string) {
  const s = (Date.parse(iso) - Date.now()) / 1000;
  const b: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, n] of b) if (Math.abs(s) >= n) return goreli.format(Math.round(s / n), u);
  return 'az önce';
}

function h<K extends keyof HTMLElementTagNameMap>(tag: K, sinif = '', metin?: string) {
  const e = document.createElement(tag);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin;
  return e;
}

function yorumEl(y: Yorum) {
  const li = h('li', 'vy');
  const ust = h('p', 'vy-ust');
  const img = h('img', 'vy-av'); img.src = y.yazar.avatar; img.alt = ''; img.width = 20; img.height = 20; img.loading = 'lazy';
  const ad = h('a', 'vy-ad', y.yazar.ad); ad.href = y.yazar.url; ad.rel = 'noopener';
  const t = h('a', 'vy-t', ne_zaman(y.tarih)); t.href = y.url; t.rel = 'noopener'; t.title = new Date(y.tarih).toLocaleString('tr-TR');
  ust.append(img, ad, t);
  li.append(ust, h('p', 'vy-metin', y.metin));
  return li;
}

function yazmaKutusu(alan: Alan, grup: Grup) {
  const f = h('form', 'vk');
  const ta = h('textarea', 'vk-ta');
  ta.rows = 2; ta.maxLength = 4000; ta.required = true;
  ta.placeholder = grup.yorumlar.length ? 'Yanıt' : 'Yorum';
  ta.setAttribute('aria-label', grup.yorumlar.length ? 'Yanıt' : 'Yorum');
  const kayitli = sessionStorage.getItem(TASLAK);
  if (kayitli) { try { const d = JSON.parse(kayitli); if (d.k === alan.anahtar && d.q === grup.capa.q) ta.value = d.metin; } catch { /* boş */ } }
  const alt = h('div', 'vk-alt');
  const kim = h('span', 'vk-kim');
  const vazgec = h('button', 'vk-dug ikincil', 'Vazgeç'); vazgec.type = 'button';
  const gonder = h('button', 'vk-dug', localStorage.getItem(TOKEN) ? 'Gönder' : 'GitHub ile gönder'); gonder.type = 'submit';
  const hata = h('p', 'vk-hata'); hata.setAttribute('role', 'status');
  alt.append(kim, vazgec, gonder);
  f.append(ta, alt, hata);

  kimGoster(kim);
  vazgec.addEventListener('click', () => kapat());
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) f.requestSubmit();
    if (e.key === 'Escape') kapat();
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const metin = ta.value.trim();
    if (!metin) return;
    sessionStorage.setItem(TASLAK, JSON.stringify({ k: alan.anahtar, ...grup.capa, metin }));
    gonder.disabled = true; hata.textContent = '';
    try {
      await gonderYorum(alan, grup, metin);
    } catch (err) {
      hata.textContent = err instanceof Error && err.message === 'pencere' ? '' : 'Gönderilemedi, GitHub şu an cevap vermiyor.';
      gonder.disabled = false;
    }
  });
  // Var olan yorumları açmak okumak içindir: dokunmatikte klavye kendiliğinden
  // açılıp yorumların üstünü kapatmasın. Yeni yorumda ve masaüstünde imleç hazır.
  if (grup.taslak || !matchMedia('(pointer: coarse)').matches) queueMicrotask(() => ta.focus({ preventScroll: true }));
  return f;
}

async function kimGoster(kim: HTMLElement) {
  const tok = localStorage.getItem(TOKEN);
  if (!tok) return;
  if (!ben) {
    try {
      const r = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${tok}` } });
      if (r.status === 401) { localStorage.removeItem(TOKEN); return; }
      const u = await r.json(); ben = { ad: u.login, avatar: u.avatar_url };
    } catch { return; }
  }
  kim.textContent = '';
  const img = h('img', 'vy-av'); img.src = ben.avatar; img.alt = ''; img.width = 18; img.height = 18;
  const cik = h('button', 'vk-cik', 'çıkış'); cik.type = 'button';
  cik.addEventListener('click', () => { localStorage.removeItem(TOKEN); ben = null; kim.textContent = ''; });
  kim.append(img, h('span', '', ben.ad), cik);
}

function konu(alan: Alan, grup: Grup, alintili: boolean) {
  const d = h('div', 'vt');
  if (alintili) d.append(h('blockquote', 'vt-alinti', grup.capa.q));
  if (grup.yorumlar.length) {
    const ol = h('ol', 'vt-liste');
    grup.yorumlar.forEach((y) => ol.append(yorumEl(y)));
    d.append(ol);
  }
  d.append(yazmaKutusu(alan, grup));
  return d;
}

function ozetBalon(alan: Alan, grup: Grup) {
  const b = h('button', 'vb-ozet'); b.type = 'button';
  const y = grup.yorumlar[0];
  const ust = h('span', 'vy-ust');
  const img = h('img', 'vy-av'); img.src = y.yazar.avatar; img.alt = ''; img.width = 20; img.height = 20; img.loading = 'lazy';
  ust.append(img, h('span', 'vy-ad', y.yazar.ad));
  if (grup.yorumlar.length > 1) ust.append(h('span', 'vb-sayi', `+${grup.yorumlar.length - 1}`));
  b.append(ust, h('span', 'vb-metin', y.metin));
  b.addEventListener('click', () => ac(alan, grup));
  return b;
}

function ciz(alan: Alan) {
  sok(alan.el);
  const metin = duzMetin(alan.el);
  const yetimler: Grup[] = [];
  for (const g of alan.gruplar) {
    const yer = bul(metin, g.capa);
    if (!yer || !sar(alan.el, yer, g)) yetimler.push(g);
  }

  alan.yetim?.remove(); alan.yetim = undefined;
  if (yetimler.length) {
    const d = h('details', 'vurgu-yetim');
    d.append(h('summary', '', `Metin değiştiği için yeri kaybolan ${yetimler.reduce((n, g) => n + g.yorumlar.length, 0)} yorum`));
    for (const g of yetimler) {
      const blok = h('div', 'vy-blok');
      blok.append(h('blockquote', 'vt-alinti', g.capa.q));
      const ol = h('ol', 'vt-liste'); g.yorumlar.forEach((y) => ol.append(yorumEl(y)));
      blok.append(ol); d.append(blok);
    }
    alan.el.after(d); alan.yetim = d;
  }
  if (acik?.alan === alan) {
    alan.el.querySelectorAll(`mark[data-g="${acik.grup.id}"]`).forEach((m) => m.classList.add('etkin'));
    if (sayfa?.open) sayfaCiz(alan, acik.grup);
  }
  kenarCiz(alan);
}

function kenarCiz(alan: Alan) {
  alan.kenar?.remove(); alan.kenar = undefined;
  const gorunen = alan.gruplar.filter((g) => alan.el.querySelector(`mark[data-g="${g.id}"]`));
  if (!gorunen.length || !kenarModu(alan)) return;

  const k = h('div', 'vurgu-kenar');
  alan.cerceve.classList.add('vurgu-cerceve');
  alan.cerceve.append(k); alan.kenar = k;
  const kok = alan.cerceve.getBoundingClientRect().top;
  const ogeler = gorunen.map((g) => {
    const m = alan.el.querySelector<HTMLElement>(`mark[data-g="${g.id}"]`)!;
    const kart = h('div', 'vb');
    kart.dataset.g = g.id;
    const etkin = acik?.grup.id === g.id;
    if (etkin) { kart.classList.add('etkin'); kart.append(konu(alan, g, false)); }
    else kart.append(ozetBalon(alan, g));
    k.append(kart);
    return { kart, ust: m.getBoundingClientRect().top - kok, etkin };
  }).sort((a, b) => a.ust - b.ust);

  // Balonlar kendi vurgusunun hizasında; çakışırsa açık olan yerinde kalır, ötekiler kayar.
  const yuk = ogeler.map((o) => o.kart.offsetHeight);
  const y = ogeler.map((o) => o.ust);
  const e = ogeler.findIndex((o) => o.etkin);
  const bosluk = 8;
  for (let i = Math.max(e, 0) + 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + yuk[i - 1] + bosluk);
  for (let i = (e < 0 ? 0 : e) - 1; i >= 0; i--) if (e >= 0) y[i] = Math.min(y[i], y[i + 1] - yuk[i] - bosluk);
  ogeler.forEach((o, i) => { o.kart.style.transform = `translateY(${Math.round(y[i])}px)`; });
}

// ── Açma, kapama, alt sayfa ────────────────────────────────────────────────

let sayfa: HTMLDialogElement | null = null;

function ac(alan: Alan, grup: Grup) {
  if (acik && acik.grup !== grup) kapat(true);
  acik = { alan, grup };
  if (kenarModu(alan)) { ciz(alan); return; }

  alan.el.querySelectorAll(`mark[data-g="${grup.id}"]`).forEach((m) => m.classList.add('etkin'));
  sayfa ??= (() => {
    const d = h('dialog', 'vurgu-sayfa');
    d.addEventListener('close', () => kapat());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d);
    return d;
  })();
  sayfaCiz(alan, grup);
  if (!sayfa.open) { sayfa.showModal(); klavyeyiIzle(); }
}

// Klavye açılınca görünür alan küçülüyor; alt sayfa klavyenin üstüne çıksın,
// yüksekliği kalan alana sığsın, yorumlar sayfanın içinde kaysın.
let vvIzleniyor = false;
function klavyeyiIzle() {
  const vv = window.visualViewport;
  if (!vv || vvIzleniyor) return;
  vvIzleniyor = true;
  const uygula = () => {
    if (!sayfa?.open) { vv.removeEventListener('resize', uygula); vv.removeEventListener('scroll', uygula); vvIzleniyor = false; return; }
    const alt = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    sayfa.style.setProperty('--vv-alt', `${Math.round(alt)}px`);
    sayfa.style.setProperty('--vv-yuk', `${Math.round(vv.height)}px`);
  };
  vv.addEventListener('resize', uygula);
  vv.addEventListener('scroll', uygula);
  sayfa?.addEventListener('close', () => { sayfa?.style.removeProperty('--vv-alt'); sayfa?.style.removeProperty('--vv-yuk'); }, { once: true });
  uygula();
}

function sayfaCiz(alan: Alan, grup: Grup) {
  if (!sayfa) return;
  sayfa.textContent = '';
  const kapa = h('button', 'vs-kapa', '×'); kapa.type = 'button'; kapa.setAttribute('aria-label', 'Kapat');
  kapa.addEventListener('click', () => sayfa!.close());
  sayfa.append(kapa, konu(alan, grup, true));
}

function kapat(sessiz = false) {
  const a = acik; acik = null;
  if (!a) return;
  if (a.grup.taslak) a.alan.gruplar = a.alan.gruplar.filter((g) => g !== a.grup);
  a.alan.el.querySelectorAll('mark.etkin').forEach((m) => m.classList.remove('etkin'));
  if (sayfa?.open) sayfa.close();
  if (!sessiz) ciz(a.alan);
  else if (a.grup.taslak) ciz(a.alan);
}

// ── Seçim ──────────────────────────────────────────────────────────────────

const dugme = h('button', 'vurgu-dugme');
dugme.type = 'button';
dugme.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg><span>Yorum</span>';
dugme.hidden = true;
document.body.append(dugme);
let secim: { alan: Alan; capa: Capa } | null = null;

function secimOku() {
  const s = getSelection();
  if (!s || s.isCollapsed || !s.rangeCount) return null;
  const r = s.getRangeAt(0);
  const alan = alanlar.find((a) => a.el.contains(r.commonAncestorContainer));
  if (!alan) return null;
  const metin = duzMetin(alan.el);
  let a = ofset(alan.el, r.startContainer, r.startOffset);
  let b = ofset(alan.el, r.endContainer, r.endOffset);
  while (a < b && /\s/.test(metin[a])) a++;
  while (b > a && /\s/.test(metin[b - 1])) b--;
  if (b - a < 2 || b - a > 600) return null;
  return { alan, capa: { q: metin.slice(a, b), p: metin.slice(Math.max(0, a - BAGLAM), a), s: metin.slice(b, b + BAGLAM) }, rect: r.getBoundingClientRect() };
}

let bekle = 0;
function secimDegisti() {
  clearTimeout(bekle);
  bekle = window.setTimeout(() => {
    const s = secimOku();
    if (!s) { dugme.hidden = true; secim = null; return; }
    secim = { alan: s.alan, capa: s.capa };
    dugme.hidden = false;
    const dokunmatik = matchMedia('(pointer: coarse)').matches;
    const w = dugme.offsetWidth, hgt = dugme.offsetHeight;
    // Dokunmatikte sistemin kopyala menüsü üstte açılıyor; düğme alta.
    const y = dokunmatik ? s.rect.bottom + 10 : s.rect.top - hgt - 8;
    const x = Math.min(Math.max(8, s.rect.left + s.rect.width / 2 - w / 2), document.documentElement.clientWidth - w - 8);
    dugme.style.transform = `translate(${Math.round(x + scrollX)}px, ${Math.round(y + scrollY)}px)`;
  }, 120);
}
document.addEventListener('selectionchange', secimDegisti);

dugme.addEventListener('pointerdown', (e) => e.preventDefault());   // seçimi kaybetme
dugme.addEventListener('click', () => {
  if (!secim) return;
  const { alan, capa } = secim;
  secim = null; dugme.hidden = true;
  getSelection()?.removeAllRanges();
  yeniTaslak(alan, capa);
});

function yeniTaslak(alan: Alan, capa: Capa) {
  const g: Grup = { id: 't' + Math.random().toString(36).slice(2, 8), capa, yorumlar: [], taslak: true };
  alan.gruplar.push(g);
  ac(alan, g);
  if (!kenarModu(alan)) ciz(alan);
  alan.el.querySelectorAll(`mark[data-g="${g.id}"]`).forEach((m) => m.classList.add('etkin'));
}

// Vurguya tıklama ve klavye.
for (const a of alanlar) {
  const sec = (e: Event) => {
    const m = (e.target as HTMLElement).closest<HTMLElement>('mark.vurgu');
    if (!m || getSelection()?.isCollapsed === false) return;
    const g = a.gruplar.find((x) => x.id === m.dataset.g);
    if (g) ac(a, g);
  };
  a.el.addEventListener('click', sec);
  a.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec(e); } });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && acik && !sayfa?.open) kapat(); });
document.addEventListener('pointerdown', (e) => {
  if (!acik || sayfa?.open) return;
  const t = e.target as HTMLElement;
  if (t.closest('.vurgu-kenar, mark.vurgu, .vurgu-dugme')) return;
  if (acik.alan.kenar && !acik.grup.taslak) kapat();
});

// ── GitHub ─────────────────────────────────────────────────────────────────

function girisYap(): Promise<string> {
  return new Promise((tamam, hata) => {
    const u = `${API}/v1/giris?pencere=1&donus=${encodeURIComponent(location.href.split('#')[0])}`;
    const w = open(u, 'vurgu-giris', 'width=520,height=680');
    if (!w) {
      // Açılır pencere engellendi: aynı sekmede git, taslak sessionStorage'da bekliyor.
      location.href = u.replace('pencere=1&', '');
      hata(new Error('pencere')); return;
    }
    const dinle = (e: MessageEvent) => {
      if (e.origin !== new URL(API).origin || !e.data || typeof e.data.vurguToken !== 'string') return;
      removeEventListener('message', dinle);
      clearInterval(izle);
      if (!e.data.vurguToken) return hata(new Error('giris'));
      localStorage.setItem(TOKEN, e.data.vurguToken);
      tamam(e.data.vurguToken);
    };
    addEventListener('message', dinle);
    const izle = setInterval(() => { if (w.closed) { clearInterval(izle); removeEventListener('message', dinle); hata(new Error('pencere')); } }, 600);
  });
}

async function gonderYorum(alan: Alan, grup: Grup, metin: string, tekrar = true): Promise<void> {
  const tok = localStorage.getItem(TOKEN) ?? await girisYap();
  const r = await fetch(`${API}/v1/vurgu`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
    body: JSON.stringify({ k: alan.anahtar, ...grup.capa, metin }),
  });
  if (r.status === 401 && tekrar) { localStorage.removeItem(TOKEN); ben = null; return gonderYorum(alan, grup, metin, false); }
  if (!r.ok) throw new Error('github');
  const y = await r.json() as Yorum;
  sessionStorage.removeItem(TASLAK);
  if (grup.taslak) { delete grup.taslak; grup.id = 'g' + y.id.slice(-8); }
  grup.yorumlar.push(y);
  ciz(alan);
}

const grupAnahtar = (c: Capa) => `${c.q}\u0000${c.p.slice(-12)}\u0000${c.s.slice(0, 12)}`;

async function yukle() {
  if (!API || !alanlar.length) return;
  const q = alanlar.map((a) => `k=${encodeURIComponent(a.anahtar)}`).join('&');
  let veri: Record<string, Yorum[]> = {};
  try {
    const r = await fetch(`${API}/v1/vurgular?${q}`);
    if (r.ok) veri = await r.json();
  } catch { /* yorumlar gelmezse metin olduğu gibi okunuyor */ }
  for (const a of alanlar) {
    const harita = new Map<string, Grup>();
    for (const y of veri[a.anahtar] ?? []) {
      const k = grupAnahtar(y.capa);
      if (!harita.has(k)) harita.set(k, { id: 'g' + y.id.slice(-8), capa: y.capa, yorumlar: [] });
      harita.get(k)!.yorumlar.push(y);
    }
    a.gruplar = [...harita.values(), ...a.gruplar.filter((g) => g.taslak)];
    ciz(a);
  }
}

// Yönlendirmeyle dönüş: token adreste, taslak sessionStorage'da.
function donusuAl() {
  const m = location.hash.match(/^#vurgu-token=([\w-]+)/);
  if (!m && location.hash !== '#vurgu-hata') return;
  history.replaceState(null, '', location.pathname + location.search);
  if (!m) return;
  localStorage.setItem(TOKEN, m[1]);
  const d = sessionStorage.getItem(TASLAK);
  if (!d) return;
  try {
    const t = JSON.parse(d);
    const a = alanlar.find((x) => x.anahtar === t.k);
    if (!a) return;
    const g: Grup = { id: 'tdonus', capa: { q: t.q, p: t.p, s: t.s }, yorumlar: [], taslak: true };
    a.gruplar.push(g);
    ac(a, g);
    gonderYorum(a, g, t.metin).catch(() => {});
  } catch { /* bozuk taslak */ }
}

let yeniden = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(yeniden);
  yeniden = requestAnimationFrame(() => alanlar.forEach((a) => { if (a.gruplar.length) ciz(a); }));
});

yukle().then(donusuAl);
document.fonts?.ready.then(() => alanlar.forEach((a) => a.kenar && kenarCiz(a)));
