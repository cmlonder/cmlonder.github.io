/**
 * Bölümlerin konu ikonu, okuma süresi ve aynı adlı bölümleri ayıran alt satır.
 *
 * Kitap 256 bölüm ve çoğu art arda aynı başlığı taşıyor ("Yolculuk planında
 * gelir yönetiminin rolü" altı kez). İçindekiler bu yüzden aynı adı taşıyan
 * bölümleri bir dizi olarak topluyor, her birini ilk asıl alt başlığıyla ayırıyor.
 *
 * İkonlar 24'lük ızgarada tek çizgi (stroke, currentColor), elle çizildi.
 * Konu, başlıktaki kelimelerden sırayla aranan kurallarla seçiliyor; ilk
 * eşleşen kazanıyor, hiçbiri tutmazsa uçak.
 */
import type { InteractiveChapter } from './interactive-books';

export const IKONLAR: Record<string, string> = {
  ucak: 'M21 4.5c-.8-.8-2.2-.6-3 .2L14 9 5.5 6.6 4 8.1l6.6 4.2-3.3 3.4-2.6-.4L3.5 16.5l3.3 1.7 1.7 3.3 1.2-1.2-.4-2.6 3.4-3.3 4.2 6.6 1.5-1.5L15 11l4.3-4c.8-.8 1-2.2.2-3z',
  fiyat: 'M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.4 1.4 0 0 1 0 2l-7.1 7.1a1.4 1.4 0 0 1-2 0zM8 8h.01',
  koltuk: 'M7 3.5h2a1 1 0 0 1 1 1V12h6.5a2 2 0 0 1 2 2v2H8a2 2 0 0 1-2-2V4.5a1 1 0 0 1 1-1zM9 16v4.5M16.5 16v4.5M7 20.5h3M15 20.5h3',
  egri: 'M4 3.5v16.5h16.5M7 16.5c2.5-.5 3.5-9 6.5-9s3 5.5 6.5 4',
  grafik: 'M4 20.5h16.5M6.5 20.5V13M11 20.5V7.5M15.5 20.5v-9M20 20.5V4.5',
  teklif: 'M4 9.5h16v3.5H4zM5.5 13v7.5h13V13M12 9.5v11M12 9.5C10.5 6 7 5.5 7 7.5s4.5 2 5 2c.5 0 5 .5 5-2s-3.5-1.5-5 2',
  siparis: 'M6 3h12v18l-2.5-1.7L13 21l-2.5-1.7L8 21l-2-1.4zM9 8h6M9 11.5h6M9 15h3.5',
  bavul: 'M5 7.5h14a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V9A1.5 1.5 0 0 1 5 7.5zM9 7.5v-3h6v3M8 11v6.5M16 11v6.5',
  bilet: 'M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4zM14.5 7.5v1.5M14.5 11.25v1.5M14.5 15v1.5',
  ag: 'M3.5 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16.5 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M10 19.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7.2 7.1l3.1 3.4M16.8 7.1l-3.1 3.4M12 14v3.5',
  kod: 'M8 7.5 3.5 12 8 16.5M16 7.5l4.5 4.5-4.5 4.5M13.5 4.5l-3 15',
  terminal: 'M4.5 4.5h15a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM7.5 9.5l3 2.5-3 2.5M12.5 15h4',
  kart: 'M5 5.5h14A1.5 1.5 0 0 1 20.5 7v10a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17V7A1.5 1.5 0 0 1 5 5.5zM3.5 9.5h17M7 15h4',
  yatak: 'M3.5 5v14M3.5 15h17v4M20.5 15v-2.5a3 3 0 0 0-3-3h-6.5V15M7.5 12.5h.01',
  canta: 'M4.5 8h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 8V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V8M3.5 13h17M11 13v1.5h2V13',
  kure: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.8 2.6 2.8 15.4 0 18M12 3c-2.8 2.6-2.8 15.4 0 18',
  kisi: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c.8-4.3 4-6.5 7.5-6.5s6.7 2.2 7.5 6.5',
  dusunce: 'M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 16H10l-5 4.5V16a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 5 4.5zM8.5 10.2h.01M12 10.2h.01M15.5 10.2h.01',
  yildiz: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z',
  terazi: 'M12 4v16.5M8 20.5h8M5 7.5h14M12 4.5 5 7.5M12 4.5l7 3M5 7.5 2.5 13a2.5 2.5 0 0 0 5 0zM19 7.5 16.5 13a2.5 2.5 0 0 0 5 0z',
  cip: 'M8 7h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5M10.5 10.5h3v3h-3z',
  robot: 'M7 8h10a2.5 2.5 0 0 1 2.5 2.5v6.5A2.5 2.5 0 0 1 17 19.5H7A2.5 2.5 0 0 1 4.5 17v-6.5A2.5 2.5 0 0 1 7 8zM12 8V5M12 3.5h.01M9.5 13h.01M14.5 13h.01M10 16.2h4M2.5 12.5v3M21.5 12.5v3',
  deney: 'M9 3.5h6M10 3.5v6l-5 8.6A1.6 1.6 0 0 0 6.4 20.5h11.2a1.6 1.6 0 0 0 1.4-2.4l-5-8.6v-6M7.2 14.5h9.6',
  huni: 'M3.5 4.5h17l-6.5 8v6l-4 2v-8z',
  rekabet: 'M4 8h14l-3.5-3.5M20 16H6l3.5 3.5',
  saat: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2',
  pusula: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM15.5 8.5l-2 5-5 2 2-5z',
  rota: 'M6 18.5c4.5 0 3.5-7 7.5-7s3.5-6 4.5-6M6 18.5h.01M18 5.5h.01M4 18.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM16 5.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',
  telefon: 'M8.5 2.5h7a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V4a1.5 1.5 0 0 1 1.5-1.5zM11 18.5h2',
  org: 'M9.5 3.5h5v4h-5zM3.5 16.5h5v4h-5zM15.5 16.5h5v4h-5zM12 7.5V12M6 16.5V12h12v4.5',
  ortak: 'M9 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM15 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z',
  sozluk: 'M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2zM5 20a2 2 0 0 0 2 2h12v-4M9 7.5h6M9 11h4',
  deste: 'M8 3.5h10a2 2 0 0 1 2 2v10M4 8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM8 12.5h5M8 16h3',
  arama: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.2 15.2l5.3 5.3',
  zincir: 'M10 14a4 4 0 0 1 0-5.7l2-2a4 4 0 0 1 5.7 5.7l-1 1M14 10a4 4 0 0 1 0 5.7l-2 2a4 4 0 0 1-5.7-5.7l1-1',
  atom: 'M12 12h.01M12 3.5c2.2 0 4 3.8 4 8.5s-1.8 8.5-4 8.5-4-3.8-4-8.5 1.8-8.5 4-8.5zM4.6 7.75c1.1-1.9 5.3-1.5 9.4.85s6.5 5.8 5.4 7.65-5.3 1.5-9.4-.85-6.5-5.8-5.4-7.65z',
};

export type Konu = keyof typeof IKONLAR;

/** Sırayla denenir; ilk eşleşen kazanır. Başlık küçük harfe çevrilip aranır. */
const KURALLAR: [RegExp, Konu, string][] = [
  [/ajan tabanlı|yapay zekâ ajan|ajanlar/, 'robot', 'Yapay zekâ ajanları'],
  [/kuantum/, 'atom', 'Kuantum'],
  [/blokzincir/, 'zincir', 'Blokzincir'],
  [/arama motoru|destekli arama/, 'arama', 'Arama'],
  [/yapay zek|akıl yürütme|bilgi grafik/, 'cip', 'Yapay zekâ'],
  [/ödeme|finansal ağ|arc ve bsp/, 'kart', 'Ödeme'],
  [/otel|araç kiralama|\(ari\)/, 'yatak', 'Otel'],
  [/kurumsal|iş seyahati|seyahat alıcı|business travel|sözleşme müzakere|rezervasyon araç/, 'canta', 'Kurumsal seyahat'],
  [/acente|çevrimiçi seyahat/, 'kure', 'Acente ve OTA'],
  [/one order|sipariş|hizmet teslim/, 'siparis', 'Sipariş'],
  [/ndc|parçalı içerik/, 'kod', 'NDC'],
  [/hibrit/, 'ag', 'Hibrit dağıtım'],
  [/gds|xml|edifact|mesaj/, 'terminal', 'GDS ve mesajlaşma'],
  [/kod paylaş|interline|aktarma|havayolları arası/, 'rota', 'Kod paylaşımı'],
  [/ücret|güzergâh|trafik konferans|fiyatlandırma terim/, 'bilet', 'Ücretler'],
  [/envanter|rbd|rezervasyon sınıf/, 'koltuk', 'Envanter'],
  [/ek hizmet|ek ürün|uçuşa bağlı|konfor|üst satış|uçuş dışı|tedarikçi ortaklık/, 'bavul', 'Ek hizmetler'],
  [/sadakat/, 'yildiz', 'Sadakat'],
  [/tüketiciyi koruma|montreal|yasa|dava|düzenleyici|gizli anlaşma|kumarhane|gizli ücret/, 'terazi', 'Düzenleme'],
  [/haydut/, 'deney', 'Deney'],
  [/sahiplik|kaygı|güven|psikoloji|deneyim/, 'dusunce', 'Yolcu psikolojisi'],
  [/fiyat|esneklik|yem /, 'fiyat', 'Fiyat'],
  [/teklif|ürün katalog/, 'teklif', 'Teklif'],
  [/segmentasyon|sepet|müşteri|tercih|kişiselleştir|iş ve tatil/, 'kisi', 'Müşteri'],
  [/performans gösterge|verisinden|ölçme/, 'grafik', 'Ölçüm'],
  [/talep|gelir yönetim|indirim kontrol/, 'egri', 'Gelir yönetimi'],
  [/dijital|uygulama|kullanıcı deneyim/, 'telefon', 'Dijital'],
  [/organizasyon|organ/, 'org', 'Organizasyon'],
  [/ortaklık/, 'ortak', 'Ortaklıklar'],
  [/pazarlama|dönüşüm/, 'huni', 'Pazarlama'],
  [/rekabet/, 'rekabet', 'Rekabet'],
  [/köken|ilk yıllar/, 'saat', 'Tarihçe'],
  [/gelecek|sonrası|vizyon/, 'pusula', 'Gelecek'],
];

export function konuBul(baslik: string): { ikon: Konu; ad: string } {
  const t = baslik.toLocaleLowerCase('tr');
  for (const [re, ikon, ad] of KURALLAR) if (re.test(t)) return { ikon, ad };
  return { ikon: 'ucak', ad: 'Havayolu perakendeciliği' };
}

/** Türkçe teknik metin için dakikada ~180 kelime. */
export const okumaDakika = (c: InteractiveChapter) =>
  Math.max(1, Math.round(c.sections.reduce((n, s) => n + s.text.split(/\s+/).length, 0) / 180));

/** Aynı adlı bölümleri ayırmak için ilk asıl alt başlık ("Giriş"ler atlanır). */
export function ayirici(c: InteractiveChapter) {
  const temiz = (t: string) => t.replace(/\*/g, '').replace(/^\s*[\d.]+\s*/, '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const aday = c.sections.map(s => temiz(s.title)).find(t => !/^(giriş|özet|sonuç|kapanış|bölüm özeti)/i.test(t)) ?? temiz(c.sections[0].title);
  // Kesmiyoruz: iki noktadan önceki kısım zaten kısa bir ad. Kaynak başlıklar
  // İngilizce gibi her kelimesi büyük; Türkçe cümle düzenine çeviriyoruz,
  // tamamı büyük kısaltmalar (RBD, EMSR) olduğu gibi kalıyor.
  return aday.split(/[:–—]/)[0].trim().split(' ')
    .map((w, i) => i && /^\p{Lu}\p{Ll}/u.test(w) ? w.toLocaleLowerCase('tr') : w).join(' ');
}
