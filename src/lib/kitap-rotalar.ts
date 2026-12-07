/**
 * Okuma rotalarını kitabın bölümleriyle birleştirir: sıra numarası, temiz
 * başlık, okuma süresi. Rotada kitapta olmayan bir bölüm varsa build durur.
 */
import type { InteractiveBook } from './interactive-books';
import { ROTALAR, type Rota } from '../data/kitap-rotalar';
import { okumaDakika } from './kitap-konu';
import { temizBaslik } from './kitap-harita';

export type RotaBolum = { id: string; i: number; t: string; dk: number };
export type HazirRota = Omit<Rota, 'bolumler'> & { bolumler: RotaBolum[]; dk: number };

export function kitapRotalari(book: InteractiveBook): HazirRota[] {
  const sira = new Map(book.chapters.map((c, i) => [c.id, i]));
  return (ROTALAR[book.id] ?? []).map(r => {
    const bolumler = r.bolumler.map(id => {
      const i = sira.get(id);
      if (i === undefined) throw new Error(`Okuma rotası "${r.id}": ${id} bölümü ${book.id} kitabında yok.`);
      const c = book.chapters[i];
      return { id, i: i + 1, t: temizBaslik(c.title), dk: okumaDakika(c) };
    });
    return { ...r, bolumler, dk: bolumler.reduce((n, x) => n + x.dk, 0) };
  });
}

export const sureMetni = (dk: number) => dk < 60 ? `${dk} dk` : `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''}`;
