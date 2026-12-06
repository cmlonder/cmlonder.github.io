/**
 * Proje oyuncaklarının kaydı: slug -> custom element etiketi ve figcaption.
 * Projeler sayfası, proje sayfası ve anasayfa buradan okuyor; yeni oyuncak
 * eklemek için src/scripts/projeler/<ad>.ts yaz, buraya ve boot.ts'e bir satır ekle.
 */
export const OYUNCAKLAR: Record<string, { tag: string; baslik: string }> = {
  rigged: { tag: 'c-rigged', baslik: 'Tahmin et, sonra izle' },
  rewindbpf: { tag: 'c-rewind', baslik: 'Ajanı serbest bırak, sonra karar ver' },
  aifall: { tag: 'c-aifall', baslik: 'Kelimeyi bilmeyen kim?' },
  okur: { tag: 'c-okur', baslik: 'Düz ezber mi, saray mı?' },
  esma: { tag: 'c-esma', baslik: 'Günün ismi ve zikirmatik' },
  harita: { tag: 'c-harita', baslik: 'Çiz, para at, toprağı al' },
  quotaboard: { tag: 'c-quota', baslik: 'Saati ileri sar, kim biter?' },
  'notebooklm-chunker': { tag: 'c-chunker', baslik: 'PDF\'i kaynaklara böl' },
};

export const oyuncakVar = (slug: string) => slug in OYUNCAKLAR;
