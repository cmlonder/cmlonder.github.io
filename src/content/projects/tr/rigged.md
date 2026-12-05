---
title: "RIGGED"
summary: "Reddit gönderisinin içinde çalışan günlük bir fizik bulmacası. Puanı topluluğun tahmini belirliyor."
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
order: 5
---

Reddit'in "Games with a Hook" hackathon'u için yaptığım, tek bir Reddit gönderisinin içinde çalışan günlük bir fizik bulmacası.

Her gün engelleri ve hedefi belli yeni bir sahne geliyor. Oyuncu 11 parçadan bir düzenek kuruyor, çalıştırıyor ve paylaşıyor. Diğerleri düzeneği **donmuş** halde görüyor ve karar veriyor: bu çalışır mı, çöker mi? Sonra simülasyon başlıyor.

Bunu bulmacadan oyuna çeviren şey puanlama. Düzeneği kuran, sahneyi çözdüğü için değil, topluluğu ne kadar yanılttığı için puan alıyor. Çalışmayacak gibi duran ama çalışan bir düzenek, belli ki çalışacak olandan daha değerli.

## Asıl zor kısım: herkeste aynı sonuç

Her sahne kayıtlı bir video değil, oyuncunun cihazında canlı çalışan bir simülasyon. Yani aynı düzenek her tarayıcıda ve her cihazda aynı sonucu vermeli; vermezse oyunun bir anlamı kalmıyor.

Fizik motorunda aynı görünen iki simülasyon, nesnelerin sahneye eklenme sırası gibi küçük bir farkla bile ayrışabiliyor. Simülasyonu tarayıcının kare döngüsüne bırakmadım, `1000 / 60` sabit adımlarla kendim ilerlettim. Sunucuda çalışan bir test aracı da bot düzeneklerini önceden çalıştırıp her seviyenin gerçekten çözülebildiğini kontrol etti.

Yine de yetmedi. Çok hassas temas gerektiren üç seviyeyi 24 günlük rotasyondan çıkardım; milimetrik bir sapma çalışan düzeneği bozabiliyordu. Arada bir tutarsız sonuç veren bir oyun yerine o seviyeleri atmayı seçtim.

## Serbest metin yok

Oyuncular kendi seviyelerini paylaşabiliyor ama hiçbir yerde serbest metin yazamıyor. Her şey hazır şablonlardan seçiliyor, sunucu her gönderimi kendisi simüle edip kontrol ediyor ve seviye ancak sahibi çözdükten sonra yayına giriyor. Böylece moderasyon problemi daha ortaya çıkmadan çözülmüş oldu.

## Ne öğrendim

Ekranları ilk başta çalışan prototipe bakarak değil, prototipin kodundan ve kurallarından yola çıkarak tasarladım. Bedeli oldu: CSS animasyonları eksik geldi, bazı elemanlar kaydı ve sadece oyun çalışırken görünen ara ekranlar tamamen atlandı.

**Bir sistemin kodunu okumak, onu çalışırken izlemekle aynı şey değil.** Artık her ekranı çalışan prototiple yan yana koyup kontrol ediyorum.
