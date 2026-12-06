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
  F06: m => {
    const varyant = v(m, [
      [/yaşam|OOSD|ifa|teklif sipariş|PGTL|Super Order|Settle|OCN|Notification|Shop, Order|kalem bazında ödeme ve|IROPS|kuyruğ/i, 'yasam'],
      [/zorunlu PNR|PNR kaydı/i, 'pnr'],
      [/bilet numarası|kupon sınırı|Birleşik bilet/i, 'kupon'],
      [/EMD-A ve EMD-S|RFIC|S5\/S6|ASVC|düzenleme akışı/i, 'emd'],
      [/ödeme|ödeyen|MCO/i, 'odeme'],
      [/görünürlü|sahipliği|PCC/i, 'gorunurluk'],
    ], '');
    return varyant ? { etiket: 'c-siparis', ayar: { varyant } } : { etiket: 'c-order-kayitlari' };
  },
  F14: m => ({ etiket: 'c-mesaj-akisi', ayar: { varyant: v(m, [[/TTY|EDIFACT, XML|XML'in|EDIFACT ile XML|AIRIMP|Type B|bayt|boyut/i, 'bicim'], [/kanal|aggregator|direct connect|katman|aracısız|aracı atlama|uzun kuyruk|payının|sertifikalı|POS|Dört rezervasyon/i, 'kanal']], 'akis') } }),
  F15: m => ({ etiket: 'c-codeshare', ayar: { varyant: v(m, [[/block|free sale/i, 'blok'], [/Interline ve codeshare|sanal interline|Operatör ve pazarlamacı|JV/i, 'roller']], 'avs') } }),
  F16: m => ({ etiket: 'c-para-akisi', ayar: { varyant: v(m, [[/prorat|paylaştır|bölü|Prorate/i, 'prorate'], [/BSP|takas|mahsup|ICH|clearing|mutabakat|Interline bilet/i, 'bsp']], 'mor') } }),
  F20: m => ({ etiket: 'c-ucret-kurali', ayar: { varyant: v(m, [
    [/stopover|mola/i, 'mola'],
    [/değişiklik|24 saat|waiver|Cat 31|iade/i, 'degisim'],
    [/fare basis|KL14/i, 'fbc'],
    [/MPM|TPM|circuity|rota haritası|HIP|routing|dolambaç|Open jaw mil/i, 'rota'],
    [/RT, circle|tek yön|end-on-end|ARNK|dünya turu|open jaw|yolculuk tip/i, 'yolculuk'],
    [/kombinasyon|patlama|budama|sıra dışı/i, 'patlama'],
    [/dosyalama|iletim saat|ATPCO-GDS/i, 'dosyalama'],
    [/bileşen|katman|YQ|vergi|toplam fiyat|satış ekranına|Satış ücreti|surcharge|constructed/i, 'katman'],
  ], 'kural') } }),
  F22: m => ({ etiket: 'c-raf', ayar: { varyant: /kanal|FCA|POS|çekilmesi|parite|alıcı seçildikçe|tie-goes|kapsam|içerik açığı|parçalanma/i.test(m) ? 'kanal' : 'raf' } }),
  F23: m => ({ etiket: 'c-onbellek', ayar: { varyant: v(m, [[/takvim|lead price|tema ve bütçe|LOS/i, 'takvim'], [/huni|kombinasyon|permütasyon|parametre|bacak bazlı/i, 'huni'], [/look-to-book|ajan|TPS|keşif|MCP/i, 'l2b']], 'ttl') } }),
  F24: m => ({ etiket: 'c-kanal-maliyeti', ayar: { varyant: v(m, [[/payı|oranı|LATAM/i, 'pay'], [/teşvik|gelir yığını|segment geliri|agregatör ücreti/i, 'tesvik']], 'sira') } }),
  F13: m => ({ etiket: 'c-haydut', ayar: { varyant: v(m, [
    [/bağlam|segment|soğuk başlangıç|kazanan teklif/i, 'baglam'],
    [/fiyat|20\$|indirim|basamak/i, 'fiyat'],
    [/değişen|ε=0|ε = 0/i, 'degisen'],
    [/epsilon|UCB|Thompson|pişmanlık|naive|keşif|algoritma|takviyeli|öncül|sıcak|Bayes/i, 'algoritma'],
  ], 'ab') } }),
  F18: m => ({ etiket: 'c-tuzak', ayar: { varyant: v(m, [
    [/yem|decoy|tersinme/i, 'yem'],
    [/çıpa|çapala|çark/i, 'cipa'],
    [/damla/i, 'damla'],
    [/S eğrisi|kupa|katsayı|miyopik|WTA/i, 'egri'],
  ], 'cerceve') } }),
  F19: m => ({ etiket: 'c-paket', ayar: { varyant: v(m, [
    [/2\^n|patlama|atomik|31 paket/i, 'patlama'],
    [/ULCC|LCC|unbundling|bagajlı ve bagajsız|bagaj ücreti/i, 'ulcc'],
  ], 'sepet') } }),
  F21: m => ({ etiket: 'c-baglam', ayar: { varyant: v(m, [
    [/%50|yılda bir|seyrek uçan|yoğunlaş/i, 'yogunluk'],
    [/sırala|puanlama|zaman dilimi/i, 'sirala'],
  ], 'arama') } }),
  F28: m => ({ etiket: 'c-koltuk-haritasi', ayar: { varyant: v(m, [
    [/kademeli|satılan adede|komşu koltuk/i, 'kademe'],
    [/PRS|senkron/i, 'prs'],
    [/uçak değiş/i, 'degisim'],
    [/pencer/i, 'pencere'],
    [/koltuk odaklı|yan yana boş/i, 'ara'],
    [/açık oturma/i, 'acik'],
  ], 'harita') } }),
  F25: m => ({ etiket: 'c-talep', ayar: { varyant: v(m, [
    [/Gamma/i, 'gamma'],
    [/Bayes|segment sayısı/i, 'buzulme'],
    [/hisset|doğruluğu ve gelir/i, 'sok'],
    [/sansür|unconstrain|EM algoritma|kısıtlanmamış/i, 'sansur'],
    [/iş ve tatil|zamanlama|okuma ve optimizasyon|NHPP/i, 'dalga'],
  ], 'spill') } }),
  F26: m => ({ etiket: 'c-secim', ayar: { varyant: /upsell|recapture|spill|nereye gider|NSR/i.test(m) && !/MNL|IIA/i.test(m) ? 'kapanis' : 'logit' } }),
  F27: m => /yan gelir payı/i.test(m) ? null : /OLAP/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'olap' } } : ({ etiket: 'c-kpi', ayar: { varyant: v(m, [
    [/bacak doluluğu|sistem doluluğu/i, 'lf'],
    [/ısı haritası|kök neden/i, 'isi'],
    [/kaldıra[cç]/i, 'kaldirac'],
    [/doluluk ve yield|yield ve toplam|tepe|dolu birim|daire/i, 'tepe'],
  ], 'panel') } }),
  F29: m => /rüzgâr/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'ruzgar' } } : /ufku/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'ufuk' } } : /SSM/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'ssm' } } : ({ etiket: 'c-ag', ayar: { varyant: v(m, [
    [/banka|depeaking/i, 'banka'],
    [/ağ etki/i, 'etki'],
    [/D3|wing-tip/i, 'd3'],
    [/QSI|kalkış saati/i, 'qsi'],
    [/zincir|NP-zor|mürettebat/i, 'zincir'],
  ], 'hub') } }),
  F30: m => /bütçe ölçeği/i.test(m) ? null : /rota sırası/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'kombinasyon', formul: 'rota' } } : /split stay|kombinasyon sayısı/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'kombinasyon', formul: 'otel' } } : ({ etiket: 'c-otel', ayar: { varyant: v(m, [
    [/allotment|cut-off/i, 'allotment'],
    [/nitelik|özellik bazlı|oda yapılandırıcı/i, 'oda'],
    [/brandjack|otel adı arama|sponsorlu|açık artırma/i, 'huni'],
    [/doğrudan rezervasyon|kanal karması|doğrudan pay/i, 'karma'],
  ], 'selale') } }),
  F31: m => ({ etiket: 'c-ajan', ayar: { varyant: v(m, [
    [/bileşik|zincirleme hata/i, 'bilesik'],
    [/guardrail|korkuluk|çapraz doğrulama|emniyet|kimlik ve yetki|vekâlet/i, 'korkuluk'],
    [/tek tek entegrasyon|evrensel çevirmen|birkaç havayolu/i, 'entegrasyon'],
    [/otonomi/i, 'merdiven'],
    [/fayda/i, 'fayda'],
  ], 'akis') } }),
  F32: m => /minimax/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'minimax' } } : /Q-tablosu/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'qtablo' } } : /karşı olgusal/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'karsiolgu' } } : /geri yayılım/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'geriyayilim' } } : /gradyan artırma/i.test(m) ? { etiket: 'c-tekil', ayar: { varyant: 'artirma' } } : ({ etiket: 'c-ml', ayar: { varyant: v(m, [
    [/XOR/i, 'xor'],
    [/perceptron|SVM/i, 'ayir'],
    [/MSE/i, 'hata'],
    [/dengesiz/i, 'dengesiz'],
    [/dikkat/i, 'dikkat'],
    [/kaybolan gradyan/i, 'gradyan'],
    [/karar ağacı/i, 'agac'],
    [/SHAP/i, 'shap'],
    [/orman/i, 'orman'],
  ], 'ayir') } }),
  F34: m => {
    const K = [
      [/vergi farkı|FET/i, { varyant: 'vergi' }],
      [/sürüm x sağlayıcı/i, { varyant: 'kombinasyon', formul: 'surum' }],
      [/sürümleri ve adaptör|uyumluluk matrisi/i, { varyant: 'kombinasyon', formul: 'adaptor' }],
      [/ağ matrisi/i, { varyant: 'kombinasyon', formul: 'matris' }],
      [/kübit/i, { varyant: 'kombinasyon', formul: 'kubit' }],
      [/QUBO/i, { varyant: 'kombinasyon', formul: 'qubo' }],
      [/MPP|Hadoop/i, { varyant: 'paralel' }],
      [/MIDT kör/i, { varyant: 'gorunurluk', konu: 'midt' }],
      [/duty of care|doğrudan rezervasyon görünürlüğü/i, { varyant: 'gorunurluk', konu: 'duty' }],
      [/sıfır tıklama|kısır döngü/i, { varyant: 'gorunurluk', konu: 'sifir' }],
      [/güzergâh kırpma/i, { varyant: 'kirpma' }],
      [/örneklem/i, { varyant: 'orneklem' }],
      [/batch ve streaming/i, { varyant: 'etl' }],
      [/cüzdan payı/i, { varyant: 'cuzdan' }],
      [/RFMVT/i, { varyant: 'rfm' }],
      [/clumpiness/i, { varyant: 'clump' }],
      [/DOT iade/i, { varyant: 'iade' }],
      [/AB 261|tazminat/i, { varyant: 'tazminat' }],
      [/non-IATA|biletsiz/i, { varyant: 'biletyolu' }],
      [/segment bazlı upgrade/i, { varyant: 'upgrade' }],
      [/Price Freeze/i, { varyant: 'freeze' }],
      [/al-bekle|al mı bekle/i, { varyant: 'albekle' }],
      [/CFAR|herhangi bir sebeple/i, { varyant: 'cfar' }],
      [/tahmin hatasının maliyeti/i, { varyant: 'isabet' }],
      [/cancel-rebook|fiyat takibi/i, { varyant: 'rebook' }],
      [/sigortası limiti/i, { varyant: 'sigorta' }],
      [/mil ihracı|ertelenmiş gelir|banka mil fiyatı/i, { varyant: 'mil' }],
      [/ödül tablosu/i, { varyant: 'odul' }],
      [/sadakat puanı|kabin ve harcama/i, { varyant: 'puan' }],
      [/ortak markalı kart/i, { varyant: 'kartgelir' }],
      [/Flight Id/i, { varyant: 'flightid' }],
      [/support, confidence/i, { varyant: 'lift' }],
      [/apriori/i, { varyant: 'apriori' }],
      [/seyahat grafiği|çıkarılan kenar|GDPR/i, { varyant: 'graf' }],
      [/özne-ilişki/i, { varyant: 'uclu' }],
      [/revenue integrity/i, { varyant: 'integrity' }],
      [/CUTE/i, { varyant: 'cute' }],
      [/hold ve anında/i, { varyant: 'hold' }],
      [/dijital cüzdan|seçici|evrensel profil ve izinli|kimlik modelleri/i, { varyant: 'paylasim' }],
      [/sesli robot/i, { varyant: 'robot' }],
      [/harcama eşiği|pazar payı taahhüdü/i, { varyant: 'esik' }],
      [/anket yanlılığı/i, { varyant: 'anket' }],
      [/MRZ/i, { varyant: 'mrz' }],
      [/kamçı/i, { varyant: 'kamci' }],
      [/huni daralması/i, { varyant: 'huni' }],
      [/kazanma ve elde tutma/i, { varyant: 'edinme' }],
      [/TMC ücret/i, { varyant: 'tmc' }],
      [/blokzincir/i, { varyant: 'blok' }],
      [/eVTOL/i, { varyant: 'evtol' }],
    ];
    for (const [re, ayar] of K) if (re.test(m)) return { etiket: 'c-tekil', ayar };
    return null;
  },
  F33: m => ({ etiket: 'c-odeme', ayar: { varyant: v(m, [[/token/i, 'token'], [/sanal kredi|CVV/i, 'sanal'], [/pazar yeri/i, 'pazar']], 'akis') } }),
};
