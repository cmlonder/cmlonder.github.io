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
    if (document.activeElement === previous && previous.disabled) next.focus({ preventScroll: true });
    if (document.activeElement === next && next.disabled) previous.focus({ preventScroll: true });
  };

  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  stage.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  controls.hidden = false;
  show(0);
}
