/**
 * Kitap metnindeki elle çizilmiş ASCII şemaların yerine geçen gerçek şemalar.
 * NotebookLM bunları eşit aralıklı yazı varsayarak çiziyor; sayfada hizaları
 * kayıyor, oklar ve kutu çizgileri anlamsız karakter yığınına dönüyor.
 *
 * Her kayıt bir bölümün alt başlığında `bas` geçen satırdan `son` geçen satıra
 * kadar olan aralığı siler, yerine şemayı koyar. Satır bulunamazsa build durur
 * (lib/rapor-metni.ts). Çizim: components/kitap/Sema.astro.
 */

type Kutu = { ad: string; alt?: string };
type Adim = Kutu & { notlar?: string[]; ok?: string };
type Dal = Kutu & { maddeler?: string[]; adimlar?: Adim[] };

export type Sema = { bas: string; son: string; aciklama: string } & (
  | { tur: 'tablo'; baslik?: string; basliklar: string[]; satirlar: string[][]; vurgu?: number }
  | { tur: 'akis'; baslik?: string; adimlar: Adim[] }
  | { tur: 'dal'; kok?: Kutu; dallar: Dal[]; not?: string }
  | { tur: 'donusum'; sol: { baslik: string; ogeler: Kutu[] }; sag: { baslik: string; ogeler: Kutu[] } }
  | { tur: 'spektrum'; baslik: string; sol: Kutu & { sonuc: string }; sag: Kutu & { sonuc: string } }
  | { tur: 'veblen' }
  | { tur: 'not'; baslik: string; metin: string }
  | { tur: 'yok' }
);

type Kayit = { bolum: string; alt: string } & Sema;

const KAYITLAR: Record<string, Kayit[]> = {
  'airline-offers-orders': [
    {
      bolum: 'c042', alt: 'konu-4', bas: 'Overbooking Limitleri ve Belirsizlik İlişkisi', son: '[Normal Dağılım]',
      tur: 'tablo', aciklama: 'Üç overbooking modelinin varyans varsayımı ve ürettiği limit.',
      baslik: 'Overbooking limiti ve belirsizlik',
      basliklar: ['Model', 'Varyans varsayımı', 'Sonuç'],
      satirlar: [
        ['Deterministik', 'Sıfır', 'Aşırı agresif, örnekte 116 bilet'],
        ['Binom', 'Düşük', 'Riskli aşırı satış'],
        ['Normal dağılım', 'Hesaba katılıyor', 'Güvenli denge, örnekte 107 bilet'],
      ],
      vurgu: 2,
    },
    {
      bolum: 'c049', alt: 'konu-5', bas: 'Uçuş Bacağı (Leg): AUS-DFW', son: '| 82 ',
      tur: 'tablo', aciklama: 'AUS-DFW 100 sefer için koltuk sayısına göre teklif fiyatı vektörü.',
      baslik: 'AUS-DFW · Uçuş 100',
      basliklar: ['Yapılan rezervasyon (koltuk)', 'Teklif fiyatı'],
      satirlar: [['…', '…'], ['80', '$160'], ['81', '$163'], ['82', '$168'], ['…', '…']],
    },
    {
      bolum: 'c066', alt: 'konu-12', bas: 'TALEP KALDIRAÇLARI (DEMAND LEVERS)', son: 'Kanat Ucu (Wing-Tip) Operasyon İptali',
      tur: 'dal', aciklama: 'Gelir yönetiminin iki kaldıraç grubu: talep ve kapasite.',
      dallar: [
        { ad: 'Talep kaldıraçları', alt: 'Demand levers', maddeler: ['Envanter sınıflarının dinamik açılıp kapanması', 'Anlık fiyat promosyonları ve hedefli pazarlama kampanyaları'] },
        { ad: 'Kapasite kaldıraçları', alt: 'Capacity levers', maddeler: ['Uçuşa birkaç hafta kala talebe göre uçak tipi değişimi (capacity switching)', 'Kanat ucu (wing-tip) operasyon iptali ve uçuş birleştirme'] },
      ],
    },
    {
      bolum: 'c069', alt: 'konu-1', bas: 'SÜREKLİ TALEP YÖNETİMİ', son: 've İzleme (Real-Time Forecast)',
      tur: 'dal', aciklama: 'Sürekli talep yönetimi çerçevesinin iki ayağı.',
      kok: { ad: 'Sürekli talep yönetimi', alt: 'Continuous demand management' },
      dallar: [
        { ad: 'Gerçek zamanlı talep tahmini ve izleme', alt: 'Real-time forecast' },
        { ad: 'Otomatik yapay zekâ ajanı mimarisi', alt: 'Planla, karar ver, eyleme geç' },
      ],
    },
    {
      bolum: 'c069', alt: 'konu-6', bas: '┌────', son: 'modellerde Veri Seyrekliği',
      tur: 'dal', aciklama: 'Satılabilir paket sayısı ile tanımlanan mikro-segment sayısı arasındaki fark.',
      kok: { ad: 'Aşırı mikro-segmentasyon paradoksu' },
      dallar: [
        { ad: '1.023 paket', alt: '10 yardımcı üründen fiziksel olarak sunulabilecek paket sayısı' },
        { ad: '10.000+ segment', alt: 'Tanımlanan mikro-segment sayısı' },
      ],
      not: 'Sunulabilecek paketten fazla segment tanımlamak modellerde veri seyrekliği ve yüksek oynaklık yaratıyor.',
    },
    {
      bolum: 'c069', alt: 'konu-8', bas: 'ÜRETKEN YAPAY ZEKÂ (GenAI)', son: 'oluşturmak için kullanılır.',
      tur: 'dal', aciklama: 'Üretken yapay zekâyı oluşturan iki teknoloji.',
      kok: { ad: 'Üretken yapay zekâ', alt: 'GenAI' },
      dallar: [
        { ad: 'Derin öğrenme', alt: 'Büyük veriyi analiz eder, içindeki karmaşık örüntüleri tanımlar.' },
        { ad: 'Doğal dil işleme', alt: 'Bağlamı anlar, insan benzeri yanıt üretir.' },
      ],
    },
    {
      bolum: 'c075', alt: 'konu-2', bas: 'Fiyat (P)', son: 'Q1   Q2',
      tur: 'veblen', aciklama: 'Veblen etkisinde talep eğrisi yukarı eğimli: fiyat P1den P2ye çıkınca talep Q1den Q2ye artıyor.',
    },
    {
      bolum: 'c075', alt: 'konu-9', bas: 'Talep Esneklik Spektrumu', son: 'Sınırlı Talep Kaybı',
      tur: 'spektrum', aciklama: 'Kısa mesafede talep fiyata çok, uzun mesafede az duyarlı.',
      baslik: 'Talep esnekliği',
      sol: { ad: 'Kısa mesafe', alt: 'Yüksek ikame, yüksek esneklik', sonuc: 'Fiyat artınca talep keskin düşer' },
      sag: { ad: 'Uzun mesafe', alt: 'Düşük ikame, düşük esneklik', sonuc: 'Fiyat artınca talep sınırlı kaybedilir' },
    },
    {
      bolum: 'c076', alt: 'konu-9', bas: '[Beyan Edilen Tercihler', son: '[Ortaya Çıkan Tercihler',
      tur: 'akis', aciklama: 'Beyan edilen tercihlerden başlangıç hipotezine, oradan canlı pazar doğrulamasına.',
      adimlar: [
        { ad: 'Başlangıç hipotezleri', alt: 'Beyan edilen tercihler: CBC ve HB modelleri' },
        { ad: 'Canlı pazar doğrulaması', alt: 'Ortaya çıkan tercihler, çok kollu haydut motoru' },
      ],
    },
    {
      bolum: 'c089', alt: 'konu-2', bas: '[Fare Rules', son: '[Optional Services',
      tur: 'akis', aciklama: 'Ücret kuralından markalı ücrete, oradan opsiyonel hizmetlere.',
      adimlar: [
        { ad: 'Ücret kuralları', alt: 'Fare rules, en ayrıntılı kural verisi' },
        { ad: 'Markalı ücretler', alt: 'Branded fares eşleşmeleri' },
        { ad: 'Opsiyonel hizmetler', alt: 'Optional services, yan hizmetler' },
      ],
    },
    {
      bolum: 'c147', alt: 'konu-8', bas: '[ GELENEKSEL GDS MODELİ ]', son: 'Seyahat Acentesi                        Seyahat Acentesi',
      tur: 'dal', aciklama: 'GDS modeli ile NDC toplayıcı modelinde havayolundan acenteye para akışı.',
      dallar: [
        { ad: 'Geleneksel GDS modeli', adimlar: [
          { ad: 'Havayolu', ok: 'Segment başına yüksek ücret' },
          { ad: 'GDS platformu', ok: 'Komisyon, teşvik' },
          { ad: 'Seyahat acentesi' },
        ] },
        { ad: 'NDC toplayıcı modeli', adimlar: [
          { ad: 'Havayolu', ok: 'Doğrudan NDC API' },
          { ad: 'NDC toplayıcısı', ok: 'Rezervasyon başına $0,75 – $1,50' },
          { ad: 'Seyahat acentesi' },
        ] },
      ],
    },
    {
      bolum: 'c167', alt: 'konu-6', bas: 'ÖNEMLİ STRATEJİK NOT', son: 'dinamik fiyatlar OTA',
      tur: 'not', aciklama: 'Nitelik tabanlı fiyatlandırma yalnızca doğrudan kanalda çalışıyor.',
      baslik: 'Doğrudan kanal ve ARI sınırı',
      metin: "Nitelik tabanlı fiyatlandırmanın stratejik avantajı, seçilen oda niteliklerinin yalnızca doğrudan kanallarda onaylanabilmesi. ARI XML yapısı baskın ve baskın olmayan oda niteliklerini ve fiyatlarını OTA'lara aktaracak altyapıya sahip değil. Referans fiyattan türetilen gerçek zamanlı dinamik fiyatlar da OTA'lar tarafından kopyalanamıyor.",
    },
    {
      bolum: 'c177', alt: 'konu-8', bas: '[ Geleneksel Katı RBD Yapısı ]', son: 'Esnek, Kesintisiz ve Adil Fiyat',
      tur: 'donusum', aciklama: 'Katı RBD yapısından sürekli fiyatlandırmaya geçiş.',
      sol: { baslik: 'Katı RBD yapısı', ogeler: [{ ad: 'Ayrık harf sınıfları', alt: 'Y, B, M, H' }] },
      sag: { baslik: 'Sürekli fiyatlandırma', ogeler: [
        { ad: 'Seyahat amacı bağlamı', alt: 'Context for travel' },
        { ad: 'Gerçek zamanlı rezervasyon hızı ve pazar talebi' },
        { ad: 'Esnek, kesintisiz ve adil fiyat' },
      ] },
    },
    // Hemen üstündeki tablo aynı birleşmeleri zaten sıralıyor.
    { bolum: 'c182', alt: 'konu-4', bas: 'Havayolu Birleşmeleri Kronolojisi', son: '[2024] Alaska / Hawaiian', tur: 'yok', aciklama: '' },
    {
      bolum: 'c232', alt: 'konu-5', bas: '[ Gelişmiş YZ Ajanı', son: '[ Çekirdek Havayolu/Otel Sistemleri',
      tur: 'akis', aciklama: 'Yapay zekâ ajanından MCP katmanına, oradan çekirdek sistemlere.',
      adimlar: [
        { ad: 'Yapay zekâ ajanı', alt: 'Yeni satış noktası (POS)' },
        { ad: 'MCP sunucusu ve çekirdek yapay zekâ platformu' },
        { ad: 'Havayolu ve otelin çekirdek sistemleri' },
      ],
    },
    {
      bolum: 'c232', alt: 'konu-7', bas: 'Dönüşen Seyahat Değer Zinciri', son: 'Destinasyon Etkinlik Sağlayıcıları',
      tur: 'dal', aciklama: 'Ajanlar değer zincirinde doğrudan tedarikçileri güçlendiriyor, aracıları sıkıştırıyor.',
      kok: { ad: 'Dönüşen seyahat değer zinciri' },
      dallar: [
        { ad: 'Kazananlar', alt: 'Doğrudan tedarikçiler', maddeler: ['Havayolları (FSC ve LCC)', 'Otel zincirleri ve konaklama', 'Araç kiralama ve kruvaziyer', 'Destinasyon etkinlik sağlayıcıları'] },
        { ad: 'Baskı altındakiler', alt: 'Aracılar', maddeler: ["GDS'ler (Amadeus, Sabre)", "OTA'lar (Expedia, Booking)", 'Metasearch motorları', "Geleneksel mimarideki TMC'ler"] },
      ],
    },
    {
      bolum: 'c237', alt: 'konu-3', bas: '[Kullanıcı / AI Ajanı]', son: 'Komisyon / Yönlendirme Ücreti',
      tur: 'akis', aciklama: 'Kullanıcıdan toplayıcı MCP sunucusuna, oradan havayolu MCP sunucusuna giden istek.',
      adimlar: [
        { ad: 'Kullanıcı ya da yapay zekâ ajanı' },
        { ad: 'GDS ya da toplayıcı MCP sunucusu', notlar: ['Sponsorlu teklif yerleştirme', 'Komisyon ya da yönlendirme ücreti'], ok: 'Nitelikli yönlendirme ve bağlam' },
        { ad: 'Havayolu MCP sunucusu', notlar: ['İç sistemler: fiyat, envanter', 'Doğrudan rezervasyon ve paket'] },
      ],
    },
    {
      bolum: 'c241', alt: 'konu-11', bas: 'ESKİ YAPI (Ayrık Kayıtlar)', son: '| EMD (Ek Hizmet/Harç Kaydı)',
      tur: 'donusum', aciklama: 'PNR, e-bilet ve EMD tek bir siparişte birleşiyor.',
      sol: { baslik: 'Eski yapı: ayrı kayıtlar', ogeler: [{ ad: 'PNR', alt: 'Rezervasyon kaydı' }, { ad: 'E-bilet', alt: 'Biletleme kaydı' }, { ad: 'EMD', alt: 'Ek hizmet ve harç kaydı' }] },
      sag: { baslik: 'Yeni yapı: tek kayıt', ogeler: [{ ad: 'Sipariş (Order)', alt: 'Bütün hizmet ve veriler tek kayıtta' }] },
    },
  ],
};

export function semalar(kitap: string, bolum: string, alt: string): Sema[] {
  return (KAYITLAR[kitap] ?? []).filter(k => k.bolum === bolum && k.alt === alt);
}
