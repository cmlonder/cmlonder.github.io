---
title: "Harita"
summary: "Çocukken kâğıt üstünde oynadığımız çizip yazı tura attığımız oyunu, arkadaşlarla ya da bilgisayara karşı telefonda oynanır hale getirdiğim bir harita oyunu."
what: "Kendi sınırından rakibe bir yay çiziyorsun, para atılıyor; tura gelirse çizdiğin yer senin, yazı gelirse aynası kadar toprağını kaybediyorsun."
status: "building"
started: 2026-10-29
stack: ["React 19", "TypeScript", "Vite", "Cloudflare Workers", "Durable Objects"]
url: "https://harita.cemalonder1.workers.dev"
metrics:
  - label: "Oyuncu"
    value: "2–4"
  - label: "Oyuncu başına hamle"
    value: "10"
  - label: "Tura şansı"
    value: "%35–65"
order: 5
---

Çocukken oynadığımız bir oyun vardı. Bir kâğıda rastgele bir harita çiziyorduk, herkes bir ülke alıyordu, sonra sırayla oynuyorduk. Sıra bende diyelim, kendi sınırımdan komşuya doğru bir çizgi çekiyorum, ne kadar toprak istiyorsam o kadar. Sonra yazı tura atıyorum. Tura gelirse çizdiğim yer benim oluyor. Yazı gelirse o çizdiğimin tam simetriği kadar alan benden gidiyor ve saldırdığım ülkeye geçiyor, yani aslında o ülke bana doğru genişlemiş oluyor.

Harita bunu telefonda oynanır hale getiriyor. Keyif için yaptım; arkadaşlarla bir oturumda açıp beş on dakikada bitirebileceğimiz bir şey olsun istedim. Bağlantıdan açıp hemen oynayabilirsin, hesap istemiyor.

## Kareli defter

![Harita'nın açılış ekranı: kareli defter kâğıdı, el çizimi bir harita, Dünya, Hikâye, Klasik ve Arkadaşla oyna seçenekleri](/projeler/harita/01-ana.webp "Açılış ekranı. Görünüm kareli okul defteri, mavi tükenmez ve boya kalemi.") ![Klasik modda bir oyunun başı: Pergel, Cetvel ve Sen, her biri yüzde 16,7, aralarında dağlar ve nehir](/projeler/harita/03-masa.webp "Klasik modda bilgisayara karşı bir oyunun ilk hamlesi.")

Görünüm için ajanlar birkaç farklı yön çizdi, ben kareli okul defterini seçtim: kareli kâğıt, mavi tükenmez kalem, boya kalemiyle taranmış ülkeler ve biraz titrek el çizgisi. Bilgisayar rakiplerin adları da kalem kutusundan, Pergel ve Cetvel gibi.

## Kural tek cümle, gerisi denge

![Nasıl oynanır ekranının ikinci adımı: tura gelirse çizilen yer kazanılıyor, yazı gelirse şeklin kendi taraftaki eşi komşuya geçiyor](/projeler/harita/02-kural.webp "Bütün oyun bu iki kutuda.") ![Çizim sırasında önizleme: tura şansı yüzde 60, tura gelirse yüzde 1,6 toprak kazanılıyor, yazı gelirse yüzde 1,5 kaybediliyor](/projeler/harita/04-cizim.webp "Parmağını kaldırmadan ne kazanıp ne kaybedeceğini görüyorsun.")

Kural kâğıttaki gibi, ama telefonda çizerken kazanacağın ve kaybedeceğin alan boyanıyor ve yüzdesiyle yazıyor. Aynı şeklin aynası da kesik çizgiyle görünüyor. İlk sürümde para düz yüzde elliydi. Şimdi şans çizimin büyüklüğüne bağlı: küçük bir çizimde tura şansı yüzde altmış beş, en büyüğünde yüzde otuz beş. Küçük çizim temkinli, büyük çizim cesaret istiyor.

Dengeyi bulmak için ajanlara oyunu oynattım. Biri canlı sunucuda telefon boyunda, parmakla dokunarak tam oyunlar oynadı ve her hamlede ne kadar seçeneği olduğunu, kimin öne geçtiğini kaydetti. Bir de her kural varyantını oyunun kendi koduyla yirmi dörder oyun oynatan bir simülasyon yazıldı. Oradan çıkan bulgulardan biri hamlelerin yüzde on dördünün hiç risksiz olmasıydı: aynan haritanın dışına ya da üçüncü bir ülkeye düşüyorsa yazı gelse de bir şey kaybetmiyordun. Kenarda başlayan oyuncu bunu kullanıyordu. Kural bunun üzerine değişti, aynan kendi toprağında kalmak zorunda. Benim oynarken takıldığım şeyler de aynı listeye girdi: ortada kalan kopuk küçük parçalar, kendi ülkemin haritada belli olmaması, herkesin yan yana başlaması ve oyunun bir süre sonra dümdüz gelmesi.

## Dünya ve arazi

![Dünya modu: gerçek dünya haritası, Türkiye seçili, rakipler Irak, Suriye ve Yunanistan, oynayan ülke sayısı seçimi](/projeler/harita/05-dunya.webp "Dünya modunda gerçek bir ülke seçip komşularına karşı oynuyorsun.")

İlk sürüm üretilmiş bir haritada iki ile dört kişilik bir oyundu. Sonra harita büyüdü ve arazi geldi. Dağa giren çizginin şansı on beş puan düşüyor, en büyük ülkeye saldırınca on puan artıyor, şans hiçbir zaman yüzde onun altına inmiyor ya da doksanı geçmiyor. Denize taşan kısım kesiliyor, nehrin karşısına geçilmiyor. Sıranda saldırmak yerine kendi sınırına duvar örebiliyorsun; rakibin çizgisi duvarı keserse mancınık sayılıyor ve onun şansı yirmi puan düşüyor. Her oyuncunun iki kez "çift ya da hiç" ve iki kez "yeniden at" hakkı var. Her turda toprağı en küçük olan önce oynuyor, böylece geride kalan biraz nefes alıyor.

Dünya modunda gerçek dünya haritasından bir ülke seçiyorsun, rakiplerin komşuların oluyor. Seçtiğin ülkeler hamlelerini haritada canlı oynuyor, geri kalan bütün ülkeler tur sonunda hızlıca oynayıp geçiyor. Bir de bölüm bölüm ilerleyen bir hikâye modu var.

## Nasıl yapıldı

Bu oyun benim için bir denemeydi de. Fikri ajanlara kendi cümlelerimle anlattım ve gerisini onların yürütmesini istedim: özellikleri çıkarsınlar, farklı tasarımlar getirsinler, ben de bir holding sahibi gibi değerlendirip karar vereyim. Her karar bana birkaç seçenekli kısa bir form olarak geldi; başlangıç haritası, hamlenin şekli, paranın kuralı, kaç hamlede biteceği gibi. Seçtim, onlar yaptı.

İlk oynanabilir sürüm tek günde çıktı. Bağlantıyla odaya giriliyordu, kopan oyuncu aynı bağlantıyla yerine dönüyordu, her hamlenin yirmi saniyesi vardı ve süre dolunca hamle yanıyordu. Oda sunucuda Cloudflare'in Durable Objects'i olarak yaşıyor, kurallar da istemciyle sunucunun ortak kodunda; önizlemede gördüğün hesap sunucunun yaptığıyla aynı. Hepsi ücretsiz planda çalışıyor, aylık sabit maliyeti sıfır tutmak baştan koyduğum şartlardan biriydi.

Yukarıdaki demo çekirdek hamlenin küçük bir kopyası, tek bir rakiple ve beşer hamleyle oynanıyor. Asıl oyunu bağlantıdan açabilirsin.
