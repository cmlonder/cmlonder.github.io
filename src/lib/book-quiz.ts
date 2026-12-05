import { createHash } from 'node:crypto';

type ChoiceQuestion = { id: string; prompt: string; choices: string[]; answers: number[]; explanation: string };

// Bir seçeneğin veya açıklamanın anlamı harfe/konuma bağlıysa özgün sırayı koru.
const positionReference = /(?:\b[A-E]\s*(?:şıkkı|şık|seçeneği|seçenek)|(?:şık|seçenek|option|choice)\s+[A-E]\b|yukarıdakilerin|aşağıdakilerin (?:hepsi|hiçbiri|tümü)|(?:all|none) of the above|\b(?:ilk|ikinci|üçüncü|dördüncü|beşinci|son) (?:iki |üç )?(?:seçenek|şık))/iu;

export function orderQuizChoices(chapterId: string, item: ChoiceQuestion): ChoiceQuestion {
  if ([item.prompt, item.explanation, ...item.choices].some(text => positionReference.test(text))) return item;

  // Her sorunun sırası derlemeler, yeniden yüklemeler ve sayfalar arasında sabit.
  const seed = [chapterId, item.id, item.prompt].join('\0');
  const order = item.choices
    .map((choice, source) => ({
      choice, source,
      order: createHash('sha256').update(seed).update('\0' + source).digest(),
    }))
    .sort((left, right) => Buffer.compare(left.order, right.order));

  return {
    ...item,
    choices: order.map(option => option.choice),
    answers: order.flatMap((option, position) => item.answers.includes(option.source) ? [position] : []),
  };
}
