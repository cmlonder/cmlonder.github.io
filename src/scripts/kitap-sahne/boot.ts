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
  'c-fazla-satis': () => import('./fazla-satis'),
  'c-koruma': () => import('./koruma'),
  'c-bid-price': () => import('./bid-price'),
  'c-surekli-fiyat': () => import('./surekli-fiyat'),
  'c-esneklik': () => import('./esneklik'),
  'c-nesting': () => import('./nesting'),
  'c-rbd-harf': () => import('./rbd-harf'),
  'c-citler': () => import('./citler'),
  'c-ucus-no': () => import('./ucus-no'),
  'c-baglanti': () => import('./baglanti'),
  'c-rotar': () => import('./rotar'),
  'c-siparis': () => import('./siparis'),
  'c-mesaj-akisi': () => import('./mesaj-akisi'),
  'c-codeshare': () => import('./codeshare'),
  'c-para-akisi': () => import('./para-akisi'),
  'c-ucret-kurali': () => import('./ucret-kurali'),
  'c-raf': () => import('./raf'),
  'c-onbellek': () => import('./onbellek'),
  'c-kanal-maliyeti': () => import('./kanal-maliyeti'),
  'c-odeme': () => import('./odeme'),
  'c-haydut': () => import('./haydut'),
  'c-tuzak': () => import('./tuzak'),
  'c-paket': () => import('./paket'),
  'c-baglam': () => import('./baglam'),
  'c-koltuk-haritasi': () => import('./koltuk'),
  'c-talep': () => import('./talep'),
  'c-secim': () => import('./secim'),
  'c-kpi': () => import('./kpi'),
  'c-ag': () => import('./ag'),
  'c-otel': () => import('./otel'),
  'c-ajan': () => import('./ajan'),
  'c-ml': () => import('./ml'),
  'c-tekil': () => import('./tekil'),
};

for (const [etiket, yukle] of Object.entries(KAYIT)) {
  if (document.querySelector(etiket)) yukle();
}
