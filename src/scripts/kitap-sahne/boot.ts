/**
 * Kitap sahnelerinin yükleyicisi. Sayfada etiket yoksa modül indirilmez.
 * Yerleşim `src/data/kitap-sahneleri.ts` içinde; yeni sahne = buraya bir satır.
 */
const KAYIT: Record<string, () => Promise<unknown>> = {
  'c-ag-terimleri': () => import('./ag-terimleri'),
  'c-bacak-od': () => import('./bacak-od'),
  'c-kapi': () => import('./kapi'),
  'c-turnaround': () => import('./turnaround'),
  'c-order-kayitlari': () => import('./order-kayitlari'),
};

for (const [etiket, yukle] of Object.entries(KAYIT)) {
  if (document.querySelector(etiket)) yukle();
}
