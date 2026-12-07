/**
 * Bölüm başına bilgi kartları; tekrar ekranı yalnızca gereken bölümleri çekiyor
 * (bütün kitabın kartları 3,4 MB, bölüm başına ~13 KB).
 */
import type { APIRoute } from 'astro';
import { books } from '../../../../../../lib/interactive-books';

export function getStaticPaths() {
  return books.flatMap(book => book.chapters.map(chapter => ({ params: { book: book.id, chapter: chapter.id }, props: { chapter } })));
}

export const GET: APIRoute = ({ props }) => {
  const { chapter } = props as { chapter: (typeof books)[number]['chapters'][number] };
  return new Response(JSON.stringify(chapter.cards.map(k => ({ id: k.id, o: k.front, a: k.back }))), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
};
