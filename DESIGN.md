# Tasarım kuralları

Bu dosya yayınlanmıyor, repoda duruyor. Sitede yeni bir sayfa, bölüm ya da
bileşen yapılırken, ya da mevcut biri elden geçirilirken uyulacak kurallar.
Yazının kendisi için [WRITING.md](./WRITING.md), teknik sözleşme için
[AGENTS.md](./AGENTS.md) geçerli. Aynı kurallar `blog-tasarim` skill'inde de var.

Ölçü olarak iki sayfa var: **Raflar** (`/tr/shelves`) ve **Projeler**
(`/tr/projects`). Yeni bir şey yaparken önce bu ikisine bak, aynı cesarette
değilse bitmemiş say.

## 0. Fırsat varsa görseli etkileşime çevir

En baştaki kural bu. Bir görsel yaparken ya da bir sayfayı elden geçirirken
sor: bu sadece bakılan bir şey mi kalmalı, yoksa okurun eline verilebilir mi?
Uygunsa kimse istemeden yap.

- Bir oyun bülteninin başlığındaki görsel, levelleri olan mini bir JS oyunu
  olabilir. Bir bülten kendi verisiyle canlı bir pano olabilir. Bir proje
  kendi küçük kopyası olabilir (Projeler, madde 2).
- Hareketin ölçüsü Raflar'daki film kutusundan çıkan disk: nesne gerçekte ne
  yapıyorsa üzerine gelince onu yapıyor.
- Oyun ya da widget küçük kalıyor, sayfayı yavaşlatmıyor: ekranda değilken
  durur, sayfada etiketi yoksa modülü indirilmez, JS yoksa yerinde düz görsel
  kalır.

## 1. Görsel önce gelir

Düz metin listesi kabul edilmiyor. Her bölüm konusunu bir görselle anlatıyor ve
okur o görsele bakarak ne olduğunu anlıyor.

- Raflarda kitap rafta duran 3B bir kitap, oyun kutusu ve diski, film afişi ve
  makarası. Her ortam kendi nesnesine benziyor, aynı kart şablonu üç kere
  kopyalanmıyor.
- Grafik ve veri görseli seviliyor: sayaç, harita, ısı ızgarası, eğri. Kitaplar
  sayfasındaki 256 karelik bölüm haritası buna örnek.
- PowerPoint tarzı diyagram yok: kutu, ok, "katman 1 / katman 2" şeması,
  ikon + başlık + üç madde düzeni. Bir fikir şemayla değil, oynanabilir bir
  parçayla ya da gerçek veriyle gösteriliyor.
- Görsel konudan çıkıyor. Yazının kapağı yazının kendi hikâyesinden çiziliyor
  (iPhone yazısında Eylül tepesi yapan satış grafiği, girişim yazısında dört
  deneme ve tavanı delen eğrinin ucundaki siyah kuğu). Genel süs deseni,
  stok fotoğraf, rastgele gradyan yok.
- Gerçek görsel varsa o kullanılıyor (kitap kapağı, ekran görüntüsü, oyun
  kapağı). Yoksa uydurulmuyor; SVG ile çiziliyor ya da tipografik kapağa
  düşülüyor.

## 2. Her proje bir sahne, her sahnede oynanabilir bir parça

Projeler sayfasının yaklaşımı bütün "ne yaptım" içeriği için kural:

- Proje ne yapıyorsa sayfada küçük bir kopyası elle denenebiliyor. RIGGED'de
  okur düzeneği donmuş halde görüp tahmin ediyor, sonra fizik oynuyor;
  RewindBPF'te ajan terminalde komut yazıyor, değişiklik üst katmana düşüyor,
  okur çöpe atıyor ya da onaylıyor.
- Oyuncak projenin asıl fikrini gösteriyor, süs değil. Projenin sınırını da
  saklamıyor (RewindBPF'teki deploy isteği bilerek geri alınamıyor).
- Ölçüler sayı yerine işaretle gösteriliyor: 213 commit 213 nokta, "1 / 3"
  üç yuvadan biri dolu, 6 gün 6 kare (`MetrikIz.astro`).
- Simülasyon deterministik: sabit adım, `Date.now()` ve rastgelelik yok, aynı
  girdi her cihazda aynı sonucu veriyor.

## 3. Her ana sayfada konusuna bağlı küçük animasyon

- Her ana sayfanın başlığında konusunu oynayan bir işaret var (`Isaret.astro`):
  Radar'da dönen tarama, Kitaplar'da çevrilen sayfa, Yazılar'da yazan kalem,
  Projeler'de kaba yuvarlanan top, Hakkımda'da yere düşen iğne, Şu Sıralar'da
  gerçek saati gösteren saat, Raflar'da dönen plak. Yeni ana sayfa açılırsa
  ona da bir işaret çizilir.
- Kartlarda üzerine gelince küçük bir tepki: kitap dönüyor, disk kutudan
  çıkıyor, poster eğiliyor, sayaç sayıyor. Tepki o nesnenin gerçekte yapacağı
  hareket.
- Animasyon yüklenince bir kez oynuyor, üzerine gelince tekrar ediyor. Sürekli
  dönen tek şey anlamı dönmek olan şey (radar taraması).
- `prefers-reduced-motion` açıksa her şey sabit duruyor ve içerik eksiksiz
  okunuyor. JS yoksa bağlantılar yine çalışıyor.

## 4. Cesur UX

- Risk almaktan çekinilmiyor: 3B nesne, oynanabilir parça, harita, zar,
  okurun ilerlemesini hatırlayan sayfa (okunan bölümler `localStorage`'da,
  sunucuya bir şey gitmiyor).
- Ama okunabilirlik bozulmuyor: gövde metni 4.5:1 kontrast, dokunma hedefi en
  az 44 px, klavye ile gezilebiliyor, ekran okuyucu için `aria-label` var.
- Mobil ayrı düşünülüyor. Masaüstündeki iki sütun mobilde alt alta değil,
  mobile göre yeniden diziliyor (kaydırılan çip satırı, tam genişlik sahne).
- Her değişiklikten sonra `dist/` kurulup masaüstü ve mobil ekran görüntüsü
  alınıyor, koyu tema da kontrol ediliyor.

## 5. Renk ve biçim

- Renk yalnızca `src/styles/tokens.css` içinde. Bileşen `var(--c-*)` ve
  `color-mix()` kullanıyor, ham hex yazmıyor. Açık ve koyu tema ikisi birden.
- Sıralı veri (kitabın kısımları gibi) iki token arasında `color-mix` ile ton
  rampası; kategorik veri `--c-s1..5`.
- AI kokan renk ve yüzey yok. Kartın köşesinde bulanık radial gradyan, her
  karta ayrı pastel zemin, renkli gölge, gökkuşağı gibi dönen seri renkleri
  Cemal'in gözünde hemen "AI yapmış" diye okunuyor. Kartlar nötr zemin, ince
  `--c-border` çizgi ve tek vurgu rengiyle (`--c-accent`) kuruluyor; renk
  yalnızca bir şeyi ayırt etmek gerektiğinde (seri, durum, marka) giriyor.
  Hareket rengi değil biçimi canlandırıyor: çizgi uzar, ikon çizilir, çip zıplar.
  Örnek: Hakkımda'daki "Üzerine çalıştıklarım" ızgarası.

## 6. Metin

- Arayüz metni doğal Türkçe, konuşur gibi. Yasak kalıplar
  `/mnt/project-files/ses-hafizasi/yasak-kaliplar.md` içinde; en sık
  karşılaşılanlar: kesik kesik kısa cümle, "X değil, Y", iki noktayla açılış
  ("Kısaca:"), uzun tire, süs kelimesi (kapsamlı, derinlemesine, çarpıcı),
  üçleme, emoji, kalın etiketli madde.
- Sayfa nasıl okunacağını anlatmıyor ("Bu sayfada ... bulacaksınız", "Her kare
  bir bölüm"). Tasarım kendini anlatmıyorsa tasarım düzeltiliyor; gerekirse
  küçük bir lejant konuyor.
- Okura ne yapacağını söyleyen yönerge yazılmıyor: "kaydırdıkça içeri gir",
  "üzerine gel", "tıkla", "dokun", "çevir", "tekrar için dokun", "Detaylar
  için tıklayın" gibi altyazı, rozet ve tooltip'ler okura aptal muamelesi
  yapıyor. Okur kaydırmayı, tıklamayı, kartı çevirmeyi kendisi bulur. Kalan
  tek şey gerçek bir kontrolün adı ("Oyna", "Ajanı çalıştır", "Sıradaki
  düzenek") ve bir bilginin kendisi ("Birden fazla doğru yanıt var", "Bu soru
  puana dahil değil"). Ekran okuyucu için `aria-label` içindeki kullanım
  bilgisi bunun dışında, o görünmüyor ve gerekli.
- Site metni sitenin geçmişini anlatmıyor, Cemal'in Claude'a söylediği
  gerekçeleri tekrar etmiyor. Değişiklik kaydı commit mesajına gidiyor.
