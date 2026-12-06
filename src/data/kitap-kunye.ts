/**
 * Kitabın nasıl yapıldığı ve neye dayandığı. Kitap JSON'u içe aktarmada
 * baştan üretildiği için burada duruyor. Sayılar sayfada canlı hesaplanıyor.
 */
export type Kaynak = { yazar: string; ad: string; yil?: string; not?: string; url?: string };
export type Kunye = { giris: string[]; temel: Kaynak; kaynaklar: Kaynak[] };

export const KUNYE: Record<string, Kunye> = {
  'airline-offers-orders': {
    giris: [
      'Bu kitap Ben Vinod\'un havayolu gelir yönetiminin teklif ve sipariş dönemine geçişini anlatan kitabını temel alıyor. Vinod\'un gelir yönetimi ve dağıtım üzerine daha önce yazdığı iki kitap, IATA\'nın NDC, ONE Order ve BSP üzerine yayımladığı standartlar ve rehberler, bir de metinde adı geçen akademik çalışmalar bölümleri tamamlıyor. Fikirler ve çerçeve onların, burada yaptığım şey bunları çalışılabilir hale getirmek.',
      'Kitabı bölüm bölüm NotebookLM\'e kaynak olarak koydum ve her bölüm için bir rapor, bir sunum, quiz soruları ve bilgi kartları ürettim. Raporlar bölüm metni oldu, sunumlar da metnin içinde anlattıkları yerin yanına yerleşti. Sonra Claude ile bütün metni okuyup bir kavramın ilk geçtiği ya da zor anlaşıldığı yerlere animasyonlar ve küçük etkileşimler koyduk. PNR, bilet ve EMD gibi kayıtlar gerçek belgeler gibi çiziliyor, fiyat, envanter ve dağıtım kararlarını da metnin içinde deneyerek görebiliyorsunuz.',
      'Metinler yapay zekâ ile üretildi ve özgün kitabın yerini tutmuyor, onu okurken ya da okuduktan sonra çalışmak için var. Bir yerde yanlış ya da eksik bir şey görürseniz en doğrusu kaynağa dönmek.',
    ],
    temel: {
      yazar: 'Ben Vinod',
      ad: 'The Era of Airline Revenue Management with Offers and Orders',
      yil: '2026',
      not: 'Springer',
    },
    kaynaklar: [
      { yazar: 'Ben Vinod', ad: 'The Evolution of Yield Management in the Airline Industry', yil: '2021', not: 'Springer', url: 'https://link.springer.com/book/10.1007/978-3-030-70424-7' },
      { yazar: 'Ben Vinod', ad: 'Mastering the Travel Intermediaries', yil: '2024', not: 'Springer', url: 'https://link.springer.com/book/10.1007/978-3-031-51526-2' },
      { yazar: 'IATA', ad: 'New Distribution Capability (NDC)', url: 'https://www.iata.org/en/programs/airline-distribution/retailing/ndc/' },
      { yazar: 'IATA', ad: 'ONE Order', url: 'https://www.iata.org/en/programs/airline-distribution/retailing/one-order/' },
      { yazar: 'IATA', ad: 'Billing and Settlement Plan (BSP)', url: 'https://www.iata.org/en/services/finance/bsp/' },
      { yazar: 'Gelir yönetimi literatürü', ad: 'Talluri ve van Ryzin, Belobaba, Ben-Akiva ve Lerman gibi metinde atıf yapılan çalışmalar' },
    ],
  },
};
