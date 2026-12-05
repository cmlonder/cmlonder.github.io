for (const flow of document.querySelectorAll<HTMLElement>('[data-book-flow]')) {
  const stage = flow.querySelector<HTMLElement>('[data-book-stage]');
  const count = flow.querySelector<HTMLElement>('[data-slide-count]');
  const previous = flow.querySelector<HTMLButtonElement>('[data-slide-prev]');
  const next = flow.querySelector<HTMLButtonElement>('[data-slide-next]');
  const frames = [...flow.querySelectorAll<HTMLElement>('[data-slide]')];
  const steps = [...flow.querySelectorAll<HTMLElement>('[data-reading-step]')];
  const map = flow.querySelector<HTMLTemplateElement>('[data-slide-map]');
  if (!stage || !count || !previous || !next || !frames.length || !map) continue;

  const anchors = JSON.parse(map.content.textContent ?? '[]') as string[];
  const indexByAnchor = new Map<string, number>();
  anchors.forEach((anchor, index) => {
    if (!indexByAnchor.has(anchor)) indexByAnchor.set(anchor, index);
  });
  const desktop = matchMedia('(min-width: 50rem)');
  let current = 0;
  let activeStep: string | undefined;
  let pending = false;

  const show = (index: number) => {
    current = index;
    frames.forEach((frame, i) => { frame.hidden = i !== index; });
    count.textContent = (index + 1) + ' / ' + frames.length;
    previous.disabled = index === 0;
    next.disabled = index === frames.length - 1;
  };

  const sync = () => {
    pending = false;
    if (!desktop.matches) return;
    const line = Math.min(innerHeight * 0.34, 250);
    let step = steps[0];
    for (const candidate of steps) {
      if (candidate.getBoundingClientRect().top > line) break;
      if (indexByAnchor.has(candidate.id)) step = candidate;
    }
    if (!step || step.id === activeStep) return;
    activeStep = step.id;
    const index = indexByAnchor.get(step.id);
    if (index !== undefined) show(index);
  };

  const queueSync = () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(sync);
    }
  };
  const go = (offset: number) => {
    const index = current + offset;
    const step = steps.find(item => item.id === anchors[index]);
    if (!step || index < 0 || index >= frames.length) return;
    show(index);
    activeStep = step.id;
    step.scrollIntoView({ block: 'start', behavior: 'instant' });
    // Yeni slaytta yön değiştirirken devre dışı bırakılan düğmede odak kalmasın.
    if (document.activeElement === previous && previous.disabled) next.focus({ preventScroll: true });
    if (document.activeElement === next && next.disabled) previous.focus({ preventScroll: true });
  };

  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  window.addEventListener('scroll', queueSync, { passive: true });
  desktop.addEventListener('change', queueSync);
  flow.dataset.enhanced = 'true';
  stage.hidden = false;
  show(0);
  sync();
}
