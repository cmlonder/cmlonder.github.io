/** Oyuncak metinleri sayfanın diline göre: <html lang="en"> ise İngilizce. */
export const EN = typeof document !== 'undefined' && document.documentElement.lang.startsWith('en');
export const dil = <T>(tr: T, en: T): T => (EN ? en : tr);

/** Türkçe metni anahtar olarak kullanan küçük sözlük: İngilizce sayfada karşılığı, yoksa metnin kendisi. */
export const sozluk = (soz: Record<string, string>) => (s: string) => (EN ? soz[s] ?? s : s);
