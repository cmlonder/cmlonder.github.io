/**
 * Proje oyuncaklarının kaydı: slug -> custom element etiketi ve figcaption.
 * Projeler sayfası, proje sayfası ve anasayfa buradan okuyor; yeni oyuncak
 * eklemek için src/scripts/projeler/<ad>.ts yaz, buraya ve boot.ts'e bir satır ekle.
 */
/** `en`: İngilizce figcaption; oyuncağın içi document.documentElement.lang'e bakıyor. */
export const OYUNCAKLAR: Record<string, { tag: string; baslik: string; en: string }> = {
  huhu: { tag: 'c-huhu', baslik: 'Kim saklanıyor?', en: 'Who is hiding?' },
  rigged: { tag: 'c-rigged', baslik: 'Tahmin et, sonra izle', en: 'Guess first, then watch' },
  rewindbpf: { tag: 'c-rewind', baslik: 'Ajanı serbest bırak, sonra karar ver', en: 'Let the agent loose, then decide' },
  aifall: { tag: 'c-aifall', baslik: 'Kelimeyi bilmeyen kim?', en: 'Who doesn\'t know the word?' },
  okur: { tag: 'c-okur', baslik: 'Düz ezber mi, saray mı?', en: 'Rote learning or a memory palace?' },
  esma: { tag: 'c-esma', baslik: 'Günün ismi ve zikirmatik', en: 'Name of the day and a tally counter' },
  harita: { tag: 'c-harita', baslik: 'Çiz, para at, toprağı al', en: 'Draw, bid, take the land' },
  quotaboard: { tag: 'c-quota', baslik: 'Saati ileri sar, kim biter?', en: 'Fast-forward the clock, who runs out?' },
  'notebooklm-chunker': { tag: 'c-chunker', baslik: 'PDF\'i kaynaklara böl', en: 'Split a PDF into sources' },
};

export const oyuncakVar = (slug: string) => slug in OYUNCAKLAR;
