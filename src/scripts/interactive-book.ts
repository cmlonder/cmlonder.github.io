type Review = { box: number; due: string };

const intervals = [1, 3, 7, 14, 30];
const dateLabel = new Intl.DateTimeFormat('tr', { dateStyle: 'medium' });

function readReview(key: string): Review | null {
  try {
    const item = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (item && Number.isInteger(item.box) && item.box >= 0 && item.box < intervals.length
      && typeof item.due === 'string' && Number.isFinite(Date.parse(item.due))) return item;
  } catch {
    // Tarayıcı depolamayı engelleyebilir veya kayıt bozulmuş olabilir.
  }
  return null;
}

for (const reader of document.querySelectorAll<HTMLElement>('[data-study]')) {
  for (const form of reader.querySelectorAll<HTMLFormElement>('form[data-quiz]')) {
    const feedback = form.querySelector<HTMLElement>('[role="status"]');
    if (!feedback) continue;
    form.hidden = false;
    const fallback = form.parentElement?.querySelector<HTMLElement>('[data-quiz-fallback]');
    if (fallback) fallback.hidden = true;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const selected = new FormData(form).getAll('answer').map(Number).sort((a, b) => a - b);
      if (!selected.length) {
        feedback.textContent = 'En az bir seçenek işaretleyin.';
        return;
      }
      const answers = (form.dataset.answers ?? '').split(',').map(Number).sort((a, b) => a - b);
      const correct = selected.length === answers.length
        && selected.every((answer, index) => answer === answers[index]);
      feedback.textContent = (correct ? 'Doğru. ' : 'Bir daha deneyin. ') + form.dataset.explanation;
    });
  }

  for (const card of reader.querySelectorAll<HTMLDetailsElement>('[data-card]')) {
    const controls = card.querySelector<HTMLElement>('[data-review]');
    const feedback = card.querySelector<HTMLElement>('[role="status"]');
    if (!controls || !feedback) continue;
    const key = 'interactive-books:leitner-v1:' + reader.dataset.study + '/' + card.dataset.card;
    let review = readReview(key);
    const showDue = () => {
      feedback.textContent = !review || Date.parse(review.due) <= Date.now()
        ? 'Bugün çalışılabilir.'
        : 'Sonraki tekrar ' + dateLabel.format(new Date(review.due));
    };
    showDue();
    controls.hidden = false;
    controls.addEventListener('click', event => {
      if (!(event.target instanceof HTMLButtonElement)) return;
      const grade = event.target.dataset.grade;
      const current = review?.box ?? 0;
      const box = grade === 'again' ? 0
        : Math.min(intervals.length - 1, current + (grade === 'easy' ? 2 : grade === 'good' ? 1 : 0));
      const due = new Date();
      due.setDate(due.getDate() + intervals[box]);
      review = { box, due: due.toISOString() };
      try {
        localStorage.setItem(key, JSON.stringify(review));
        showDue();
      } catch {
        feedback.textContent = 'Sonraki tekrar ' + dateLabel.format(due) + '. Bu tarayıcı kaydı saklayamadı.';
      }
    });
  }
}
