import { z } from 'astro/zod';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const quiz = z.object({
  id, prompt: text, choices: z.array(text).min(2), answer: z.number().int().nonnegative(), explanation: text,
}).refine(item => item.answer < item.choices.length, 'Cevap seçenekler arasında olmalı');
const chapter = z.object({
  id, title: text, summary: text,
  sections: z.array(z.object({ id, title: text, text })).min(1),
  slides: z.array(z.object({ section: id, label: text, text })),
  quiz: z.array(quiz),
  cards: z.array(z.object({ id, front: text, back: text })),
  sources: z.array(z.object({ title: text, url: z.url({ protocol: /^https$/ }) })),
}).superRefine((item, ctx) => {
  for (const key of ['sections', 'quiz', 'cards'] as const) {
    const ids = item[key].map(entry => entry.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: [key], message: 'Kimlik tekrar ediyor' });
    }
  }
  if (item.slides.some(slide => !item.sections.some(section => section.id === slide.section))) {
    ctx.addIssue({ code: 'custom', path: ['slides'], message: 'Slaytın bağlı olduğu metin bulunamadı' });
  }
});

const book = z.object({
  schemaVersion: z.literal(1), status: z.literal('published'), id, language: z.literal('tr'),
  title: text, subtitle: text, description: text, chapters: z.array(chapter).min(1),
});
export type InteractiveBook = z.infer<typeof book>;
export type InteractiveChapter = z.infer<typeof chapter>;

const files = import.meta.glob('../data/interactive-books/*.json', { eager: true, import: 'default' });
export const books = Object.values(files).map(value => book.parse(value));
if (new Set(books.map(item => item.id)).size !== books.length
  || books.some(item => new Set(item.chapters.map(entry => entry.id)).size !== item.chapters.length)) {
  throw new Error('İnteraktif kitap veya bölüm kimliği tekrar ediyor');
}
export const interactiveRoot = '/tr/library/interactive/';
export const bookHref = (bookId: string, chapterId?: string) =>
  interactiveRoot + bookId + '/' + (chapterId ? chapterId + '/' : '');
