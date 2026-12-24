/**
 * Markdown görselini figure'a çevirir — sunum slaytları yazının içinde.
 *
 * Yazar düz markdown yazıyor:
 *
 *   ![Slaytın ne gösterdiği](/decks/crs-evolution/04.webp "Altına düşecek cümle")
 *
 * Çıkan HTML: <figure class="slide"> + srcset + width/height + <figcaption>.
 *
 * Neden eklenti: slaytı yazının içine koymanın tek yolu markdown'a ham HTML
 * yazmaktı — her slayt için altı satır, ve alt metnini unutmak kolay. Burada
 * satır tek ve alt metni ZORUNLU: boşsa build durur.
 *
 * Ölçüler public/decks/<slug>/slides.json'dan okunuyor (`pnpm deck` yazıyor).
 * width/height olmadan sayfa slayt yüklenirken zıplıyor.
 *
 * Bu bir unified/remark eklentisi DEĞİL: Astro 7'nin varsayılan markdown
 * işleyicisi Sätteri ve kendi ziyaretçi API'si var. Klasik remarkPlugins'e
 * geçmek bütün sitenin işleyicisini değiştirmek demekti; slayt için o bedel
 * ödenmez. Dosya adı alışkanlıktan böyle.
 */
import { readFileSync, existsSync } from 'node:fs';
import { webpOlcu } from './webp-olcu.mjs';

const KOK = '/decks/';
const YOL = /^\/decks\/([a-z0-9-]+)\/(\d{2})\.webp$/;
const bellek = new Map();

function olculer(slug) {
  if (!bellek.has(slug)) {
    const yol = `public/decks/${slug}/slides.json`;
    if (!existsSync(yol)) {
      throw new Error(`slaytlar: ${yol} yok — 'pnpm deck ${slug} <pdf>' çalıştırıldı mı?`);
    }
    const m = new Map();
    for (const s of JSON.parse(readFileSync(yol, 'utf8')).slides) {
      m.set(String(s.n).padStart(2, '0'), s);
    }
    bellek.set(slug, m);
  }
  return bellek.get(slug);
}

/*
 * Proje ekran görüntüleri: aynı paragraftaki 1-3 görsel yan yana bir satır.
 *
 *   ![alt](/projeler/esma/01-isim.webp "Altyazı") ![alt](/projeler/esma/02-vakit.webp "Altyazı")
 *
 * Dikey (telefon) ekranlar dar sütunlarda yan yana durur, yatay (masaüstü)
 * ekran tek başına metin sütununu taşar. Ölçüler dosyanın kendisinden
 * okunuyor; küçük kopya (@360 ya da @640) varsa srcset'e giriyor.
 * Alt metni boşsa build durur, slaytlardaki gibi.
 */
const PROJE = '/projeler/';
/*
 * Aynı paragrafa video da konabiliyor, görselle aynı yazımla:
 *
 *   ![alt](/projeler/huhu/tanitim-tr.mp4 "Altyazı")          kendi dosyamız, kapağı aynı adlı .webp
 *   ![alt](/projeler/huhu/youtube:nU83WwC79Iw "Altyazı")     YouTube, kapağı yt-<id>.webp
 *
 * YouTube oynatıcısı ancak dokununca yükleniyor (projects sayfasındaki script):
 * sayfa açılırken üçüncü tarafa istek gitmiyor. JS yoksa bağlantı YouTube'a gider.
 */
const VIDEO_YOL = /^\/projeler\/([a-z0-9-]+)\/([a-z0-9-]+)\.mp4$/;
const YT_YOL = /^\/projeler\/([a-z0-9-]+)\/youtube:([\w-]{11})$/;

function projeVideosu(img) {
  const v = VIDEO_YOL.exec(img.url);
  const yt = YT_YOL.exec(img.url);
  if (!v && !yt) return null;
  if (!img.alt?.trim()) throw new Error(`ekranlar: ${img.url} için alt metni boş`);
  const kapak = v ? img.url.replace(/\.mp4$/, '.webp') : `/projeler/${yt[1]}/yt-${yt[2]}.webp`;
  for (const u of v ? [img.url, kapak] : [kapak]) {
    if (!existsSync(`public${u}`)) throw new Error(`ekranlar: public${u} yok`);
  }
  const { w, h } = webpOlcu(`public${kapak}`);
  const yatay = w > h;
  const alt = kacir(img.alt.trim());
  const altyazi = img.title?.trim();
  const ic = v
    ? `<video controls playsinline preload="none" poster="${kapak}" width="${w}" height="${h}" aria-label="${alt}"><source src="${img.url}" type="video/mp4"></video>`
    : `<a class="yt" href="https://www.youtube.com/watch?v=${yt[2]}" data-yt="${yt[2]}" rel="noopener">` +
      `<img src="${kapak}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${alt}">` +
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></a>`;
  return { yatay, html: `<figure class="ekran video${yatay ? ' yatay' : ''}">${ic}` +
    (altyazi ? `<figcaption>${kacir(altyazi)}</figcaption>` : '') + `</figure>` };
}

const PROJE_YOL = /^\/projeler\/([a-z0-9-]+)\/([a-z0-9-]+)\.webp$/;

function projeEkranlari(gorseller) {
  const parcalar = gorseller.map((img) => {
    const video = projeVideosu(img);
    if (video) return video;
    const m = PROJE_YOL.exec(img.url);
    if (!m) throw new Error(`ekranlar: beklenmeyen yol "${img.url}"`);
    if (!img.alt?.trim()) throw new Error(`ekranlar: ${img.url} için alt metni boş`);
    const dosya = `public${img.url}`;
    if (!existsSync(dosya)) throw new Error(`ekranlar: ${dosya} yok`);
    const { w, h } = webpOlcu(dosya);
    const yatay = w > h;
    const kucuk = ['@360', '@640']
      .map((k) => img.url.replace(/\.webp$/, `${k}.webp`))
      .find((u) => existsSync(`public${u}`));
    const kw = kucuk ? webpOlcu(`public${kucuk}`).w : 0;
    const srcset = kucuk ? `${kucuk} ${kw}w, ${img.url} ${w}w` : `${img.url} ${w}w`;
    const sizes = yatay ? '(max-width: 46rem) 92vw, 52rem'
      : gorseller.length > 1 ? `(max-width: 40rem) ${Math.round(88 / gorseller.length)}vw, 15rem` : '(max-width: 40rem) 70vw, 18rem';
    const altyazi = img.title?.trim();
    return { yatay, html:
      `<figure class="ekran${yatay ? ' yatay' : ''}">` +
      `<a href="${img.url}" data-ekran-buyut>` +
      `<img src="${kucuk ?? img.url}" srcset="${srcset}" sizes="${sizes}" ` +
      `width="${w}" height="${h}" loading="lazy" decoding="async" alt="${kacir(img.alt.trim())}"></a>` +
      (altyazi ? `<figcaption>${kacir(altyazi)}</figcaption>` : '') +
      `</figure>` };
  });
  const yatay = parcalar.some((p) => p.yatay);
  return `<div class="ekran-satir${yatay ? ' genis' : ''}" data-n="${parcalar.length}">` +
    parcalar.map((p) => p.html).join('') + `</div>`;
}

const kacir = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Sätteri mdast eklentisi: tek başına duran slayt görselini figure yapar. */
export const slaytlar = {
  name: 'slaytlar',

  paragraph(node) {
    // Paragrafta görselden başka bir şey varsa karışmıyoruz.
    const cocuk = (node.children ?? []).filter(
      (c) => c.type !== 'text' || c.value.trim());
    if (cocuk.length && cocuk.every((c) => c.type === 'image' && c.url?.startsWith(PROJE))) {
      return { mdxExpressions: false, raw: projeEkranlari(cocuk) };
    }
    if (cocuk.length !== 1 || cocuk[0].type !== 'image') return;

    const img = cocuk[0];
    if (!img.url?.startsWith(KOK)) return;

    const m = YOL.exec(img.url);
    if (!m) throw new Error(`slaytlar: beklenmeyen slayt yolu "${img.url}"`);

    const [, slug, no] = m;
    const olcu = olculer(slug).get(no);
    if (!olcu) throw new Error(`slaytlar: ${slug} içinde ${no}. slayt yok`);

    // Alt metni pazarlık konusu değil: slaytın içindeki her şey görsel.
    if (!img.alt?.trim()) throw new Error(`slaytlar: ${img.url} için alt metni boş`);

    const dar = img.url.replace(/\.webp$/, '@800.webp');
    const altyazi = img.title?.trim();

    return {
      mdxExpressions: false,
      raw:
        `<figure class="slide">` +
        `<img src="${img.url}" srcset="${dar} 800w, ${img.url} ${olcu.w}w" ` +
        `sizes="(max-width: 46rem) 92vw, 42rem" ` +
        `width="${olcu.w}" height="${olcu.h}" loading="lazy" decoding="async" ` +
        `alt="${kacir(img.alt.trim())}">` +
        (altyazi ? `<figcaption>${kacir(altyazi)}</figcaption>` : '') +
        `</figure>`,
    };
  },
};
