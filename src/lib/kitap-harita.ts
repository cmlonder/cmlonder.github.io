/**
 * İnteraktif kitabın haritası için veri.
 *
 * Bölümler JSON'da düz bir liste; kısımlar yok. Başlıklar ardışık
 * bloklar halinde aynı konuyu işlediği için kısımları bölüm numarası
 * aralığıyla burada tanımlıyoruz. Yalnızca gezinme etiketi, kitabın
 * metnine dokunmuyor. Başka bir kitap eklenirse KISIMLAR'a o kitabın
 * kimliğiyle bir giriş yazılır; yoksa kitap tek kısım sayılır.
 */
import type { InteractiveBook } from './interactive-books';

type Kisim = { bas: number; ad: string };

const KISIMLAR: Record<string, Kisim[]> = {
  'airline-offers-orders': [
    { bas: 1, ad: 'Perakendeciliğe giriş' },
    { bas: 17, ad: 'Ek hizmetler ve yolcu' },
    { bas: 34, ad: 'Gelir yönetimi' },
    { bas: 65, ad: 'Teklif yönetimi' },
    { bas: 95, ad: 'Sipariş ve teslim' },
    { bas: 106, ad: 'Ücretler ve fiyat' },
    { bas: 127, ad: 'GDS, NDC ve ONE Order' },
    { bas: 159, ad: 'Otel dağıtımı' },
    { bas: 170, ad: 'Hibrit dönem' },
    { bas: 182, ad: 'Kurumsal seyahat ve ödeme' },
    { bas: 195, ad: 'Algoritmik rekabet' },
    { bas: 201, ad: 'Dijital havayolu' },
    { bas: 211, ad: 'Yapay zekâ ve ajanlar' },
    { bas: 239, ad: 'Geleceğin havayolu' },
  ],
};

export type HaritaBolum = {
  i: number; id: string; t: string; o: string; k: number;
  q: number; c: number; s: number; y: number;
};

/** "C047 Başlık" -> "Başlık" */
export const temizBaslik = (t: string) => t.replace(/^C\d{3}\s+/, '');

/** Uzun özeti son tam cümlede keser; tek cümleyse olduğu gibi bırakır. */
const kisalt = (s: string, n: number) => {
  if (s.length <= n) return s;
  const son = [...s.slice(0, n + 1).matchAll(/[.!?](?=\s)/g)].pop();
  return son ? s.slice(0, son.index + 1) : s;
};

export function kitapHaritasi(book: InteractiveBook) {
  const kisimlar = (KISIMLAR[book.id] ?? [{ bas: 1, ad: book.title }])
    .map((k, i, a) => ({ ...k, son: (a[i + 1]?.bas ?? book.chapters.length + 1) - 1 }));
  const bolumler: HaritaBolum[] = book.chapters.map((c, i) => ({
    i: i + 1,
    id: c.id,
    t: temizBaslik(c.title),
    o: kisalt(c.summary, 170),
    k: Math.max(0, kisimlar.findIndex((k) => i + 1 >= k.bas && i + 1 <= k.son)),
    q: c.quiz.length + c.writtenQuiz.length,
    c: c.cards.length,
    s: c.slides.length,
    y: c.sections.length,
  }));
  const toplam = {
    bolum: bolumler.length,
    quiz: bolumler.reduce((n, b) => n + b.q, 0),
    kart: bolumler.reduce((n, b) => n + b.c, 0),
    slayt: bolumler.reduce((n, b) => n + b.s, 0),
  };
  return { kisimlar, bolumler, toplam };
}
