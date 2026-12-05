// Akış: bağlantıyı kopyala, paylaş (destek varsa), sekme süzgeci.
document.querySelectorAll<HTMLButtonElement>('[data-kopyala]').forEach((b) => {
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.kopyala!); } catch { return; }
    const eski = b.textContent;
    b.textContent = 'Kopyalandı'; b.dataset.tamam = '';
    setTimeout(() => { b.textContent = eski; delete b.dataset.tamam; }, 1600);
  });
});
if ('share' in navigator) {
  document.querySelectorAll<HTMLButtonElement>('[data-paylas]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', () => navigator.share({ url: b.dataset.paylas! }).catch(() => {}));
  });
}
const sekmeler = document.querySelectorAll<HTMLButtonElement>('[data-suz]');
sekmeler.forEach((s) => s.addEventListener('click', () => {
  const tur = s.dataset.suz!;
  sekmeler.forEach((x) => x.setAttribute('aria-pressed', String(x === s)));
  document.querySelectorAll<HTMLElement>('.paylasim').forEach((p) => {
    p.hidden = tur !== 'hepsi' && p.dataset.tur !== tur;
  });
}));
