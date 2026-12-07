/**
 * Sözlüğün kitapla eşleşmesi: hangi terim hangi bölümde kaç kez geçiyor.
 * Build sırasında bir kez hesaplanıyor (kitap başına önbellek).
 */
import type { InteractiveBook } from './interactive-books';
import { SOZLUK, terimDeseni, type Terim } from '../data/kitap-sozluk';

export type SozlukIndeksi = {
  /** terim id -> bölüm id -> geçiş sayısı */
  gecis: Map<string, Map<string, number>>;
  /** bölüm id -> o bölümde geçen terimler, bölüme özgülüğüne göre sıralı */
  bolum: Map<string, { terim: Terim; n: number; puan: number }[]>;
};

const onbellek = new Map<string, SozlukIndeksi>();

/** Sözlük havacılık terimlerinden; şimdilik yalnızca bu kitap için yazıldı. */
export const SOZLUK_KITAPLARI = new Set(['airline-offers-orders']);

export function sozlukIndeksi(book: InteractiveBook): SozlukIndeksi {
  const var_ = onbellek.get(book.id);
  if (var_) return var_;
  const desenler = (SOZLUK_KITAPLARI.has(book.id) ? SOZLUK : []).map(t => ({ t, re: terimDeseni(t).map(r => new RegExp(r.source, r.flags + 'g')) }));
  const gecis = new Map<string, Map<string, number>>();
  for (const c of book.chapters) {
    const metin = c.sections.map(s => s.title + '\n' + s.text).join('\n');
    for (const { t, re } of desenler) {
      const n = re.reduce((top, r) => top + (metin.match(r)?.length ?? 0), 0);
      if (!n) continue;
      if (!gecis.has(t.id)) gecis.set(t.id, new Map());
      gecis.get(t.id)!.set(c.id, n);
    }
  }
  // Bölümün ana kavramları: bölümde sık, kitapta seyrek (tf-idf).
  const N = book.chapters.length;
  const bolum = new Map<string, { terim: Terim; n: number; puan: number }[]>();
  for (const c of book.chapters) {
    const liste = desenler.flatMap(({ t }) => {
      const n = gecis.get(t.id)?.get(c.id) ?? 0;
      const df = gecis.get(t.id)?.size ?? 0;
      return n ? [{ terim: t, n, puan: (1 + Math.log(n)) * Math.log(N / df) }] : [];
    }).sort((a, b) => b.puan - a.puan);
    bolum.set(c.id, liste);
  }
  const sonuc = { gecis, bolum };
  onbellek.set(book.id, sonuc);
  return sonuc;
}

export const sozlukHref = (kok: string, id?: string) => kok + 'sozluk/' + (id ? '#' + id : '');
