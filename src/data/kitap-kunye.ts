/**
 * Kitabın nasıl yapıldığı ve neye dayandığı. Kitap JSON'u içe aktarmada
 * baştan üretildiği için burada duruyor. Sayılar sayfada canlı hesaplanıyor.
 */
export type Kaynak = { yazar: string; ad: string; yil?: string; not?: string; url?: string };
export type Kunye = { giris: string[]; ana: Kaynak[]; kaynaklar: Kaynak[] };

export const KUNYE: Record<string, Kunye> = {
  'airline-offers-orders': {
    giris: [
      'Bu çalışma kitabı havayolu perakendeciliğini gelir yönetiminin kökeninden teklif ve sipariş dönemine, oradan dağıtım, ödeme ve yapay zekâ ajanlarına kadar sırayla anlatıyor. Konuların seçimi ve sırası Ben Vinod\'un havayolu gelir yönetimi ve seyahat dağıtımı üzerine yazdığı kitaplara dayanıyor; iskeletin çoğu teklif ve sipariş dönemini anlatan son kitabından geliyor.',
      'Bölümleri özetlerken, birleştirirken ve yeniden düzenlerken metin kaynaklardan epey ayrıştı. IATA\'nın NDC, ONE Order ve BSP üzerine yayımladığı standartlar ve rehberler ile metinde adı geçen akademik çalışmalar da bölümlere eklendi. O yüzden burada okuduğunuz şeyi bu kitapların çevirisi ya da birebir özeti olarak düşünmeyin, onları referans alan ayrı bir çalışma metni olarak okuyun.',
      'Metni yapay zekâ araçlarıyla, Claude, NotebookLM ve Gemini ile hazırladım. Her bölüm bir rapora, bir sunuma, quiz sorularına ve bilgi kartlarına dönüştü. Raporlar bölüm metni oldu, sunumlar metnin içinde anlattıkları yerin yanına yerleşti. Sonra bütün metni okuyup bir kavramın ilk geçtiği ya da zor anlaşıldığı yerlere animasyonlar ve küçük etkileşimler koyduk. PNR, bilet ve EMD gibi kayıtlar gerçek belgeler gibi çiziliyor, fiyat, envanter ve dağıtım kararlarını da metnin içinde deneyerek görebiliyorsunuz.',
      'Metinler yapay zekâ ile üretildi ve kaynak kitapların yerini tutmuyor; onları okurken ya da okuduktan sonra çalışmak için var. Bir yerde yanlış ya da eksik bir şey görürseniz en doğrusu kaynağa dönmek.',
      'Vinod\'un kitaplarını paylaştığı için Yılmaz Bey\'e teşekkürler.',
    ],
    ana: [
      { yazar: 'Ben Vinod', ad: 'The Era of Airline Revenue Management with Offers and Orders', yil: '2026', not: 'Springer', url: 'https://link.springer.com/book/10.1007/978-3-032-24197-9' },
      { yazar: 'Ben Vinod', ad: 'The Evolution of Yield Management in the Airline Industry', yil: '2021', not: 'Springer', url: 'https://link.springer.com/book/10.1007/978-3-030-70424-7' },
      { yazar: 'Ben Vinod', ad: 'Mastering the Travel Intermediaries', yil: '2024', not: 'Springer', url: 'https://link.springer.com/book/10.1007/978-3-031-51524-8' },
    ],
    kaynaklar: [
      { yazar: 'IATA', ad: 'New Distribution Capability (NDC)', url: 'https://www.iata.org/en/programs/airline-distribution/retailing/ndc/' },
      { yazar: 'IATA', ad: 'ONE Order', url: 'https://www.iata.org/en/programs/airline-distribution/retailing/one-order/' },
      { yazar: 'IATA', ad: 'Billing and Settlement Plan (BSP)', url: 'https://www.iata.org/en/services/finance/bsp/' },
      { yazar: 'Gelir yönetimi literatürü', ad: 'Talluri ve van Ryzin, Belobaba, Ben-Akiva ve Lerman gibi metinde atıf yapılan çalışmalar' },
    ],
  },
};
