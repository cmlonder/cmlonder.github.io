---
title: "RIGGED"
summary: "Reddit gönderisinin içinde çalışan, puanını topluluğun tahmininin belirlediği günlük bir fizik bulmacası."
what: "Bir oyuncu düzenek kuruyor, diğerleri düzenek çalışmadan önce çalışır mı çalışmaz mı diye tahmin ediyor."
status: "shipped"
started: 2026-07-04
updated: 2026-07-19
stack: ["Devvit", "Phaser 4", "Matter.js", "TypeScript", "Hono", "Redis"]
url: "https://www.reddit.com/r/RiggerGame/comments/1uxg0xy/"
event:
  name: "Reddit — Games with a Hook"
  url: "https://devpost.com/software/rigged"
metrics:
  - label: "Fizik parçası"
    value: "11"
  - label: "Rotasyon günü"
    value: "24"
  - label: "Drift yüzünden çıkan level"
    value: "3"
order: 8
---

Reddit'in "Games with a Hook" hackathon'u için yaptığım, tek bir Reddit gönderisinin içinde çalışan günlük bir fizik bulmacası.

Her gün engelleri ve hedefi belli yeni bir sahne geliyor. Oyuncu 11 parçadan bir düzenek kurup çalıştırıyor ve paylaşıyor, diğerleri de düzeneği donmuş halde görüp çalışır mı çöker mi diye tahmin ediyor. Tahminler toplandıktan sonra simülasyon başlıyor.

![RIGGED'in ana ekranı: günün görevi, seri, puan ve sıra, Build a rig ve Call it düğmeleri, altında pratik, liderlik tablosu, topluluk ve zaman makinesi](/projeler/rigged/01-ana.webp "Reddit gönderisinin içinde açılan ana ekran. Günün görevi en üstte.") ![Düzenek kurma ekranı: hedef pimi devirmek, sahnede rampalar, alttaki parça şeridinde tahta, yay, konveyör, ağırlık ve domino, simüle et ve gönder düğmeleri](/projeler/rigged/02-kur.webp "Düzeneği kurup önce kendin simüle ediyorsun. Çalışıyorsa yayınlıyorsun.") ![Tahmin ekranı: başka bir oyuncunun donmuş düzeneği, bu düzenek hedefe ulaşır mı sorusu, çalışır ve çöker düğmeleri](/projeler/rigged/03-tahmin.webp "Başkasının düzeneği donmuş halde. Çalışır mı, çöker mi?")

Ana ekranda iki büyük düğme var. Biri düzenek kurmak için, diğeri başkalarının düzeneklerini tahmin etmek için. Kurarken alttaki şeritten parça seçip sahneye koyuyorsun; tahta, yay, konveyör, ağırlık, domino, sabit rüzgâr veren bir fan ve diğerleri. Her parçanın yanında ne yaptığını anlatan küçük bir kart açılıyor. Gönderebilmek için düzeneğin önce senin elinde çalışması gerekiyor. Tahmin ederken düzeneği kimin kurduğunu ve hangi seviyeden geldiğini görüyorsun ama çalıştığını görmüyorsun. Seri, puan ve sıralama da ana ekranın üstünde duruyor. Kaçırdığın günleri sonradan zaman makinesinden oynayabiliyorsun, puan derdi olmadan denemek için de ayrı bir pratik modu var.

Oyunu bulmacadan ayıran şey puanlama. Düzeneği kuran kişi, sahneyi çözdüğü kadar topluluğu ne kadar yanılttığına göre de puan alıyor; çalışmayacak gibi duran ama çalışan bir düzenek en çok puanı getiriyor.

## Asıl zor kısım: herkeste aynı sonuç

Sahneler kayıtlı video olarak oynatılmıyor, oyuncunun cihazında canlı çalışan bir simülasyon var. Yani aynı düzenek her tarayıcıda ve her cihazda aynı sonucu vermeli, vermezse oyunun bir anlamı kalmıyor.

Fizik motorunda aynı görünen iki simülasyon, nesnelerin sahneye eklenme sırası gibi küçük bir farkla bile ayrışabiliyor. Simülasyonu tarayıcının kare döngüsüne bırakmadım, `1000 / 60` sabit adımlarla kendim ilerlettim. Sunucuda çalışan bir test aracı da bot düzeneklerini önceden çalıştırıp her seviyenin gerçekten çözülebildiğini kontrol etti.

Bunlar da yetmedi. Çok hassas temas gerektiren üç seviyede milimetrik bir sapma çalışan düzeneği bozabiliyordu, ben de arada bir tutarsız sonuç veren bir oyun yerine o üç seviyeyi 24 günlük rotasyondan çıkarmayı seçtim.

## Serbest metin yok

Oyuncular kendi seviyelerini paylaşabiliyor ama hiçbir yerde serbest metin yazamıyor. Her şey hazır şablonlardan seçiliyor, sunucu her gönderimi kendisi simüle edip kontrol ediyor ve seviye ancak sahibi çözdükten sonra yayına giriyor. Moderasyon problemi böylece daha ortaya çıkmadan çözülmüş oldu.

## Ne öğrendim

Ekranları çalışan prototipe bakarak tasarlamak yerine prototipin kodundan ve kurallarından yola çıkarak tasarladım ve bunun bedelini ödedim: CSS animasyonları eksik geldi, bazı elemanlar kaydı, sadece oyun çalışırken görünen ara ekranlar da tamamen atlandı. Kodu okumakla sistemi çalışırken izlemek aynı şeyi göstermiyormuş, artık her ekranı çalışan prototiple yan yana koyup kontrol ediyorum.
