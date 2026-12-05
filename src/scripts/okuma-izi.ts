/**
 * Okunan bölümleri tarayıcıda işaretler; kitabın haritası (KitapHaritasi)
 * bunları okuyup karelere nokta koyuyor ve "kaldığın yer"i buradan alıyor.
 * Sunucuya hiçbir şey gitmiyor.
 */
const el = document.querySelector<HTMLElement>('[data-study][data-chapter-id]');
if (el) {
  const [kitap] = (el.dataset.study ?? '').split('/');
  const id = el.dataset.chapterId!;
  try {
    const anahtar = 'interactive-books:visited-v1:' + kitap;
    const set = new Set<string>(JSON.parse(localStorage.getItem(anahtar) || '[]'));
    set.add(id);
    localStorage.setItem(anahtar, JSON.stringify([...set]));
    localStorage.setItem('interactive-books:last-v1:' + kitap, id);
  } catch { /* gizli sekme */ }
}
