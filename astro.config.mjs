// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { readdirSync, existsSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import pagefind from 'astro-pagefind';
import { satteri } from '@astrojs/markdown-satteri';
import { slaytlar } from './plugins/remark-slides.mjs';
import { disLinkler } from './plugins/hast-polish.mjs';

/** @type {['latin', 'latin-ext']} */
const subsets = ['latin', 'latin-ext']; // latin-ext = Türkçe ğ ş ı İ ç ö ü

/**
 * Hashnode'dan taşınan yazılar kök seviyedeydi (/slug), bizde /essays/slug.
 * Bu yönlendirmeler SADECE cutover'da (site cmlonder.com olunca) devreye girer —
 * önizleme adresinde eski URL'ler zaten yok, boşuna sayfa üretilmesin.
 */
/** Cutover'da 'https://cmlonder.com' olacak. @type {string} */
const SITE_URL = 'https://cmlonder.com';
const IS_CUTOVER = SITE_URL === 'https://cmlonder.com';

/**
 * TEK DİL MODU — src/config.ts → SITE.liveLocale ile birlikte çevrilir.
 *
 * İngilizce yayından çekildi: kök adres Türkçe anasayfaya yönleniyor ve
 * sitemap yalnızca Türkçeyi artı dil bağımsız /radar bölgesini duyuruyor.
 * İngilizce sayfalar SİLİNMİYOR, adresleri açık kalıyor — sadece hiçbir
 * yerden bağlanmıyor ve noindex alıyor (bkz. Base.astro).
 *
 * Bayrak burada ayrıca duruyor çünkü astro.config bir .mjs ve src/config.ts'i
 * import etmiyor. İkisini birlikte çevir.
 */
const TEK_DIL = true;

/**
 * Sitemap'e girenler: Türkçe kabuk + dil bağımsız radar bölgesi.
 * @param {string} page
 */
const yayindaMi = (page) => {
  const { pathname } = new URL(page);
  return pathname.startsWith('/tr/') || pathname.startsWith('/radar');
};

/**
 * Eski Hashnode slug'ları -> /essays/<slug>.
 * Üçüncüsü yazının Hashnode'da yeniden adlandırılmadan önceki adı; HackerNoon
 * hâlâ ona link veriyor ve cutover sonrası 404 dönüyordu.
 */
const LEGACY_SLUGS = {
  'how-buying-an-iphone-helped-me-to-land-my-first-job-as-a-developer':
    'how-buying-an-iphone-helped-me-to-land-my-first-job-as-a-developer',
  'how-one-feature-from-a-failed-startup-can-become-a-billion-dollar-idea':
    'how-one-feature-from-a-failed-startup-can-become-a-billion-dollar-idea',
  'interesting-startup-story-can-a-feature-of-your-project-make-you-a-billionaire':
    'how-one-feature-from-a-failed-startup-can-become-a-billion-dollar-idea',
};

/**
 * Domain ve bölüm slug'ları 2026-09-18'de Türkçeden İngilizceye çevrildi.
 *
 * Sebep: site kuralı URL parçalarının İngilizce ve ASCII olmasını istiyor
 * (yazılarda zaten öyleydi) ve iki dilli bir sitede İngilizce okuyucuya
 * /domains/havacilik/stok-bir-sayi-degil göstermek tutarsızdı. Ayrıca
 * `mürettebat-ciozelgeleme` slug'ında ASCII olmayan bir harf vardı.
 *
 * Eskiler canlıda yayındaydı; bunlar onları yeni adrese taşıyor.
 */
const DOMAIN_SLUGS = {
  havacilik: 'aviation',
};
/* 25 Eyl 2026'da kaldırılan bölge ve bölümler. Hepsi bir zamanlar
   yayındaydı; adresleri kırılmasın diye kaldıkları domainin sayfasına,
   domain de kalktıysa listeye düşüyorlar.

   E-ticaret domaini tamamen kalktı. Havacılıkta iki bölüm ise hiç
   yazılmadı: Türkçe adresleri yayındaydı, İngilizce karşılıkları
   yalnızca yönlendirme tablosunda vardı. */
const REMOVED_DOMAINS = [
  'eticaret', 'ecommerce',
  'eticaret/stok-bir-sayi-degil', 'ecommerce/stock-is-a-reservation',
  'eticaret/sepet-bir-tablo-degil', 'ecommerce/cart-is-a-time-window',
];
const REMOVED_CHAPTERS = {
  aviation: [
    'havacilik/pnr-bir-kayit-degil', 'aviation/pnr-is-a-contract',
    'havacilik/overbooking-bir-hata-degil', 'aviation/overbooking-is-a-model',
  ],
};
/* Proje slug'ları da İngilizceye çevrilmişti. Üç proje sayfası 21 Eyl
   2026'da kaldırıldı; eski ve yeni adresleri proje listesine düşer. */
const REMOVED_PROJECTS = [
  'radar-boru-hatti', 'radar-pipeline',
  'spark-prompt-sozlesmesi', 'spark-prompt-contract',
  'cmlonder-com',
];

/* Her ikisi de iki dilde yayındaydı: /domains/... ve /tr/domains/... */
const domainYonlendirmeleri = Object.fromEntries(
  ['', '/tr'].flatMap((on) => [
    ...Object.entries(DOMAIN_SLUGS).map(([e, y]) => [`${on}/domains/${e}`, `${on}/domains/${y}`]),
    ...REMOVED_DOMAINS.map((e) => [`${on}/domains/${e}`, `${on}/domains`]),
    ...Object.entries(REMOVED_CHAPTERS).flatMap(([dm, eskiler]) =>
      eskiler.map((e) => [`${on}/domains/${e}`, `${on}/domains/${dm}`])),
    /* "Tek sayfa" görünümü 21 Eyl 2026'da kaldırıldı; eski ve yeni slug'ın
       /read adresi domain sayfasına düşer. */
    ...Object.entries(DOMAIN_SLUGS).flatMap(([e, y]) => [
      [`${on}/domains/${e}/read`, `${on}/domains/${y}`],
      [`${on}/domains/${y}/read`, `${on}/domains/${y}`],
    ]),
    ...REMOVED_PROJECTS.map((e) => [`${on}/projects/${e}`, `${on}/projects`]),
  ])
);

/* 5 Ara 2026: eski (interaktif olmayan) havacılık kitabı arşivlendi —
   domain dosyasında `archived: true`, sayfaları üretilmiyor. Yayındaki
   domain ve bölüm adresleri kitaplar sayfasına düşer. */
const ARCHIVED_DOMAINS = ['aviation'];
/** @param {string} dil @param {string} dm */
const bolumler = (dil, dm) => {
  const yol = `./src/content/chapters/${dil}/${dm}`;
  return existsSync(yol) ? readdirSync(yol).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : [];
};
const arsivYonlendirmeleri = Object.fromEntries(
  [['', 'en'], ['/tr', 'tr']].flatMap(([on, dil]) => ARCHIVED_DOMAINS.flatMap((dm) => [
    [`${on}/domains/${dm}`, `${on}/library`],
    ...bolumler(dil, dm).map((b) => [`${on}/domains/${dm}/${b}`, `${on}/library`]),
  ]))
);
for (const [k, v] of Object.entries(domainYonlendirmeleri)) {
  const dm = ARCHIVED_DOMAINS.find((d) => v.endsWith(`/domains/${d}`));
  if (dm) domainYonlendirmeleri[k] = v.replace(`/domains/${dm}`, '/library');
}

// https://astro.build/config
export default defineConfig({
  // Sitenin GERÇEKTEN yayınlandığı adres. Canonical, sitemap, llms.txt ve
  // .md aynalarındaki mutlak URL'ler buradan türer.
  // Cutover (DNS cmlonder.com'a çevrildiğinde): bunu ve src/config.ts'deki
  // SITE.url'i 'https://cmlonder.com' yap, public/CNAME ekle.
  site: SITE_URL,

  redirects: {
    // Tek dil modunda kök adres yönlendirmiyor: src/pages/index.astro Türkçe
    // anasayfayı doğrudan basıyor, canonical /tr/. (Meta refresh bir an
    // "Redirecting" ekranı gösteriyordu.)
    // /work /about ile birleşti (19 Eyl 2026): eski adres gitmesin.
    '/work': '/about',
    // Giriş örneğinin adreslerini kapsamlı kitabın ilgili bölümlerine bağla.
    '/tr/library/interactive/airline-offers-orders/offer': '/tr/library/interactive/airline-offers-orders/c007/',
    '/tr/library/interactive/airline-offers-orders/order': '/tr/library/interactive/airline-offers-orders/c095/',
    '/tr/library/interactive/airline-offers-orders/distribution': '/tr/library/interactive/airline-offers-orders/c129/',
    '/tr/library/interactive/airline-offers-orders-full': '/tr/library/interactive/airline-offers-orders/',
    '/tr/work': '/tr/about',
    ...domainYonlendirmeleri,
    ...arsivYonlendirmeleri,
    ...(IS_CUTOVER
      ? Object.fromEntries(
          Object.entries(LEGACY_SLUGS).map(([from, to]) => [`/${from}`, `/essays/${to}`])
        )
      : {}),
  },

  integrations: [
    // Build sonrası dist/ üzerinden statik arama indeksi üretir. Sunucu yok.
    pagefind(),
    sitemap({
      // Tek dil modunda hreflang eşlemesi yok: karşı dil sitemap'te değil.
      ...(TEK_DIL ? {} : { i18n: { defaultLocale: 'en', locales: { en: 'en', tr: 'tr' } } }),
      // .md aynaları insan sayfası değil — sitemap'e girmemeli.
      filter: (page) => !page.endsWith('.md') && (!TEK_DIL || yayindaMi(page)),
    }),
  ],

  i18n: {
    locales: ['en', 'tr'],
    defaultLocale: 'en',
    routing: {
      // İngilizce prefix'siz: /essays/foo
      // Türkçe prefix'li:     /tr/essays/foo
      prefixDefaultLocale: false,
    },
  },

  // Build sırasında indirilip self-host edilir — harici istek yok.
  // Fraunces: Maggie'nin Canela'sının (ticari) serbest en yakın karşılığı —
  // değişken opsz ekseniyle tek aile hem gövde hem display rolünü karşılıyor.
  // Lato ve IBM Plex Mono onun kullandıklarıyla birebir aynı.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Fraunces',
      cssVariable: '--font-serif',
      // Sadece iki ağırlık: gövde/başlık 400, vurgu 700. Ara ağırlıklar
      // kullanılmıyordu ve her biri ayrı dosya demek.
      weights: [400, 700],
      styles: ['normal', 'italic'],
      subsets,
      fallbacks: ['Iowan Old Style', 'Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'PT Serif',
      cssVariable: '--font-book-serif',
      weights: [400, 700],
      styles: ['normal', 'italic'],
      subsets,
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Lato',
      cssVariable: '--font-sans',
      weights: [400, 700],
      // Sans italic hiç kullanılmıyor — bütün italikler serif.
      styles: ['normal'],
      subsets,
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400],
      subsets,
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'monospace'],
    },
  ],

  markdown: {
    // Yazının içindeki slayt görsellerini figure'a çeviriyor.
    // Sätteri Astro 7'nin varsayılan işleyicisi; klasik remarkPlugins'e
    // geçmek @astrojs/markdown-remark kurup bütün siteyi eski boru hattına
    // almak demekti. Tek eklenti için o bedel ödenmiyor.
    processor: satteri({ mdastPlugins: [slaytlar], hastPlugins: [disLinkler] }),
    shikiConfig: {
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
      defaultColor: 'light',
      wrap: false,
    },
  },
});
