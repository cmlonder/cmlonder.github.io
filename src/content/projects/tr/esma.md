---
title: "Esma"
summary: "Esmâ-i Hüsnâ, Kur'an, namaz vakitleri, dua ve zikri tek yerde toplayan, reklamsız ve internetsiz çalışan bir mobil uygulama."
what: "Günün ismini öğreniyorsun, Kur'an'ı kelime kelime takip ederek dinliyorsun, vakitleri ve kıbleyi internet olmadan görüyorsun."
status: "live"
started: 2026-08-05
updated: 2026-10-18
stack: ["React Native", "Expo", "TypeScript", "Zustand", "MMKV", "WidgetKit"]
url: "https://play.google.com/store/apps/details?id=com.cmlonder.esma"
metrics:
  - label: "İsim, sesli okunuşuyla"
    value: "99"
  - label: "Sûre, çevrimdışı"
    value: "114"
  - label: "Play'de puan"
    value: "5,0"
ekranlar:
  - dosya: "01-isim"
    alt: "Esma'nın günün ismi kartı: El-Cebbâr, anlamı için çevir, altında günün duası"
  - dosya: "02-vakit"
    alt: "Ana ekranda İstanbul Kartal için namaz vakitleri ve akşam vaktine kalan süre"
  - dosya: "03-kuran"
    alt: "Kur'an okuyucu: Fâtiha, okunuşu ve meali, altında sûreyi dinle çubuğu"
order: 3
---

Esma, Allah'ın doksan dokuz ismini öğrenmek için başladığım ve sonra Kur'an, namaz vakti, dua ve zikirle büyüyen bir uygulama. iOS ve Android'de yayında.

Baştan iki kuralım vardı. Birincisi reklam yok; uygulama içi satın alma ya da abonelik de yok, sonra da olmayacak. Zikir çekerken ekranda bir afiş çıkması bana hep yanlış gelmişti. İkincisi internet gerekmiyor. 114 sûrenin tamamı, mealler ve namaz vakti tablosu cihazda duruyor; uçakta da, çekmeyen bir yerde de açılıyor. Hesap açtırmıyorum, veri cihazda kalıyor.

## Yaklaşık değer yok

Bu tür bir uygulamada en kolay hata, vakti "aşağı yukarı" hesaplayıp göstermek. Esma'da kural tersine işliyor: doğru veri kaynağı bağlanmadan bir özellik yayına çıkmıyor, erteleniyor. Vakitler Diyanet'in tablosundan geliyor, isimlerin açıklamalarında da kaynak yazıyor. İçerik güncellemeleri de önce test cihazlarına giden ayrı bir kanaldan çıkıyor, mağazadaki uygulamaya sonra iniyor.

## Ne var

Her ismin Arapça yazılışı, okunuşu, anlamı, açıklaması ve sesli okunuşu var; her sabah bir isim "günün ismi" olarak geliyor ve kartı çevirince anlamı çıkıyor. Yukarıdaki demo o kartın ve zikirmatiğin küçük bir kopyası, isimler ve anlamlar uygulamanın kendi verisinden. Kur'an okuyucuda dinlerken okunan kelime aydınlanıyor ve tecvid renkleniyor. Bunların yanında kıble pusulası, imsakiye, kaza defteri, ezber modu, aralıklı tekrar ve iki platformda da ana ekran widget'ları var.

## Neden bitti diyorum

Esma'da yapmak istediğim şeylerin hepsi yapıldı ve yayında. Hâlâ güncelleme çıkıyor ama artık yeni bir şey eklemekten çok doğru kalmasıyla uğraşıyorum. Yayına çıkarken en çok uğraştıran şey de Google Play'in kapalı test şartı oldu, on iki kişiyi on dört gün boyunca uygulamada tutmak beklediğimden zordu.
