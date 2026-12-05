import { z } from 'astro/zod';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const answerIndex = z.number().int().nonnegative();
const quiz = z.object({
  id, prompt: text, choices: z.array(text).min(2), explanation: text,
  answer: answerIndex.optional(), answers: z.array(answerIndex).min(1).optional(),
}).transform(({ answer, answers, ...item }) => ({
  ...item,
  answers: answers ?? (answer === undefined ? [] : [answer]),
})).refine(item => item.answers.length > 0 && new Set(item.answers).size === item.answers.length
  && item.answers.every(answer => answer < item.choices.length), 'Cevaplar seçenekler arasında olmalı');
const chapter = z.object({
  id, title: text, summary: text,
  deckTitle: text.optional(),
  slidesPending: z.boolean().optional(),
  sections: z.array(z.object({ id, title: text, text })).min(1),
  slides: z.array(z.object({ section: id.nullable(), label: text, text, deck: text.optional(), needsAlignmentReview: z.boolean().optional(), image: z.string().regex(/^(?:\/decks\/[a-z0-9/-]+\.webp|data:image\/webp;base64,[a-zA-Z0-9+/=]+)$/).optional() })),
  quiz: z.array(quiz),
  writtenQuiz: z.array(z.object({ id, prompt: text, modelAnswer: text, explanation: text.optional() })).default([]),
  cards: z.array(z.object({ id, front: text, back: text })),
  sources: z.array(z.object({ title: text, url: z.url({ protocol: /^https$/ }) })),
}).superRefine((item, ctx) => {
  for (const key of ['sections', 'quiz', 'writtenQuiz', 'cards'] as const) {
    const ids = item[key].map(entry => entry.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: [key], message: 'Kimlik tekrar ediyor' });
    }
  }
  if (item.slides.some(slide => slide.section !== null && !item.sections.some(section => section.id === slide.section))) {
    ctx.addIssue({ code: 'custom', path: ['slides'], message: 'Slaytın bağlı olduğu metin bulunamadı' });
  }
});

const book = z.object({
  schemaVersion: z.literal(1), status: z.enum(['published', 'draft']), id, language: z.literal('tr'),
  title: text, subtitle: text, description: text,
  cover: z.string().regex(/^\/book-covers\/[a-z0-9-]+\.webp$/).optional(),
  origin: z.enum(['notebooklm', 'example']).default('example'), chapters: z.array(chapter).min(1),
});
export type InteractiveBook = z.infer<typeof book>;
export type InteractiveChapter = z.infer<typeof chapter>;

const files = import.meta.glob('../data/interactive-books/*.json', { eager: true, import: 'default' });
const mayPreview = import.meta.env.DEV || process.env.BOOK_DRAFTS_LOCAL === '1';
export const books = Object.values(files).map(value => book.parse(value))
  .filter(entry => entry.status === 'published' || mayPreview);
if (new Set(books.map(item => item.id)).size !== books.length
  || books.some(item => new Set(item.chapters.map(entry => entry.id)).size !== item.chapters.length)) {
  throw new Error('İnteraktif kitap veya bölüm kimliği tekrar ediyor');
}
export const interactiveRoot = '/tr/library/interactive/';
export const bookHref = (bookId: string, chapterId?: string) =>
  interactiveRoot + bookId + '/' + (chapterId ? chapterId + '/' : '');
