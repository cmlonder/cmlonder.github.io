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
    stage.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'start' });
    stage.focus({ preventScroll: true });
  };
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
  if (ilk >= 0) requestAnimationFrame(() => bolumeGit(decodeURIComponent(location.hash.slice(1)), true));
}
