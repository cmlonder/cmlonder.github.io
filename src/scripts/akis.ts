// Şu Sıralar: bağlantıyı kopyala, paylaş (destek varsa), tür süzgeci.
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
const grup = document.querySelector<HTMLElement>('.suz');
if (grup) {
  grup.hidden = false;
  const dugmeler = grup.querySelectorAll<HTMLButtonElement>('[data-suz]');
  dugmeler.forEach((s) => s.addEventListener('click', () => {
    const tur = s.dataset.suz!;
    dugmeler.forEach((x) => x.setAttribute('aria-pressed', String(x === s)));
    document.querySelectorAll<HTMLElement>('.kayit').forEach((p) => {
      p.hidden = tur !== 'hepsi' && p.dataset.tur !== tur;
    });
    // Bütün kayıtları gizlenen gün de gizleniyor; boş tarih rayı kalmasın.
    document.querySelectorAll<HTMLElement>('.gun').forEach((g) => {
      g.hidden = !g.querySelector('.kayit:not([hidden])');
    });
  }));
}
