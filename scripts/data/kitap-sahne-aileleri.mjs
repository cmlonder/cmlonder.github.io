/**
 * Plan ailesi -> sahne etiketi ve varyant. Her kural metni (kavram + öneri)
 * alır, { etiket, ayar } döner; null dönen öneri yerleşmez.
 */
const v = (metin, kurallar, varsayilan) => {
  for (const [re, varyant] of kurallar) if (re.test(metin)) return varyant;
  return varsayilan;
};
export const AILE = {
  F01: m => ({ etiket: 'c-ucus-no', ayar: { varyant: /gauge/i.test(m) ? 'gauge' : 'direkt' } }),
  F02: m => /displacement|CER|bid price/i.test(m) && !/leg kontrol/i.test(m)
    ? { etiket: 'c-bid-price', ayar: { varyant: 'ag' } } : { etiket: 'c-bacak-od' },
  F03: () => ({ etiket: 'c-kapi' }),
  F04: m => ({ etiket: 'c-fazla-satis', ayar: { varyant: /doğrusal değil|maliyet eğrisi|tazminat/i.test(m) ? 'artan' : 'sabit' } }),
  F05: m => /turnaround ve|temizlik|kayıtlı bagaj/i.test(m) ? { etiket: 'c-turnaround' }
    : /bağlantı|MCT|self|DEI/i.test(m) ? { etiket: 'c-baglanti', ayar: { varyant: /self/i.test(m) ? 'self' : 'normal' } }
    : { etiket: 'c-rotar' },
  F07: m => /EMSR/i.test(m) ? { etiket: 'c-koruma', ayar: { varyant: 'emsr' } } : { etiket: 'c-nesting' },
  F08: m => ({ etiket: 'c-koruma', ayar: { varyant: v(m, [[/gazete/i, 'gazete'], [/EMSR|çok sınıflı/i, 'emsr'], [/dilution|spoilage|seyrelme|bozulma|displacement|başabaş/i, 'seyrelme']], 'littlewood') } }),
  F09: m => /grup/i.test(m) ? { etiket: 'c-bid-price', ayar: { varyant: 'grup' } }
    : /geceli|gece/i.test(m) ? { etiket: 'c-bid-price', ayar: { varyant: 'ag', bacaklar: 'Pzt gecesi,Sal gecesi,Çar gecesi' } }
    : /O&D|ağ |ağı|toplam|net katkı|exchange|LP|gölge|Lagrange|vektör|bacak/i.test(m) ? { etiket: 'c-bid-price', ayar: { varyant: 'ag' } }
    : { etiket: 'c-bid-price', ayar: { varyant: 'esik', birim: /oda|otel|hurdle/i.test(m) ? 'oda' : 'koltuk' } },
  F10: () => ({ etiket: 'c-surekli-fiyat' }),
  F11: m => ({ etiket: 'c-rbd-harf', ayar: { varyant: /B5|B0|sayaç|mutabakat|INM|kova/i.test(m) ? 'sayac' : 'tasma' } }),
  F12: () => ({ etiket: 'c-citler' }),
  F17: () => ({ etiket: 'c-esneklik' }),
};
