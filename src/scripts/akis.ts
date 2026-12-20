// Şu Sıralar: bağlantıyı kopyala, paylaş (destek varsa), gömülü tweet.
document.querySelectorAll<HTMLButtonElement>('[data-kopyala]').forEach((b) => {
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.kopyala!); } catch { return; }
    const eski = b.textContent;
    b.textContent = document.documentElement.lang === 'tr' ? 'Kopyalandı' : 'Copied'; b.dataset.tamam = '';
    setTimeout(() => { b.textContent = eski; delete b.dataset.tamam; }, 1600);
  });
});
if ('share' in navigator) {
  document.querySelectorAll<HTMLButtonElement>('[data-paylas]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', () => navigator.share({ url: b.dataset.paylas! }).catch(() => {}));
  });
}
// Gömülü tweet'ler: widgets.js ancak bir tweet ekrana yaklaşınca, bir kez yükleniyor.
// O ana kadar sayfa X'e hiç istek atmıyor; düz alıntı okunuyor.
const tweetler = document.querySelectorAll<HTMLElement>('[data-tweet]');
if (tweetler.length && 'IntersectionObserver' in window) {
  type Twttr = { widgets?: { load: (el?: Element) => void } };
  let yukleme: Promise<void> | null = null;
  const yukle = () => yukleme ??= new Promise<void>((tamam, hata) => {
    const s = document.createElement('script');
    s.src = 'https://platform.twitter.com/widgets.js';
    s.async = true; s.charset = 'utf-8';
    s.onload = () => tamam(); s.onerror = () => hata();
    document.head.append(s);
  });
  const koyu = () => {
    const t = document.documentElement.dataset.theme;
    return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  };
  const io = new IntersectionObserver((girdiler) => {
    for (const g of girdiler) {
      if (!g.isIntersecting) continue;
      io.unobserve(g.target);
      g.target.querySelector('.twitter-tweet')?.setAttribute('data-theme', koyu() ? 'dark' : 'light');
      yukle().then(() => (window as unknown as { twttr?: Twttr }).twttr?.widgets?.load(g.target)).catch(() => {});
    }
  }, { rootMargin: '600px 0px' });
  tweetler.forEach((t) => io.observe(t));
}

// Vurgu yorumları: modül yalnızca açıkken ve sayfada vurgulanabilir metin varken iniyor.
if (document.querySelector('[data-vurgu]')) import('./vurgu').catch(() => {});
