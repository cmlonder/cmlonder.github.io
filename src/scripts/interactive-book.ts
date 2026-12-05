for (const reader of document.querySelectorAll<HTMLElement>('[data-study]')) {
  for (const form of reader.querySelectorAll<HTMLFormElement>('form[data-quiz]')) {
    const feedback = form.querySelector<HTMLElement>('[data-quiz-result]');
    const title = form.querySelector<HTMLElement>('[data-result-title]');
    const explanation = form.querySelector<HTMLElement>('[data-result-explanation]');
    const check = form.querySelector<HTMLButtonElement>('[data-check-answer]');
    const advance = form.querySelector<HTMLButtonElement>('[data-quiz-advance]');
    if (!feedback || !title || !explanation || !check || !advance) continue;
    const inputs = [...form.querySelectorAll<HTMLInputElement>('input[name="answer"]')];
    const updateCheck = () => {
      check.disabled = !inputs.some(input => input.checked);
    };
    form.addEventListener('change', updateCheck);
    updateCheck();

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (form.dataset.graded) return;
      const selected = inputs.filter(input => input.checked).map(input => Number(input.value));
      if (!selected.length) return;
      const answers = (form.dataset.answers ?? '').split(',').map(Number);
      const correct = selected.length === answers.length
        && selected.every(answer => answers.includes(answer));
      for (const input of inputs) {
        const label = input.closest('label');
        const badge = label?.querySelector<HTMLElement>('[data-option-result]');
        const right = answers.includes(Number(input.value));
        if (label && badge && (right || input.checked)) {
          label.dataset.result = right ? (input.checked ? 'correct' : 'missed') : 'wrong';
          badge.textContent = right
            ? (input.checked ? 'Doğru seçimin' : answers.length > 1 ? 'Atlanan doğru seçenek' : 'Doğru yanıt')
            : 'Yanlış seçimin';
          badge.hidden = false;
        }
        input.disabled = true;
      }
      form.dataset.graded = correct ? 'correct' : 'incorrect';
      title.textContent = correct ? 'Doğru yanıt' : 'Yanıtın doğru değil';
      explanation.textContent = form.dataset.explanation ?? '';
      feedback.hidden = false;
      check.hidden = true;
      advance.hidden = false;
      advance.focus({ preventScroll: true });
    });
  }

  for (const card of reader.querySelectorAll<HTMLElement>('[data-card]')) {
    const flip = card.querySelector<HTMLButtonElement>('[data-flip]');
    const front = flip?.querySelector<HTMLElement>('[data-front]');
    const back = flip?.querySelector<HTMLElement>('[data-back]');
    if (!flip || !front || !back) continue;
    flip.hidden = false;
    const fallback = card.querySelector<HTMLElement>('[data-card-fallback]');
    if (fallback) fallback.hidden = true;
    flip.addEventListener('click', () => {
      const flipped = flip.getAttribute('aria-pressed') !== 'true';
      flip.setAttribute('aria-pressed', String(flipped));
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
    });
  }
}

for (const room of document.querySelectorAll<HTMLElement>('[data-study-room]')) {
  const modeButtons = [...room.querySelectorAll<HTMLButtonElement>('[data-mode]')];
  const panels = [...room.querySelectorAll<HTMLElement>('[data-activity]')];
  const modes = room.querySelector<HTMLElement>('[data-study-modes]');
  if (!modes || !panels.length) continue;
  const switchTo = (mode: string) => {
    for (const panel of panels) panel.hidden = panel.dataset.activity !== mode;
    for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  };
  modes.hidden = false;
  modeButtons.forEach(button => button.addEventListener('click', () => switchTo(button.dataset.mode ?? 'quiz')));
  switchTo(panels[0].dataset.activity ?? 'quiz');

  for (const panel of panels) {
    const steps = [...panel.querySelectorAll<HTMLElement>('[data-study-step]')];
    const progress = panel.querySelector<HTMLProgressElement>('progress');
    const counter = panel.querySelector<HTMLElement>('[data-activity-count]');
    const previous = panel.querySelector<HTMLButtonElement>('[data-study-prev]');
    const next = panel.querySelector<HTMLButtonElement>('[data-study-next]');
    if (!progress || !counter || !previous || !next || !steps.length) continue;
    let current = 0;
    const show = (index: number, focus = false) => {
      if (index < 0 || index > steps.length) return;
      if (index === steps.length) {
        const done = panel.querySelector<HTMLElement>('[data-quiz-done]');
        if (!done) return;
        steps.forEach(step => { step.hidden = true; });
        const graded = [...panel.querySelectorAll<HTMLElement>('[data-graded]')];
        const correct = graded.filter(form => form.dataset.graded === 'correct').length;
        const result = done.querySelector<HTMLElement>('[data-final-score]');
        if (result) result.textContent = graded.length
          ? graded.length + ' kontrol edilen sorudan ' + correct + ' doğru.'
          : 'Henüz kontrol edilen yanıt yok.';
        done.hidden = false;
        current = index;
        counter.textContent = 'Quiz özeti';
        next.hidden = true;
        if (focus) done.focus({ preventScroll: true });
        return;
      }
      const done = panel.querySelector<HTMLElement>('[data-quiz-done]');
      if (done) done.hidden = true;
      next.hidden = false;
      current = index;
      steps.forEach((step, i) => { step.hidden = i !== current; });
      progress.value = current + 1;
      const unit = panel.dataset.activity === 'cards' ? 'kart' : 'soru';
      counter.textContent = (current + 1) + ' / ' + steps.length + ' ' + unit;
      previous.disabled = current === 0;
      next.disabled = current === steps.length - 1;
      if (panel.dataset.activity === 'quiz') {
        const graded = steps[current].querySelector('[data-graded]');
        next.hidden = Boolean(graded) || steps[current].dataset.questionKind === 'written' || current === steps.length - 1;
      }
      if (focus) steps[current].querySelector<HTMLElement>('[data-study-focus]')?.focus({ preventScroll: true });
    };
    previous.addEventListener('click', () => show(current - 1, true));
    next.addEventListener('click', () => show(current + 1, true));
    for (const [index, step] of steps.entries()) {
      const advance = step.querySelector<HTMLButtonElement>('[data-quiz-advance]');
      const form = step.querySelector('form');
      if (index === steps.length - 1 && advance) advance.textContent = 'Sonucu gör';
      advance?.addEventListener('click', () => show(index + 1, true));
      form?.addEventListener('submit', () => {
        if (form.dataset.graded) next.hidden = true;
      });
    }
    panel.querySelectorAll<HTMLElement>('[data-activity-controls]').forEach(element => { element.hidden = false; });
    show(0);
  }
}
