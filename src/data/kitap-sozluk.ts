/**
 * Havayolu Perakendeciliği terim sözlüğü.
 *
 * Tanımları kitabın kullandığı anlamla elle yazdık; kitap JSON'u içe aktarmada
 * baştan üretildiği için burada duruyor. `desen` metinde aranan biçimler:
 * büyük harfli kısaltmalar harfi harfine, diğerleri büyük/küçük harf ayırmadan
 * ve kelimenin başından aranıyor (Türkçe ekler serbest: "NDC'nin", "overbooking'i").
 * Bölüm sayfasında her terim yalnızca ilk geçtiği yerde işaretleniyor.
 */
export type Terim = {
  id: string;
  ad: string;
  /** Kısaltmanın açılımı ya da İngilizce karşılığı. */
  acilim?: string;
  tanim: string;
  desen: string[];
};

const T = (id: string, ad: string, acilim: string | undefined, tanim: string, ...desen: string[]): Terim =>
  ({ id, ad, acilim, tanim, desen: desen.length ? desen : [ad] });

export const SOZLUK: Terim[] = [
  // Dağıtım ve standartlar
  T('ndc', 'NDC', 'New Distribution Capability', 'IATA\'nın XML tabanlı dağıtım standardı. Havayolunun teklifi kendisi kurup acenteye API ile göndermesini sağlıyor; fiyat ve paket artık GDS\'te değil havayolunda oluşuyor.'),
  T('gds', 'GDS', 'Global Distribution System', 'Amadeus, Sabre ve Travelport gibi küresel dağıtım sistemleri. Havayollarının uçuş, ücret ve müsaitlik verisini toplayıp acentelere tek ekranda sunuyorlar.'),
  T('one-order', 'ONE Order', undefined, 'IATA\'nın PNR, e-bilet ve EMD\'yi tek bir sipariş kaydında birleştiren standardı. Yolcunun aldığı her şey tek siparişte kalem kalem duruyor.', 'ONE Order'),
  T('edifact', 'EDIFACT', 'Electronic Data Interchange for Administration, Commerce and Transport', 'GDS döneminin metin tabanlı mesaj standardı. Sabit alanlı ve kısa, ama zengin içerik ve görsel taşıyamıyor.'),
  T('iata', 'IATA', 'International Air Transport Association', 'Uluslararası Hava Taşımacılığı Birliği. NDC, ONE Order ve BSP gibi standartları ve takas sistemlerini yönetiyor.'),
  T('atpco', 'ATPCO', 'Airline Tariff Publishing Company', 'Havayollarının ücretlerini ve ücret kurallarını dosyaladığı ortak yayın kuruluşu. GDS\'ler fiyatı buradaki veriden hesaplıyor.'),
  T('crs', 'CRS', 'Computer Reservation System', 'Havayolunun kendi rezervasyon sistemi. Envanteri ve rezervasyon kayıtlarını tutuyor; GDS\'lerin atası.'),
  T('pss', 'PSS', 'Passenger Service System', 'Havayolunun rezervasyon, envanter ve kalkış kontrolünü kapsayan ana yolcu hizmet sistemi.'),
  T('dcs', 'DCS', 'Departure Control System', 'Check-in, koltuk ataması, biniş ve uçağın yük dengesini yöneten kalkış kontrol sistemi.'),
  T('pnr', 'PNR', 'Passenger Name Record', 'Rezervasyon kaydı. Yolcunun adı, uçuşları, iletişim bilgisi ve özel istekleri burada; bilet ise ayrı bir belge.'),
  T('emd', 'EMD', 'Electronic Miscellaneous Document', 'Bagaj, koltuk, ceza gibi biletin dışındaki ödemeleri belgeleyen elektronik belge. EMD-A bir uçuş kuponuna bağlı, EMD-S bağımsız.', 'EMD'),
  T('e-bilet', 'E-bilet', 'Electronic ticket', 'Uçuş hakkını belgeleyen elektronik bilet. Her uçuş için bir kupon taşıyor ve PNR\'den ayrı tutuluyor.', 'e-bilet', 'e-ticket'),
  T('mco', 'MCO', 'Miscellaneous Charges Order', 'EMD\'den önce bilet dışı ödemeler için kullanılan kâğıt ya da elektronik belge.'),
  T('rbd', 'RBD', 'Reservation Booking Designator', 'Rezervasyon sınıfı kodu: Y, B, M gibi tek harf. Her harf bir fiyat seviyesine ve envanter kotasına karşılık geliyor; alfabe 26 harfle sınırlı.'),
  T('fare-basis', 'Fare basis', 'Ücret esası kodu', 'Bir ücretin kurallarını ve sınıfını tanımlayan kod. Biletin hangi ücretle ve hangi koşullarla satıldığını söylüyor.', 'fare basis', 'ücret esası'),
  T('ucret-dosyalama', 'Ücret dosyalama', 'Fare filing', 'Havayolunun ücretlerini ve kurallarını ATPCO\'ya göndermesi. Dosyalanan ücretler sabit fiyat basamakları halinde dağıtılıyor.', 'ücret dosyala', 'dosyalanan ücret', 'fare filing'),
  T('o-d', 'O&D', 'Origin and Destination', 'Yolcunun gerçek başlangıç ve varış noktası. Aktarmalı yolculuğu bacak bacak değil uçtan uca değerlendirmeyi sağlıyor.', 'O&D'),
  T('bacak-segment', 'Bacak ve segment', 'Leg / segment', 'Bacak tek bir kalkış ile iniş arası; segment aynı uçuş numarasıyla yapılan, birden fazla bacak içerebilen yolculuk parçası.', 'bacak/segment', 'leg/segment'),
  T('codeshare', 'Kod paylaşımı', 'Codeshare', 'Bir havayolunun başka bir havayolunun işlettiği uçuşu kendi uçuş numarasıyla satması.', 'kod paylaşım', 'codeshare'),
  T('interline', 'Interline', 'Havayolları arası biletleme', 'Farklı havayollarının uçuşlarının tek bilette birleştirilmesi; ücret ve gelir taşıyıcılar arasında paylaşılıyor.', 'interline'),
  T('sanal-aktarma', 'Sanal aktarma', 'Virtual interlining', 'Aralarında anlaşma olmayan havayollarının uçuşlarını bir aracının tek yolculuk olarak birleştirip satması.', 'virtual interlin', 'sanal aktarma'),
  T('stopover', 'Stopover', 'Ara durak', 'Aktarma noktasında 24 saatten uzun kalış. Bazı havayolları bunu ek ücretle ya da teşvik olarak sunuyor.', 'stopover'),
  T('ota', 'OTA', 'Online Travel Agency', 'Expedia, Booking.com gibi çevrimiçi seyahat acenteleri.'),
  T('tmc', 'TMC', 'Travel Management Company', 'Şirketlerin iş seyahatlerini yöneten kurumsal seyahat acentesi.'),
  T('aggregator', 'İçerik toplayıcı', 'NDC aggregator', 'Birden fazla havayolunun NDC bağlantısını tek noktada toplayıp acentelere sunan aracı.', 'aggregator', 'içerik toplayıcı'),
  T('direct-connect', 'Doğrudan bağlantı', 'Direct connect', 'Acentenin GDS\'i atlayıp havayoluna doğrudan bağlanması.', 'direct connect', 'doğrudan bağlantı'),
  T('tam-icerik', 'Tam içerik', 'Full content', 'GDS sözleşmelerinde havayolunun bütün ücretlerini GDS\'e de vermeyi taahhüt ettiği madde.', 'full content', 'tam içerik'),
  T('gds-ek-ucret', 'GDS ek ücreti', 'GDS surcharge', 'Havayolunun GDS üzerinden yapılan rezervasyonlara eklediği ücret; acenteleri NDC kanalına yönlendirmek için kullanılıyor.', 'GDS ek ücret', 'surcharge'),
  T('midt', 'MIDT', 'Marketing Information Data Tapes', 'GDS rezervasyonlarından derlenen pazar verisi; havayolları rakip satışlarını buradan görüyor.'),
  T('ari', 'ARI', 'Availability, Rates and Inventory', 'Otel dağıtımında müsaitlik, fiyat ve envanter verisi.'),
  T('xml', 'XML', 'Extensible Markup Language', 'NDC mesajlarının yazıldığı yapılandırılmış veri biçimi.'),
  T('api', 'API', 'Application Programming Interface', 'İki sistemin birbiriyle konuştuğu programlama arayüzü.'),

  // Taşıyıcı tipleri ve ödeme
  T('lcc', 'LCC', 'Low-Cost Carrier', 'Düşük maliyetli havayolu. Taban ücreti düşük tutup hizmetleri ayrı ayrı satıyor.'),
  T('ulcc', 'ULCC', 'Ultra Low-Cost Carrier', 'Ultra düşük maliyetli havayolu; LCC modelinin en uç hali.'),
  T('fsc', 'FSC', 'Full-Service Carrier', 'Tam hizmet veren geleneksel havayolu.'),
  T('bsp', 'BSP', 'Billing and Settlement Plan', 'IATA\'nın acenteler ile havayolları arasındaki satış ve ödemeleri takas eden sistemi.'),
  T('arc', 'ARC', 'Airlines Reporting Corporation', 'ABD\'de acente satışlarının takasını yapan kuruluş; BSP\'nin ABD karşılığı.'),
  T('yq-yr', 'YQ/YR', 'Taşıyıcı ek ücretleri', 'Havayolunun kendi koyduğu yakıt ve hizmet ek ücretlerinin vergi kutusu kodları.', 'YQ', 'YR'),
  T('pos', 'POS', 'Point of Sale', 'Satış noktası: biletin satıldığı ülke ya da kanal. Fiyat ve kural satış noktasına göre değişebiliyor.'),
  T('bnpl', 'BNPL', 'Buy Now, Pay Later', 'Şimdi al, sonra öde: bedeli taksitlere bölen ödeme yöntemi.'),
  T('sanal-kart', 'Sanal kart', 'Virtual card', 'Tek işlem ya da tek tedarikçi için üretilen, tutarı ve süresi sınırlı kart numarası.', 'sanal kart', 'virtual card'),

  // Gelir yönetimi
  T('gelir-yonetimi', 'Gelir yönetimi', 'Revenue management', 'Sınırlı ve bozulabilir kapasiteyi doğru müşteriye doğru zamanda doğru fiyattan satma disiplini.', 'gelir yönetim', 'revenue management'),
  T('yield', 'Getiri', 'Yield', 'Yolcu başına kilometre başına elde edilen gelir.', 'yield'),
  T('doluluk', 'Doluluk oranı', 'Load factor', 'Satılan koltukların sunulan koltuklara oranı.', 'doluluk oran', 'load factor'),
  T('rask', 'RASK', 'Revenue per Available Seat Kilometer', 'Sunulan koltuk kilometresi başına gelir; doluluk ile getiriyi tek sayıda topluyor.'),
  T('kpi', 'KPI', 'Key Performance Indicator', 'Temel performans göstergesi.'),
  T('overbooking', 'Fazla satış', 'Overbooking', 'Gelmeyecek yolcuları hesaba katıp uçağı kapasitesinden fazla satmak.', 'overbooking', 'fazla satış'),
  T('nesting', 'İç içe envanter', 'Nesting', 'Pahalı sınıfın ucuz sınıfa ayrılan koltukları da kullanabildiği envanter yapısı. Böylece yüksek ücretli yolcu boş koltuk varken geri çevrilmiyor.', 'nesting', 'iç içe'),
  T('emsr', 'EMSR', 'Expected Marginal Seat Revenue', 'Bir koltuğun beklenen marjinal gelirine bakarak sınıflara koruma seviyesi belirleyen yöntem; en yaygın biçimi EMSRb.', 'EMSR'),
  T('bid-price', 'Teklif fiyatı', 'Bid price', 'Bir koltuğun o anki fırsat maliyeti. Bu eşiğin altındaki talep reddediliyor, üstündeki kabul ediliyor.', 'bid price', 'teklif fiyatı'),
  T('spill', 'Taşan talep', 'Spill', 'Kapasite ya da sınıf kapalı olduğu için karşılanamayan talep.', 'spill'),
  T('kisitsiz-talep', 'Kısıtlanmamış talep', 'Unconstrained demand', 'Sınıflar kapanmasaydı oluşacak gerçek talep. Gözlenen rezervasyonlardan tahmin edilip geri hesaplanıyor.', 'kısıtlanmamış talep', 'unconstrain'),
  T('bagimsiz-talep', 'Bağımsız talep', 'Independent demand', 'Her fiyat sınıfının talebinin ötekilerden bağımsız olduğu varsayımı; yolcu kapalı sınıf yerine başka sınıfa kaymıyor.', 'bağımsız talep'),
  T('bagimli-talep', 'Bağımlı talep', 'Dependent demand', 'Yolcunun sunulan seçeneklere göre sınıf değiştirdiği talep modeli; fiyat seçim davranışıyla birlikte düşünülüyor.', 'bağımlı talep'),
  T('ag-optimizasyonu', 'Ağ optimizasyonu', 'Network optimization', 'Bacakları tek tek değil bütün ağ üzerinden, O&D değerine göre optimize etmek.', 'ağ optimizasyon', 'network optimization'),
  T('wtp', 'Ödeme isteği', 'Willingness to pay (WTP)', 'Bir müşterinin bir ürün için ödemeye razı olduğu en yüksek fiyat.', 'WTP', 'ödeme isteği'),
  T('fiyat-esnekligi', 'Fiyat esnekliği', 'Price elasticity', 'Fiyattaki yüzde değişime talebin yüzde kaç tepki verdiği.', 'fiyat esnekliğ', 'çapraz fiyat esnekliğ'),

  // Teklif ve perakende
  T('teklif-yonetimi', 'Teklif yönetimi', 'Offer management', 'Uçuşu, ek hizmetleri ve fiyatı her müşteri için anlık olarak bir araya getirip teklif kurma işi.', 'teklif yönetim', 'offer management'),
  T('siparis-yonetimi', 'Sipariş yönetimi', 'Order management', 'Kabul edilen teklifin ödemesini, değişikliğini ve teslimini tek sipariş kaydı üzerinden yönetmek.', 'sipariş yönetim', 'order management'),
  T('dinamik-fiyat', 'Dinamik fiyatlandırma', 'Dynamic pricing', 'Fiyatın talebe, bağlama ve müşteriye göre anlık hesaplanması.', 'dinamik fiyatlandırma', 'dynamic pricing'),
  T('surekli-fiyat', 'Sürekli fiyatlandırma', 'Continuous pricing', 'Dosyalanmış basamaklarla sınırlı kalmadan fiyatın aradaki her değeri alabilmesi.', 'sürekli fiyatlandırma', 'continuous pricing'),
  T('ek-hizmet', 'Ek hizmet', 'Ancillary', 'Bagaj, koltuk seçimi, yemek, lounge gibi biletten ayrı satılan ürün ve hizmetler.', 'ancillary', 'ek hizmet'),
  T('markali-ucret', 'Markalı ücret', 'Branded fare', 'Belirli hizmetleri paketleyip adlandırılmış ücret ailesi (Basic, Standard, Flex gibi).', 'branded fare', 'markalı ücret'),
  T('upsell', 'Üst satış', 'Upsell', 'Müşteriye seçtiğinden daha üst bir ürünü satmak.', 'upsell', 'üst satış'),
  T('cross-sell', 'Çapraz satış', 'Cross-sell', 'Ana ürünün yanına ilgili başka ürünler satmak; uçuşa otel ya da araç eklemek gibi.', 'cross-sell', 'çapraz satış'),
  T('sahiplik-etkisi', 'Sahiplik etkisi', 'Endowment effect', 'İnsanların sahip oldukları şeye, sahip olmadıklarından daha fazla değer biçmesi.', 'sahiplik etkisi', 'endowment effect'),
  T('yem-fiyat', 'Yem fiyatlandırması', 'Decoy pricing', 'Asıl seçeneği cazip göstermek için pek seçilmeyecek bir üçüncü seçenek koymak.', 'yem fiyat', 'decoy'),
  T('ab-test', 'A/B testi', 'A/B testing', 'Trafiği iki sürüme bölüp hangisinin daha iyi sonuç verdiğini ölçmek.', 'A/B test'),
  T('haydut', 'Çok kollu haydut', 'Multi-armed bandit', 'Seçenekleri denerken iyi çalışana trafiği kaydıran öğrenme yöntemi; A/B testinden daha az kayıpla öğreniyor.', 'çok kollu haydut', 'multi-armed bandit', 'MAB'),
  T('donusum', 'Dönüşüm oranı', 'Conversion rate', 'Arama ya da ziyaretlerin yüzde kaçının satışa döndüğü.', 'dönüşüm oran', 'conversion rate'),
  T('kisisellestirme', 'Kişiselleştirme', 'Personalization', 'Teklifi ve fiyatı müşterinin bağlamına ve geçmişine göre uyarlamak.', 'kişiselleştirme', 'personalization'),

  // Yapay zekâ
  T('llm', 'LLM', 'Large Language Model', 'Büyük dil modeli; metin üreten ve anlayan yapay zekâ modeli.'),
  T('nlp', 'NLP', 'Natural Language Processing', 'Doğal dil işleme.'),
  T('agentic', 'Ajan tabanlı yapay zekâ', 'Agentic AI', 'Hedef verildiğinde adımları kendi planlayıp araç kullanarak işi bitiren yapay zekâ sistemleri.', 'agentic', 'ajan tabanlı'),
  T('mcp', 'MCP', 'Model Context Protocol', 'Yapay zekâ modellerinin dış araçlara ve verilere standart biçimde bağlanmasını sağlayan protokol.'),
  T('a2a', 'A2A', 'Agent-to-Agent', 'Yapay zekâ ajanlarının birbirleriyle konuştuğu protokol.'),
  T('rag', 'RAG', 'Retrieval-Augmented Generation', 'Modelin cevap üretmeden önce ilgili belgeleri bulup onlara dayanması.'),
  T('takviyeli', 'Takviyeli öğrenme', 'Reinforcement learning', 'Bir ajanın deneme yanılmayla, ödülü en büyük yapan davranışı öğrenmesi.', 'takviyeli öğrenme', 'reinforcement learning'),
  T('bilgi-grafigi', 'Bilgi grafiği', 'Knowledge graph', 'Varlıkları ve aralarındaki ilişkileri düğüm ve kenar olarak tutan veri yapısı.', 'bilgi grafiğ', 'knowledge graph'),
  T('seo', 'SEO', 'Search Engine Optimization', 'Arama motoru optimizasyonu.'),
];

/** Bir terimin metinde aranan düzenli ifadeleri. */
export function terimDeseni(t: Terim) {
  const kac = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return t.desen.map(d => {
    const buyuk = d === d.toLocaleUpperCase('en') && /[A-Z]/.test(d);
    return new RegExp(`(?<![\\p{L}\\p{N}])${kac(d)}${buyuk ? '(?![\\p{Lu}\\p{N}])' : '\\p{L}*'}`, buyuk ? 'u' : 'iu');
  });
}
