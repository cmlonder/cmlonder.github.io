---
title: "aifall"
summary: "Spyfall'u tek kişilik bir dedektif oyununa çevirdiğim, masadaki konuşmalardan casusu ve gizli kelimeyi bulmaya çalıştığın bir mobil oyun."
what: "Beş kişinin kendi aralarında konuştuğu kaydı okuyorsun, kelimeyi bilmeyeni yakalayıp kelimenin ne olduğunu söylüyorsun."
status: "building"
started: 2026-07-12
updated: 2026-12-05
stack: ["React 19", "TypeScript", "Vite", "Capacitor", "Web Audio", "Cloudflare Workers"]
url: "https://aifall.cemalonder1.workers.dev"
metrics:
  - label: "Yayındaki vaka"
    value: "154"
  - label: "Commit"
    value: "1276"
  - label: "Çocuk modunda durak"
    value: "16"
ekranlar:
  - dosya: "01-ana"
    alt: "aifall ana ekranı: Yolculuk kartı, günün vakası ve kart koleksiyonu"
  - dosya: "02-dosya"
    alt: "Şafak Arabası vakasının dosyası: beş hayvan şüpheli, aranan geleneksel bir lezzet, panoda 12 kart"
  - dosya: "03-masa"
    alt: "Masa ekranı: Nurcan, Kerem'e bu işi artık kim yaptığını soruyor, Kerem cevaplıyor"
order: 1
---

Spyfall'da masadaki herkes gizli bir yeri biliyor, bir kişi bilmiyor ve onu konuşmasından yakalamaya çalışıyorsunuz. Ben bunu tek başına, istediğin zaman oynanan bir hale getirmek istedim. aifall'da masada sen yoksun, konuşma çoktan olmuş ve kaydı önünde duruyor.

Her vakada beş kişi gizli bir kelime hakkında birbirine soru soruyor, biri kelimeyi bilmiyor ama biliyormuş gibi konuşuyor. Panoda on iki kart var, kelime içlerinden biri. Sen replikleri tek tek okuyup şüphelileri işaretliyorsun, kartları eliyorsun, sonunda casusu ve kelimeyi söylüyorsun. Üç turda bitiyor, kahve molasına sığsın diye.

## Her cümle bir olguya dayanıyor

İlk sürümlerde replikleri bir LLM yazıyordu ve "inandırıcı" olduğu sürece kabul ediyordum. Sonra şunu fark ettim: oyuncu bir cümlenin doğru mu yanlış mı olduğunu bilemiyorsa tümdengelim yapmıyor, sadece tona güveniyor. Casus yanlış bir şey söylediğinde de bunu gösterecek bir kayıt yoktu, oyunu ancak bizim sezgimiz çözüyordu.

O yüzden kuralı değiştirdim: her replik panodaki bir kartın künyesindeki bir olguya bağlanmak zorunda, bağlanamayan replik üretim hattından geçmiyor. Olgular Wikidata gibi kaynaklardan geliyor. Casus da saçmalamıyor, yalnızca masadaki kartlar üzerinden inandırıcı hatalar yapıyor; yukarıdaki demoda Ferda'nın "haşlanıyor" demesi buna örnek, o adım simidin değil beygılın. Oyun bitince her cümlenin neye dayandığını görebiliyorsun, yani kaybetsen bile bir şey öğrenmiş oluyorsun.

## Vakaları kim yazıyor

Vakaları elle yazmıyorum. `forge` diye bir komut satırı aracı ve bir ajan skill'i var: kelimeyi ve panoyu seçiyor, replikleri olgulara bağlayarak yazıyor, sonra kapıdan geçiriyor. Kapı erken turda tek başına kelimeyi ele veren repliği reddediyor, çünkü ilk turda cevabı söyleyen bir vaka oynanmıyor. Şu an 154 vaka yayında, her biri Türkçe ve İngilizce.

İşin geri kalanını da büyük ölçüde ajanlar yürütüyor. Geliştirici, içerik üreticisi ve ürün yöneticisi rolünde ajanlar var, işleri bir panodan alıyorlar, haftada üç kez biri iki uygulamayı canlıda oynayıp not veriyor. Ben daha çok karar veren taraftayım: mağaza adı, yaş bandı, satın alma gibi şeyler bende bekliyor.

## Çocuklar için ayrı bir oyun

Aynı motorla bir de çocuk modu yaptım. Orada dedektif bir köpek var, kavramlar meyve, çiftlik hayvanı, şehir taşıtı gibi somut şeyler ve on altı duraklık bir yol izleniyor. Müzik ve daktilo sesleri dosyadan çalınmıyor, Web Audio ile kodda üretiliyor; uygulama hafif kalsın diye.

## Nerede

Web sürümü açık, oynayabilirsin. App Store ve Google Play'e çıkmak için son düzlükteyim; iki uygulama olarak çıkacak, biri dedektif oyunu, biri çocuk modu. Mağazaya çıkmadan önce yapılacak işin çoğu artık kodda değil, formlarda ve kararlarda.
