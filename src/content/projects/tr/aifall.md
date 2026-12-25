---
title: "Bilmino"
summary: "Spyfall'u tek kişilik bir dedektif oyununa çevirdiğim, masadaki konuşmalardan casusu ve gizli kelimeyi bulmaya çalıştığın bir mobil oyun."
what: "Beş kişinin kendi aralarında konuştuğu kaydı okuyorsun, kelimeyi bilmeyeni yakalayıp kelimenin ne olduğunu söylüyorsun."
status: "building"
started: 2026-07-12
updated: 2026-12-25
stack: ["React 19", "TypeScript", "Vite", "Capacitor", "Web Audio", "Cloudflare Workers"]
url: "https://aifall.cemalonder1.workers.dev"
metrics:
  - label: "Yayındaki vaka"
    value: "172"
  - label: "Commit"
    value: "1334"
  - label: "Çocuk modunda durak"
    value: "16"
order: 1
---

Spyfall'da masadaki herkes gizli bir yeri biliyor, bir kişi bilmiyor ve onu konuşmasından yakalamaya çalışıyorsunuz. Ben bunu tek başına, istediğin zaman oynanan bir hale getirmek istedim. İlk adı aifall'du, artık Bilmino. Bilmino'da masada sen yoksun, konuşma çoktan olmuş ve kaydı önünde duruyor.

Her vakada beş kişi gizli bir kelime hakkında birbirine soru soruyor, biri kelimeyi bilmiyor ama biliyormuş gibi konuşuyor. Panoda on iki kart var, kelime içlerinden biri. Sen replikleri tek tek okuyup şüphelileri işaretliyorsun, kartları eliyorsun, sonunda casusu ve kelimeyi söylüyorsun. Üç turda bitiyor, kahve molasına sığsın diye.

![Şafak Arabası masası: beş hayvan yan yana oturuyor, Nurcan sokakta nasıl bağırdığını anlatıyor, on iki kart kapalı duruyor](/projeler/aifall/04-masa.webp "Kartlar kapalı. Sıradaki soruyu kimin cevaplayacağını sen seçiyorsun.") ![Karar ekranı: ışık Ferda'nın üzerinde, kartlar açık, kelime Simit seçili ve kararın bu mu diye soruyor](/projeler/aifall/05-karar.webp "Kartları açıp kararını veriyorsun, istersen Ferda'nın ne dediğine bir daha bakıyorsun.") ![Sonuç ekranı: Ferda ellerini kaldırmış, casus olduğu yazıyor, üç yıldız ve kendini ele veren cümlesi altı çizili duruyor](/projeler/aifall/06-sonuc.webp "Sonunda kendini hangi cümlede ele verdiği yazıyor.")

Şafak Arabası'nda masada beş kişi var ve konu yemekler. Bu masada on iki kart kapalı başlıyor. Dokuz soru hakkın var, her sorunun kime gideceğini sen seçiyorsun, kartları açtıktan sonra da artık soru soramıyorsun. Bir kişiye dokununca önceki sözlerini yeniden okuyup yanına soru işareti koyabiliyorsun, uymayan kartları da ters çeviriyorsun. Takılırsan Otto birkaç yanlış kartı eliyor ama karşılığında bir yıldız gidiyor. Yukarıdaki demo bu vakanın kısaltılmış hali.

Her masanın kuralı aynı değil. İlk masalar düz, yol ilerledikçe kelimenin baştan açık olduğu, kartların kapalı başladığı ya da sözlerin yarısının gürültüden duyulmadığı masalar geliyor.

## Her cümle bir olguya dayanıyor

İlk sürümlerde replikleri bir LLM yazıyordu ve "inandırıcı" olduğu sürece kabul ediyordum. Sonra şunu fark ettim: oyuncu bir cümlenin doğru mu yanlış mı olduğunu bilemiyorsa tümdengelim yapmıyor, sadece tona güveniyor. Casus yanlış bir şey söylediğinde de bunu gösterecek bir kayıt yoktu, oyunu ancak bizim sezgimiz çözüyordu.

O yüzden kuralı değiştirdim: her replik panodaki bir kartın künyesindeki bir olguya bağlanmak zorunda, bağlanamayan replik üretim hattından geçmiyor. Olgular Wikidata gibi kaynaklardan geliyor. Casus da saçmalamıyor, yalnızca masadaki kartlar üzerinden inandırıcı hatalar yapıyor; yukarıdaki demoda Ferda'nın "haşlanıyor" demesi buna örnek, o adım simidin değil beygılın. Masa bitince casusun kendini hangi cümlede ele verdiğini ve işin doğrusunu görüyorsun, yani kaybetsen bile bir şey öğrenmiş oluyorsun.

## Vakaları kim yazıyor

Vakaları elle yazmıyorum. `forge` diye bir komut satırı aracı ve bir ajan skill'i var: kelimeyi ve panoyu seçiyor, replikleri olgulara bağlayarak yazıyor, sonra kapıdan geçiriyor. Kapı erken turda tek başına kelimeyi ele veren repliği reddediyor, çünkü ilk turda cevabı söyleyen bir vaka oynanmıyor. Şu an 172 vaka yayında, her biri Türkçe ve İngilizce.

İşin geri kalanını da büyük ölçüde ajanlar yürütüyor. Geliştirici, içerik üreticisi ve ürün yöneticisi rolünde ajanlar var, işleri bir panodan alıyorlar, haftada üç kez biri iki uygulamayı canlıda oynayıp not veriyor. Ben daha çok karar veren taraftayım: mağaza adı, yaş bandı, satın alma gibi şeyler bende bekliyor.

## Her gün bir masa

![Bilmino ana ekranı: üstte rütbe, yıldız sayısı ve masaların yolu, ortada ilk masa İlk Nöbet](/projeler/aifall/07-ana.webp "Ana ekranda sıradaki masa duruyor.") ![Günün masası: üstte rakip kulüplerin bayrakları dizili bir merdiven, altında o günün masası ve haftanın günleri](/projeler/aifall/08-bugun.webp "Günün masasında karşında bir rakip kulüp var.")

Ana ekran sıradaki masayı açıyor. Masalar bir yolun üzerinde diziliyor, çözdükçe yıldız topluyorsun ve rütben stajyerden yukarı doğru çıkıyor. Bugün sekmesinde her gün yeni bir masa var ve karşında bir rakip kulüp oluyor. Kelimeyi onlardan daha az söz dinleyerek bulursan merdivende bir basamak çıkıyorsun.

Üçüncü sekme kulüp. Kelimeyi bilmeyeni bulduğun masadan sonra o üye kulübün odasına bir eşya getiriyor, boş başlayan oda böyle doluyor. Kart koleksiyonu da orada duruyor.

## Çocuklar için ayrı bir oyun

Aynı motorla bir de çocuk modu yaptım. Orada dedektif bir köpek var, kavramlar meyve, çiftlik hayvanı, şehir taşıtı gibi somut şeyler ve on altı duraklık bir yol izleniyor. Müzik ve daktilo sesleri dosyadan çalınmıyor, Web Audio ile kodda üretiliyor; uygulama hafif kalsın diye.

## Nerede

Web sürümü açık, oynayabilirsin. App Store ve Google Play'e çıkmak için son düzlükteyim; iki uygulama olarak çıkacak, biri dedektif oyunu, biri çocuk modu. Mağazaya çıkmadan önce kalan işin çoğu artık formlar ve kararlar, kodda pek bir şey kalmadı.
