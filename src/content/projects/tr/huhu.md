---
title: "Huhu"
summary: "2-6 yaş için bilmece, şarkı ve ilk kelimeler oyunu. Kesme kâğıt görünümlü 270 kartı var, reklamı ve aboneliği yok."
what: "Çocuk bilmeceyi dinliyor, karta dokundukça yeni bir ipucu açılıyor, sonunda cevabı yüksek sesle kendisi söylüyor."
status: "building"
started: 2026-12-08
updated: 2026-12-24
stack: ["React Native", "Expo", "TypeScript", "Skia", "Reanimated"]
url: "https://huhu.kids"
metrics:
  - label: "Kart, her birinin kendi şarkısıyla"
    value: "270"
  - label: "Deste"
    value: "37"
  - label: "Dil"
    value: "22"
order: 0
---

Huhu, 2-6 yaş arası çocuklar için yaptığım bir bilmece oyunu. Kart kapalı geliyor, kâğıt çalıların arkasında biri saklanıyor ve anlatıcı bir bilmece okuyor. Çocuk karta dokundukça yeni bir ipucu duyuyor, çalıların bir kısmı da kalkıyor. Yukarıdaki kart oyunun ücretsiz Çiftlik destesinden; bilmeceler, sesler ve şarkılar uygulamadakilerin aynısı.

App Store ve Google Play'e çok yakında geliyor, o zamana kadar tanıtım sitesi [huhu.kids](https://huhu.kids) adresinde.

![Huhu'nun iki dakikalık tanıtım filmi: bilmeceli kartlar, şarkılar, mini oyunlar, masal, uyku sahnesi ve ebeveyn alanı](/projeler/huhu/tanitim-tr.mp4 "Oyunun tamamı iki dakikada. Sesi açık izleyin, şarkılar da var.")

## Bir tur nasıl geçiyor

Her kartın üç ipucu var. İlk ikisi bilmece, sesi olan kartlarda üçüncüsü kartın kendi sesi, yani inekse möö diyor. Kartın yüzü en sona kadar kapalı kalıyor. Çocuk bilince cevabı söylüyor ve "Buldum"a basıyor, örtü kalkıyor, hayvan da karttan taşarak karşısına çıkıyor.

Mikrofon yok, uygulama cevabı dinleyip doğru ya da yanlış demiyor. Cevabı yanındaki büyük duyuyor, yani oyun birlikte oynanıyor.

![Oyun ekranı: çalıların arkasında bir keçi saklanıyor, yalnızca bacakları ve kuyruğu görünüyor](/projeler/huhu/tr-ipucu.webp "Bacakları ve kuyruğu göründü. Kim bu?") ![İnek kartı açılmış, etrafında konfetiler uçuşuyor](/projeler/huhu/tr-bulundu.webp "Bilince kart açılıyor.") ![Ana ekran: ortada Taşıtlar destesi, üstte altı aile, altta albüm, oyna ve öteki düğmeler](/projeler/huhu/tr-ana.webp "Desteler parmakla kayıyor, adları sesli okunuyor.")

37 deste altı ailede toplanıyor: hayvanlar, yiyecekler, ev, dışarısı, çocuğun kendisi, müzik ve oyun. Taşıtlar da var, duygular da, uzay da. Okuma bilmek gerekmiyor, çünkü deste adlarından bilmecelere kadar her şey sesli.

## Her kartın bir şarkısı var

Kart açılınca köşesindeki notaya basınca o kartın şarkısı çalıyor, sözler de satır satır akıyor. 270 kart var, şarkı sayısı da 270. Bulunan kart şarkısıyla birlikte albüme giriyor ve çocuk istediği zaman açıp yeniden dinliyor.

Üç kart bulununca "Bul bakalım" açılıyor. Kapalı karttan bir ses geliyor, çocuk elindeki üç karttan doğrusunu seçiyor. Yanlış seçerse ses bir daha çalıyor, o kadar. Bunun yanında gölge eşleştirme, yapboz, kaydırmalı bulmaca, farklı olanı bulma ve kendi sahneni kurma oyunları var.

![Şarkılar ekranı: inek sahnede, altında şarkının sözleri](/projeler/huhu/tr-sarki.webp "Şarkı çalarken kart da dans ediyor.") ![Bul bakalım: ortada kapalı bir kart, altta köpek, koyun ve inek kartları](/projeler/huhu/tr-sesinden.webp "Ses kimin? Üç karttan biri.") ![Masal ekranı: inek, kâğıttan bir çiftlik manzarasında yürüyor](/projeler/huhu/tr-masal.webp "O gün bulunan kartlarla bir dakikalık masal.")

## Baykuş aynı kelimeyi başka dilde söylüyor

Oyunun yazıları 22 dilde. Bir de ikinci dil var, ebeveyn alanından seçiliyor ve kart açıldığında köşeden baykuş çıkıyor ve kelimeyi bir de o dilde söylüyor. Çocuk oyunu kendi dilinde oynarken yeni bir dilin ilk kelimelerini de duymuş oluyor.

Seslendirme bütün dillerde aynı durumda değil. Anlatıcı ve şarkılar Türkçe ve İngilizcede tamam, öteki dillerin kayıtları sırayla ekleniyor.

![İkinci dil: inek kartı açık, baykuş köşeden "Cow!" diyor](/projeler/huhu/tr-ikinci-dil.webp "Kart Türkçe, baykuş İngilizce.") ![Dil seçme ekranı: baykuş "Hangi dilde konuşalım?" diye soruyor](/projeler/huhu/tr-dil.webp "İlk açılışta dili baykuş soruyor.")

## Kendiliğinden biten bir oyun

Ebeveyn günde kaç kart oynanacağını seçiyor, uyku saatini de ayarlayabiliyor. O saatten sonra sahne geceye dönüyor, baykuş iyi geceler diyor ve oyun tek turla bitiyor. Bildirim, puan tablosu ya da "serini bozma" diyen bir şey yok, yani oyun çocuğu ekrana geri çağırmıyor.

En küçükler için bir de Minik modu var. Orada bilmece de yazı da yok, ekranın neresine dokunulsa kart açılıyor, adını ve sesini söylüyor.

![Uyku sahnesi: baykuş uyku başlığıyla uyuyor, altında o gün bulunan inek, koyun ve ördek](/projeler/huhu/tr-uyku.webp "O gün bulunanlar da uyuyor.") ![Minik modu: çiçekli çerçevenin içinde bir köpek yavrusu](/projeler/huhu/tr-minik.webp "Minik modu. Dokununca kart açılıyor.") ![Ebeveyn alanı: günlük sınır, istatistikler, uyku saati, desteler, diller ve güvenlik](/projeler/huhu/tr-ebeveyn.webp "Ebeveyn alanı kilidin arkasında.")

Reklam yok, hesap açtırmıyor, veri toplamıyor. İlerleme yalnızca cihazda duruyor. Sesler bir kez indikten sonra internet de gerekmiyor. Çiftlik ve Meyveler ücretsiz, yani 24 kart, oyunun bütün özellikleriyle. Kalan desteler tek seferlik ödemeyle açılıyor, abonelik yok.

## Çizgi filmleri de var

Oyunun kâğıt dünyasında geçen kısa çizgi filmler de yapıyorum. Kahramanı Fimik adında bir fil yavrusu. İlk bölümde ayın suya düştüğünü sanıp onu kurtarmaya kalkıyor, ama o sırada su aygırı banyoda. İkincisinde dağa sesleniyor ve dağın her söylediğini tekrar etmesine çok içerliyor.

![Birinci bölüm, Ay suya düştü: fil yavrusu gece gölün kıyısında, önünde başında nilüfer yaprağıyla su aygırı](/projeler/huhu/youtube:nU83WwC79Iw "1. bölüm, Ay suya düştü") ![İkinci bölüm, Dağ cevap verdi: fil yavrusu dağın önünde düşünüyor](/projeler/huhu/youtube:q2bhaQG3L4g "2. bölüm, Dağ cevap verdi")

Yeni bölümler [YouTube kanalına](https://www.youtube.com/@huhuoyun) ekleniyor.

## Nasıl yapılıyor

Uygulama React Native ve Expo ile yazılıyor, iOS ve Android aynı koddan çıkıyor. Çizimleri, anlatıcı seslerini ve şarkıları yapay zekâ araçlarıyla üretiyorum. Kartlar katman katman duruyor: gökyüzü, uzak tepeler, hayvan ve öndeki çimenler ayrı parçalar. Telefonu eğince ya da parmağınla kaydırınca kart dönüyor ve bu derinlik görünüyor.
