type SavedItem = {
  id: string;
  kind: 'quiz' | 'card';
  prompt: string;
  answer: string;
  explanation?: string;
  choices?: string[];
};
type Entry = SavedItem & { chapterId: string; chapterTitle: string; href: string };

function isItem(value: unknown): value is SavedItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<SavedItem>;
  return typeof item.id === 'string' && (item.kind === 'quiz' || item.kind === 'card')
    && typeof item.prompt === 'string' && typeof item.answer === 'string'
    && (item.explanation === undefined || typeof item.explanation === 'string')
    && (item.choices === undefined || (Array.isArray(item.choices) && item.choices.every(choice => typeof choice === 'string')));
}

function isEntry(value: unknown): value is Entry {
  if (!isItem(value)) return false;
  const entry = value as Partial<Entry>;
  return typeof entry.chapterId === 'string' && typeof entry.chapterTitle === 'string'
    && typeof entry.href === 'string' && /^\/tr\/library\/interactive\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(entry.href);
}

const entryKey = (entry: Entry) => [entry.chapterId, entry.kind, entry.id].join('/');

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text: string, className?: string) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

for (const list of document.querySelectorAll<HTMLDetailsElement>('[data-saved-study]')) {
  const items = list.querySelector<HTMLElement>('[data-saved-items]');
  const empty = list.querySelector<HTMLElement>('[data-saved-empty]');
  const count = list.querySelector<HTMLElement>('[data-saved-count]');
  const message = list.querySelector<HTMLElement>('[data-saved-message]');
  if (!items || !empty || !count || !message) continue;

  const storageKey = 'interactive-books:saved-v1:' + list.dataset.savedStudy;
  const chapterTitles = new Map(Object.entries(JSON.parse(list.dataset.chapterTitles ?? '{}') as Record<string, string>));
  const reader = document.querySelector<HTMLElement>('[data-study]');
  const buttons = [...(reader?.querySelectorAll<HTMLButtonElement>('[data-save-item]') ?? [])];
  const load = () => {
    try {
      const entries: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      return Array.isArray(entries) ? entries.filter(isEntry) : [];
    } catch {
      return [];
    }
  };
  let entries = load();

  const setButton = (button: HTMLButtonElement, saved: boolean) => {
    button.setAttribute('aria-pressed', String(saved));
    const label = button.querySelector<HTMLElement>('[data-save-label]');
    if (label) label.textContent = saved ? 'Çalışma listemde' : 'Çalışma listeme ekle';
    button.title = saved ? 'Çalışma listesinden çıkar' : 'Çalışma listeme ekle';
  };
  const updateButtons = () => {
    for (const button of buttons) {
      setButton(button, entries.some(item => entryKey(item) === button.dataset.entryKey));
    }
  };

  const render = () => {
    // Liste güncellenirken diğer açık yanıtları kapatma.
    const expanded = new Set([...items.querySelectorAll<HTMLDetailsElement>('details[open]')]
      .map(row => row.dataset.entryKey));
    items.replaceChildren();
    empty.hidden = entries.length > 0;
    count.textContent = String(entries.length);
    const chapters = new Map<string, Entry[]>();
    for (const entry of entries) {
      const group = chapters.get(entry.chapterId) ?? [];
      group.push(entry);
      chapters.set(entry.chapterId, group);
    }

    for (const group of chapters.values()) {
      const first = group[0];
      items.append(element('p', chapterTitles.get(first.chapterId) ?? first.chapterTitle, 'saved-chapter'));
      for (const entry of group) {
        const key = entryKey(entry);
        const row = element('details', '', 'saved-row');
        row.dataset.entryKey = key;
        row.open = expanded.has(key);
        const summary = element('summary', '');
        summary.append(element('span', entry.kind === 'quiz' ? 'Quiz' : 'Kart', 'saved-kind'), entry.prompt);
        const content = element('div', '', 'saved-answer');
        if (entry.choices?.length) {
          const choices = element('ol', '');
          for (const choice of entry.choices) choices.append(element('li', choice));
          content.append(choices);
        }
        if (entry.kind === 'quiz') {
          const answer = element('details', '');
          answer.append(element('summary', 'Yanıtı göster'), element('p', entry.answer));
          if (entry.explanation) answer.append(element('p', entry.explanation));
          content.append(answer);
        } else {
          content.append(element('p', entry.answer));
        }
        const actions = element('div', '', 'saved-actions');
        if (location.protocol !== 'file:') {
          const link = element('a', 'Bölüme git');
          link.href = entry.href + '#calis';
          actions.append(link);
        }
        const remove = element('button', 'Listeden çıkar');
        remove.type = 'button';
        remove.addEventListener('click', () => {
          if (persist(load().filter(item => entryKey(item) !== key), 'Listeden çıkarıldı.')) {
            list.querySelector('summary')?.focus();
          }
        });
        actions.append(remove);
        content.append(actions);
        row.append(summary, content);
        items.append(row);
      }
    }
    updateButtons();
  };

  const persist = (next: Entry[], status: string) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      message.textContent = 'Bu tarayıcı listeyi saklayamadı.';
      list.open = true;
      return false;
    }
    entries = next;
    render();
    message.textContent = status;
    return true;
  };

  for (const button of buttons) {
    let value: unknown;
    try {
      value = JSON.parse(button.dataset.saveItem ?? 'null');
    } catch {
      continue;
    }
    const entry = { ...(isItem(value) ? value : {}), chapterId: reader?.dataset.chapterId,
      chapterTitle: reader?.dataset.chapterTitle, href: reader?.dataset.chapterHref };
    if (!isEntry(entry)) continue;
    const key = entryKey(entry);
    button.dataset.entryKey = key;
    button.hidden = false;
    button.addEventListener('click', () => {
      const current = load();
      const saved = current.some(item => entryKey(item) === key);
      persist(saved ? current.filter(item => entryKey(item) !== key) : [entry, ...current],
        saved ? 'Listeden çıkarıldı.' : 'Çalışma listene eklendi.');
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      entries = load();
      render();
    }
  });
  render();
}
