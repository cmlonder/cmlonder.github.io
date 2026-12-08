// Bölüm sayfası her açılışta en üstten başlar. Tarayıcı yenilemede ve geri
// dönüşte eski kaydırma yerini geri koyuyordu; slayta göre metin yeniden
// dizildiği için o yer çoğu zaman sayfanın dibine düşüyordu.
if (document.querySelector('[data-book-flow]')) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) scrollTo(0, 0);
  // Safari geri tuşunda sayfayı önbellekten olduğu gibi açıyor.
  addEventListener('pageshow', e => { if (e.persisted && !location.hash) scrollTo(0, 0); });
}

for (const flow of document.querySelectorAll<HTMLElement>('[data-book-flow]')) {
  const stage = flow.querySelector<HTMLElement>('[data-book-stage]');
  const count = flow.querySelector<HTMLElement>('[data-slide-count]');
  const deck = flow.querySelector<HTMLElement>('[data-deck-label]');
  const reading = flow.querySelector<HTMLElement>('[data-reading-content]');
  const alignment = flow.querySelector<HTMLElement>('[data-alignment-note]');
  const controls = flow.querySelector<HTMLElement>('[data-slide-controls]');
  const progress = stage?.querySelector<HTMLProgressElement>('progress');
  const previous = flow.querySelector<HTMLButtonElement>('[data-slide-prev]');
  const next = flow.querySelector<HTMLButtonElement>('[data-slide-next]');
  const frames = [...flow.querySelectorAll<HTMLElement>('[data-slide]')];
  const steps = [...flow.querySelectorAll<HTMLElement>('[data-reading-step]')];
  if (!stage || !count || !controls || !progress || !previous || !next || !frames.length) continue;
  const pager = flow.querySelector<HTMLElement>('[data-flow-pager]');
  const pq = <T extends HTMLElement>(sel: string) => pager?.querySelector<T>(sel) ?? null;
  const pMeter = pq('[data-pager-meter]'), pCount = pq('[data-pager-count]'), pBar = pq('[data-pager-bar]');
  const pPrev = pq<HTMLButtonElement>('[data-pager-prev]'), pNext = pq<HTMLButtonElement>('[data-pager-next]');
  const pPrevTitle = pq('[data-pager-prev-title]'), pNextTitle = pq('[data-pager-next-title]');
  const pNextImg = pq<HTMLImageElement>('[data-pager-next-img]');
  const pChapPrev = pq('[data-pager-chapter-prev]'), pChapNext = pq('[data-pager-chapter-next]');
  const baslik = (i: number) => {
    // Slaytın kendi adı; komşu slaytlar çoğu zaman aynı metin bölümünü paylaşıyor.
    const ad = frames[i]?.querySelector('figcaption')?.textContent?.trim();
    const id = frames[i]?.dataset.section;
    const h = id ? steps.find(step => step.id === id)?.querySelector('h2')?.textContent?.trim() : '';
    return ad || h || 'Slayt ' + (i + 1);
  };
  const linked = new Set(frames.map(frame => frame.dataset.section).filter(Boolean));
  let current = 0;
  let hazir = false; // ilk gösterimde sabit sunum sayfayı kaydırmasın

  const show = (index: number) => {
    if (index < 0 || index >= frames.length) return;
    current = index;
    const section = frames[index].dataset.section;
    frames.forEach((frame, i) => { frame.hidden = i !== index; });
    const active = steps.find(step => step.id === section);
    steps.forEach(step => {
      step.hidden = Boolean(active) && step !== active && linked.has(step.id);
    });
    // Rapor bir kez çizilir. Önce slayta ait metin, sonra açık kalan kısımlar.
    // Slayta ait bölüm yoksa rapor kaynak sırasıyla gösterilir.
    reading?.append(...steps);
    if (active) reading?.prepend(active);
    if (alignment) alignment.hidden = frames[index].dataset.alignmentReview !== 'true';
    count.textContent = (index + 1) + ' / ' + frames.length;
    if (deck && frames[index].dataset.deck) deck.textContent = frames[index].dataset.deck;
    progress.value = index + 1;
    previous.disabled = index === 0;
    next.disabled = index === frames.length - 1;
    if (pager) {
      const ilk = index === 0, son = index === frames.length - 1;
      if (pMeter) pMeter.hidden = false;
      if (pCount) pCount.textContent = (index + 1) + ' / ' + frames.length;
      pBar?.style.setProperty('--oran', String((index + 1) / frames.length));
      if (pPrev) { pPrev.hidden = ilk; if (pPrevTitle) pPrevTitle.textContent = ilk ? '' : baslik(index - 1); }
      if (pNext) { pNext.hidden = son; if (pNextTitle) pNextTitle.textContent = son ? '' : baslik(index + 1); }
      const kucuk = frames[index + 1]?.querySelector('img');
      if (pNextImg) { pNextImg.hidden = !kucuk || son; if (kucuk) pNextImg.src = kucuk.currentSrc || kucuk.src; }
      if (pChapPrev) pChapPrev.hidden = !ilk;
      if (pChapNext) pChapNext.hidden = !son;
    }
    document.dispatchEvent(new CustomEvent('kitap:slayt', { detail: index }));
    if (document.activeElement === previous && previous.disabled) next.focus({ preventScroll: true });
    if (document.activeElement === next && next.disabled) previous.focus({ preventScroll: true });
  };

  // Alttaki kartlar: okur metnin sonunda ilerler, sayfa slaytın başına döner.
  const altan = (yon: number) => {
    show(current + yon);
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Sabitken sunum zaten görünüyor; sayfa slaytın metnine gider. Tam ekranda yerinden oynamaz.
    if (stage.classList.contains('tam') || document.fullscreenElement === stage) { /* yerinde */ }
    else if (stage.classList.contains('sabit')) { if (hazir) reading?.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'start' }); }
    else stage.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'start' });
    stage.focus({ preventScroll: true });
  };

  // Sabitle: tercih kitaplar arası saklanır. Tam ekran: Fullscreen API, yoksa sayfayı kaplayan katman.
  const pin = stage.querySelector<HTMLButtonElement>('[data-stage-pin]');
  const full = stage.querySelector<HTMLButtonElement>('[data-stage-full]');
  const PIN = 'interactive-books:sunum-sabit-v1';
  const sabitle = (acik: boolean, kaydet = true) => {
    stage.classList.toggle('sabit', acik);
    pin?.setAttribute('aria-pressed', String(acik));
    pin?.setAttribute('aria-label', acik ? 'Sabitlemeyi kaldır' : 'Sunumu sabitle');
    if (pin) pin.title = pin.getAttribute('aria-label')!;
    if (kaydet) try { acik ? localStorage.setItem(PIN, '1') : localStorage.removeItem(PIN); } catch { /* gizli sekme */ }
  };
  // Metin başlıkları sabit sunumun altında kalmasın.
  new ResizeObserver(() => flow.style.setProperty('--sabit-h', stage.classList.contains('sabit') ? stage.offsetHeight + 'px' : '0px')).observe(stage);
  if (pin) {
    pin.hidden = false;
    pin.addEventListener('click', () => sabitle(!stage.classList.contains('sabit')));
    try { if (localStorage.getItem(PIN)) sabitle(true, false); } catch { /* */ }
  }
  const tamDurum = (acik: boolean) => {
    stage.classList.toggle('tam', acik && document.fullscreenElement !== stage);
    document.documentElement.classList.toggle('sunum-tam', acik);
    full?.setAttribute('aria-pressed', String(acik));
    full?.setAttribute('aria-label', acik ? 'Tam ekrandan çık' : 'Tam ekran');
    if (full) full.title = full.getAttribute('aria-label')!;
    stage.focus({ preventScroll: true });
  };
  const tamMi = () => document.fullscreenElement === stage || stage.classList.contains('tam');
  if (full) {
    full.hidden = false;
    full.addEventListener('click', async () => {
      if (tamMi()) {
        if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
        tamDurum(false);
        return;
      }
      if (stage.requestFullscreen) {
        try { await stage.requestFullscreen(); tamDurum(true); return; } catch { /* katmana düş */ }
      }
      tamDurum(true);
    });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && full.getAttribute('aria-pressed') === 'true') tamDurum(false); });
    stage.addEventListener('keydown', e => { if (e.key === 'Escape' && stage.classList.contains('tam')) tamDurum(false); });
    // Tam ekranda slaytın kenarına dokunmak ya da yana kaydırmak slayt değiştirir.
    const yigin = stage.querySelector<HTMLElement>('.slide-stack');
    let basX = 0, basY = 0;
    yigin?.addEventListener('pointerdown', e => { basX = e.clientX; basY = e.clientY; });
    yigin?.addEventListener('pointerup', e => {
      if (!tamMi()) return;
      const dx = e.clientX - basX, dy = e.clientY - basY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { show(current + (dx < 0 ? 1 : -1)); return; }
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
      const r = yigin.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x < 0.3) show(current - 1); else if (x > 0.7) show(current + 1);
    });
  }
  pPrev?.addEventListener('click', () => altan(-1));
  pNext?.addEventListener('click', () => altan(1));
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  stage.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  controls.hidden = false;

  // Alt başlık bağlantıları (#konu-3): slayta bağlı bölüm gizliyse önce o slaytı aç.
  const bolumeGit = (id: string, kaydir: boolean) => {
    const step = steps.find(s => s.id === id);
    if (!step) return false;
    const i = frames.findIndex(f => f.dataset.section === id);
    if (step.hidden || (i >= 0 && i !== current && linked.has(id))) show(i >= 0 ? i : current);
    if (kaydir) {
      const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
      step.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'start' });
    }
    return true;
  };
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || !a.hash) return;
    if (bolumeGit(decodeURIComponent(a.hash.slice(1)), true)) { e.preventDefault(); history.replaceState(null, '', a.hash); }
  });
  const ilk = location.hash ? frames.findIndex(f => f.dataset.section === decodeURIComponent(location.hash.slice(1))) : -1;
  show(ilk >= 0 ? ilk : 0);
  hazir = true;
  if (ilk >= 0) requestAnimationFrame(() => bolumeGit(decodeURIComponent(location.hash.slice(1)), true));
}
