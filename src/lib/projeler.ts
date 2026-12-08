/**
 * Projelerin sırası her yerde aynı: Esma her zaman en başta (Cemal, 6 ve 8
 * Ara 2026), gerisi frontmatter'daki `order`'a göre. Projeler sayfası,
 * İngilizce karşılığı ve anasayfadaki sekmeler buradan sıralıyor.
 */
const EN_BASTA = 'esma';

export function projeSirasi(a: { id: string; data: { order: number } }, b: { id: string; data: { order: number } }) {
  const ilk = (e: { id: string }) => Number(e.id.split('/').pop() === EN_BASTA);
  return ilk(b) - ilk(a) || a.data.order - b.data.order;
}
