/**
 * Projelerin sırası her yerde aynı: önce sabitlenenler (Huhu, sonra Esma;
 * Cemal, 24 Ara 2026), gerisi frontmatter'daki `order`'a göre. Projeler
 * sayfası, İngilizce karşılığı ve anasayfadaki sekmeler buradan sıralıyor.
 */
const SABIT = ['huhu', 'esma'];

type Proje = { id: string; data: { order: number } };

const yer = (e: Proje) => {
  const i = SABIT.indexOf(e.id.split('/').pop()!);
  return i < 0 ? SABIT.length : i;
};

export function projeSirasi(a: Proje, b: Proje) {
  return yer(a) - yer(b) || a.data.order - b.data.order;
}
