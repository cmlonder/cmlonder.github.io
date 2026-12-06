// İşveren ve okul logoları (kaynak ve lisans: src/assets/hakkimda/KAYNAKLAR.md).
// Logolar markanın kendi renginde; koyu temada okunsun diye her zaman beyaz
// bir plakanın üstünde gösteriliyor.
import tt from '../assets/hakkimda/logo/turkish-technology.svg';
import trendyol from '../assets/hakkimda/logo/trendyol.svg';
import heetch from '../assets/hakkimda/logo/heetch.svg';
import easy from '../assets/hakkimda/logo/easy-software.svg';
import adesso from '../assets/hakkimda/logo/adesso.svg';
import turkcell from '../assets/hakkimda/logo/turkcell.svg';
import ytu from '../assets/hakkimda/logo/ytu.svg';

type Logo = { src: string; ad: string };
const L = (m: { src: string }, ad: string): Logo => ({ src: m.src, ad });

const TABLO: [RegExp, Logo][] = [
  [/turkish technology/i, L(tt, 'Turkish Technology')],
  [/trendyol/i, L(trendyol, 'Trendyol')],
  [/heetch/i, L(heetch, 'Heetch')],
  [/easy/i, L(easy, 'Easy Software')],
  [/adesso/i, L(adesso, 'Adesso')],
  [/turkcell/i, L(turkcell, 'Turkcell')],
  [/yıldız|ytü/i, L(ytu, 'Yıldız Teknik Üniversitesi')],
];

/** Bir kurum adının içinde geçen bütün logolar, adda geçtikleri sırayla. */
export function logolar(ad: string): Logo[] {
  return TABLO.map(([r, l]) => ({ l, i: ad.search(r) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.l);
}
