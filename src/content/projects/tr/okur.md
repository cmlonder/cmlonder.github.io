---
title: "OKUR"
summary: "Hafıza sarayından kafadan hesaba, yüz hatırlamadan şifre çözmeye kadar, dizilerdeki o \"süper insan\" becerilerini günde beş dakikayla öğreten bir uygulama."
what: "Bir alan seçiyorsun, her gün kısa bir ders, bir pratik ve bir tekrar yapıyorsun, ilerlemeni kendi ölçümünle görüyorsun."
status: "building"
started: 2026-11-08
updated: 2026-12-25
stack: ["JavaScript", "PWA", "Cloudflare Workers", "D1", "Python"]
metrics:
  - label: "Beceri alanı"
    value: "23"
  - label: "Ders"
    value: "1096"
  - label: "Prototip"
    value: "26"
order: 2
---

OKUR'un çıkış noktası The Mentalist'teki Patrick Jane. Yaptıklarının çoğu aslında öğrenilebilir şeyler, bir odaya bakıp neyin yer değiştirdiğini fark etmek ya da bir listeyi sırasıyla hatırlamak gibi. Uygulama bu becerileri yirmi üç alana bölüyor ve her birini günde beş dakikalık bir ders, bir pratik ve bir tekrar olarak veriyor.

## Önce kendi skorunu görüyorsun

Açılışta hesap ya da tanıtım ekranı yok, küçük bir deney var. On kelimeyi önce bildiğin gibi ezberliyorsun, sonra başka on kelimeyi evinin içinde bir yola dizerek. İki skor yan yana çıkıyor. Yukarıdaki demo bunun altı kelimelik hali. Bunu başa koymamın sebebi basit: hafıza sarayının işe yaradığını benden duymaktansa kendi sonucunda görmek daha ikna edici.

![OKUR'un açılışı: önce küçük bir deney, on kelimeyi düz ezber ve hafıza sarayıyla ezberleyip iki skoru karşılaştırma](/projeler/okur/01-deney.webp "Açılış. Bir iki dakika sürüyor, hesap istemiyor.") ![Alan seçimi: Hafıza, Dedektif, İnsan, Hesap, Dikkat ve Okuma](/projeler/okur/02-alan.webp "Deneyden sonra önce hangi alanı geliştirmek istediğini seçiyorsun.")

Bu yaklaşım bütün uygulamaya yayıldı. Her alanın bir ölçümü var, dört hafta sonra ilk günkü skorunla karşılaştırıyorsun. Kanıtı zayıf olan teknikler de öyle etiketleniyor, yani "bilimsel olarak kanıtlandı" diye bir cümle görmüyorsun, hangi kaynağa dayandığını görüyorsun.

## Günde beş dakika

![Hafıza alanının ana sayfası: bugünün beş dakikası, ders ve pratik, dört haftalık ölçüm, altında kurslar](/projeler/okur/03-hafiza.webp "Seçtiğin alan ana sayfan oluyor. Üstte o günün beş dakikası.")

Seçtiğin alan ana sayfan oluyor, diğerlerine istediğin zaman geçiyorsun. Hafıza'yı seçtiysen saraylar, askılar ve kart desteleri orada. Her gün üstte "bugünün beş dakikası" duruyor; mesela bir ders ve bir pratik, ilk sarayı kurmak ve onunla bir liste ezberlemek. Altında ilk ölçümün var, dört hafta sonra aynı ölçümü tekrar yapıp ilk günle karşılaştırıyorsun. Kurslar da konuyu baştan sona sırayla öğreten daha uzun yollar. İlerlemen yalnızca cihazında kalıyor.

## Ne yazılmıyor

İkna, dolandırıcılık, soğuk okuma ve sosyal mühendislik de uygulamada var, ama hep tanıma ve korunma tarafından anlatılıyor: nasıl görünür, neden işe yarar, ne yaparsan kanmazsın. Birine uygulanacak bir tarif, yankesicilik ya da kopya tekniği yazılmıyor. El çabukluğu gibi Patrick Jane'e en yakın becerilerden bazıları da bu yüzden şimdilik dışarıda.

## Yirmi altı prototip

OKUR'u tek dosyalık HTML prototipler olarak büyüttüm. Her prototip bir tur demekti: bir planla başlıyor, ajanlar içeriği ve ekranları yazıyor, ayrı bir inceleme ajanı kontrol ediyor, ben bakıyorum ve sonraki tura geçiyoruz. Yirmi altıncı prototipte yol haritasında bekleyen madde kalmamıştı. Sunucu, ödeme ya da kamera gerektiren yerler prototipte benzetimle yapılmıştı ve öyle etiketliydi; gerçek koda geçişin büyük kısmı bu yüzden taşıma oldu.

Şimdi gerçek kodla bir web betası var, Cloudflare Workers ve D1 üzerinde. İçeriği yine ajanlar yazıyor: bir yazar ajan kursu yazıyor, Codex değişiklikleri kontrol ediyor, hassas kurslarda bir ajan da kaynakları tek tek kontrol ediyor. Günde en fazla dört kurs çıkıyor.

## Nerede

Beta davet kodu istemiyor ama adresini henüz duyurmadım, adı da kesin değil. OKUR çalışma adı; Türkçe kökenli ve İngilizcede de akılda kalan bir ad arıyorum. Hukuk metinleri ve ad oturunca bağlantısını buraya koyacağım.
