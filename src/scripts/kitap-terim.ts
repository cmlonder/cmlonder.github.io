/**
 * Bölüm metnindeki sözlük terimleri: her terim bölümde ilk geçtiği yerde
 * işaretlenir; üstüne gelince, odaklanınca ya da dokununca küçük bir tanım
 * kartı açılır. Veri BolumOzeti.astro'daki JSON'dan (yalnızca bu bölümde
 * geçen terimler). Kart tek, sayfaya bir kez eklenir.
 */
type T = { id: string; ad: string; acilim?: string; tanim: string; desen: [string, string][] };
const veriEl = document.querySelector('[data-terim-veri]');
if (veriEl) {
  const { sozluk, terimler } = JSON.parse(veriEl.textContent!) as { sozluk: string; terimler: T[] };
  const sozlukte = new Map(terimler.map(t => [t.id, t]));

  // Kaynak sırası: book-flow bölümleri yeniden diziyor, sırayı başlık listesinden alıyoruz.
  const sira = [...document.querySelectorAll<HTMLAnchorElement>('.basliklar a')].map(a => a.hash.slice(1));
  const metinler = sira.map(id => document.getElementById(id)?.querySelector<HTMLElement>('.report-text')).filter(Boolean) as HTMLElement[];
  const yasak = 'figure, a, button, code, th, h2, .ks';
  const dugumler = () => metinler.flatMap(m => {
    const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement?.closest(yasak) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const l: Text[] = []; for (let n = w.nextNode(); n; n = w.nextNode()) l.push(n as Text); return l;
  });
  for (const t of terimler) {
    const res = t.desen.map(([s, f]) => new RegExp(s, f));
    for (const d of dugumler()) {
      const m = res.map(r => r.exec(d.data)).filter(Boolean).sort((a, b) => a!.index - b!.index)[0];
      if (!m) continue;
      const parca = d.splitText(m.index); parca.splitText(m[0].length);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'terim'; b.dataset.terim = t.id;
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'dialog');
      parca.replaceWith(b); b.append(parca);
      break;
    }
  }

  // Tanım kartı
  const kart = document.createElement('div');
  kart.className = 'terim-kart'; kart.setAttribute('role', 'dialog'); kart.hidden = true;
  kart.innerHTML = '<p class="tk-ad"></p><p class="tk-acilim"></p><p class="tk-tanim"></p><a class="tk-git"></a>';
  document.body.append(kart);
  const [ad, acilim, tanim] = [...kart.querySelectorAll('p')];
  const git = kart.querySelector('a')!;
  let acan: HTMLElement | null = null, zaman = 0;

  const ac = (el: HTMLElement, id: string) => {
    const t = sozlukte.get(id); if (!t) return;
    if (acan && acan !== el) acan.setAttribute('aria-expanded', 'false');
    acan = el; el.setAttribute('aria-expanded', 'true');
    ad.textContent = t.ad; acilim.textContent = t.acilim ?? ''; acilim.hidden = !t.acilim;
    tanim.textContent = t.tanim; git.href = sozluk + '#' + t.id; git.textContent = 'Sözlükte aç';
    kart.setAttribute('aria-label', t.ad);
    kart.hidden = false;
    const r = el.getBoundingClientRect(), k = kart.getBoundingClientRect();
    const sol = Math.min(Math.max(12, r.left + r.width / 2 - k.width / 2), innerWidth - k.width - 12);
    const alta = r.bottom + k.height + 16 < innerHeight;
    kart.style.left = sol + scrollX + 'px';
    kart.style.top = (alta ? r.bottom + 10 : r.top - k.height - 10) + scrollY + 'px';
    kart.dataset.yon = alta ? 'alt' : 'ust';
    kart.style.setProperty('--ok', `${r.left + r.width / 2 - sol}px`);
  };
  const kapat = () => { kart.hidden = true; acan?.setAttribute('aria-expanded', 'false'); acan = null; };

  const hedef = (e: Event) => (e.target as Element).closest<HTMLElement>('.terim, [data-terim-ac]');
  document.addEventListener('click', e => {
    const el = hedef(e);
    if (el) { e.preventDefault(); if (acan === el && !kart.hidden) kapat(); else ac(el, el.dataset.terim ?? el.dataset.terimAc!); return; }
    if (!kart.contains(e.target as Node)) kapat();
  });
  document.addEventListener('pointerover', e => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    const el = hedef(e); clearTimeout(zaman);
    if (el?.classList.contains('terim')) zaman = window.setTimeout(() => ac(el, el.dataset.terim!), 250);
    else if (acan?.classList.contains('terim') && !kart.contains(e.target as Node)) zaman = window.setTimeout(kapat, 300);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && acan) { const a = acan; kapat(); a.focus(); } });
  addEventListener('resize', kapat);
}
