---
title: "quotaboard"
summary: "Kullandığım bütün yapay zekâ araçlarının kotasını, harcamasını ve yedek planını tek sayfada gösteren, kendi bilgisayarımda çalışan bir pano."
what: "Hangi kotanın ne zaman biteceğini ve ne zaman dolacağını, ajanların o sırada nereye geçeceğini tek bakışta görüyorum."
status: "building"
started: 2026-11-01
updated: 2026-12-05
stack: ["Python", "HTML", "launchd", "MCP"]
metrics:
  - label: "İzlenen sağlayıcı"
    value: "7"
  - label: "Dış bağımlılık"
    value: "0"
  - label: "Commit"
    value: "36"
order: 6
---

Bir noktadan sonra aynı anda Claude Code, Codex, iki hesapla Antigravity, OpenRouter, NotebookLM, GitHub Copilot ve Higgsfield kullanır hale geldim. Her birinin kotası farklı bir pencerede doluyor: Claude beş saatte bir, Antigravity hem beş saatlik hem haftalık, Codex aylık, OpenRouter günlük. Hangisinin ne zaman biteceğini kafamda tutamıyordum, her seferinde beş ayrı uygulamaya bakıyordum. quotaboard bu soruyu tek sayfada cevaplamak için çıktı.

Henüz herkese açmaya hazır değil. Repo duruyor ama benim makinemin varsayımlarıyla yazılmış yerleri var, başkasının kurup kullanabileceği hale gelmeden link vermek istemiyorum. Buradaki ekranlar da benim bilgisayarımdaki canlı sayfadan.

## İlk soru "ne bitecek"

![quotaboard'un genel bakış ekranı: beş kota sıfırlanmadan bitecek, en yakın bitiş Claude'un beş saatlik penceresi, bir saat otuz sekiz dakika sonra](/projeler/quotaboard/01-genel.webp "Sayfa açılınca önce tek cümle ve bir geri sayım geliyor.") ![Kotaların tek zaman ekseninde şeritleri: Claude, iki Antigravity hesabı ve Higgsfield, her birinde ne zaman biteceği ve ne zaman dolacağı](/projeler/quotaboard/02-kota.webp "Her kotanın son saatleri ve bu hızla gidişi aynı eksende.")

Sayfa açılınca grafik değil bir cümle görüyorum: kaç kota sıfırlanmadan bitecek, ilk biten hangisi, ne zaman bitiyor ve ne zaman geri geliyor. Altında bir geri sayım var. Ondan sonra "yakıt şeritleri" geliyor; her sağlayıcının her penceresi için bir satır, hepsi aynı zaman ekseninde. Satırda son saatlerde ne kadar harcandığı, bu hızla nereye gittiği, boş kalacağı aralık ve dolacağı an çiziliyor. En önce biten en üstte duruyor.

Hız tahmini son sıfırlamadan beri alınan okumalardan hesaplanıyor ve sayfada "tahmin" diye yazıyor. Panoda bir kuralım var, her sayı nereden geldiğini söylüyor. Claude'un yüzdesi Claude Code'un kendi durum satırından geliyorsa öyle yazıyor, okuma gelmeden önce harcamadan tahmin ediyorsa onu da söylüyor. Bir sağlayıcının eklentisi var diye bağlı gösterilmiyor, gerçekten okunabilen bir kota varsa görünüyor.

## Yedekler

Bu işin asıl sebebi aslında ajanlar. Bunu yaptığımda Multica üzerinde çalışan geliştirici, içerik üreticisi, inceleyici gibi rollerde ajanlarım vardı ve gece de çalışıyorlardı. Birinin modelinin kotası bitince iş durmasın diye her ajanın bir yedek zinciri var.

![Yedekler ekranı: Geliştirici ajanı kendi modeli Claude'da, zincirde sırayla Codex ve iki Antigravity hesabı, her birinde kalan yüzde](/projeler/quotaboard/03-yedek.webp "Her ajanın zinciri ve şu an nerede çalıştığı. Kırmızı satır, kendi kotası sıfırlanmadan bitecek ajan için öneri.")

Ekranda her ajanın kendi modeli, sıradaki yedekleri ve her yedekte ne kadar yer kaldığı görünüyor. Geliştirici kendi modelinde ama o kota sıfırlanmadan bitecekse sayfa bunu kırmızıyla söylüyor ve en çok yeri olan yedeği öneriyor. Buradan tek tıkla ajanı yedeğe alabiliyor ya da geri döndürebiliyorum, zinciri de buradan düzenleyebiliyorum.

Şunu baştan kararlaştırdım: quotaboard kendi kendine kimseyi bir yerden bir yere taşımıyor. Sayfadaki her eylem önce onay istiyor ve sayfa hiçbir veriyi silmiyor, para harcamıyor. Otomatik geçişi ayrı bir bekçi betiği yapıyor; pano onun durumunu gösteriyor ve onun komutlarını çağırıyor. Bir de altı saatte bir çalışan bir dengeleme işi var. Zinciri, sıfırlanmasına en çok yer kalan yedek başa gelecek şekilde yeniden sıralıyor ve sürekli gidip gelmesin diye on beş puanlık bir pay bırakıyor. Ücretli bir katmanı hiçbir zaman zincire eklemiyor.

Yukarıdaki demo bunun küçük bir kopyası. Başlangıç değerleri o geceki okumadan; saati ileri sardığında Claude'un penceresi bitiyor, Geliştirici Codex'e geçiyor, Claude dolunca kendi modeline dönüyor.

## Para nereye gidiyor

![Harcama ekranı: son yedi günün saat saat ısı haritası, gün ve iş türüne göre çubuklar, gün gün model dağılımı](/projeler/quotaboard/04-harcama.webp "Son yedi günde hangi saatlerde yandığı, hangi işin yaktığı ve hangi modelin.")

Harcama ekranında üç grafik var. Üstteki ısı haritası son yedi günü saat saat gösteriyor, ben ne zaman yoğun çalışıyorum ya da ajanlar gece ne zaman yakıyor, oradan görünüyor. Ortadaki çubuklar günü işin türüne bölüyor: Multica ajanları, uzun süren oturumlar, benim etkileşimli çalıştığım oturumlar ve zamanlanmış işler. Alttaki de gün gün hangi modelin ne kadar tuttuğunu. Oturum bazında bir tablo da var, israfı düz kurallarla işaretliyor; mesela tek bir oturum günün harcamasının büyük kısmını tek başına yaptıysa "yeni oturum aç" diye not düşüyor.

Kota sıfırlanmadan önce kullanılmadan kalacaksa macOS bildirimi de geliyor. Haftalık ve aylık pencerelerde, sıfırlanmaya üç gün, bir gün, altı saat ve bir saat kala, en az yüzde yirmi beşi boştaysa. Sayfa kapalı olsa da geliyor.

## Nasıl çalışıyor

Python'un standart kütüphanesiyle yazılmış küçük bir sunucu ve tek bir HTML sayfasından ibaret. Derleme adımı yok, dışarıdan bir kütüphane ya da CDN çağırmıyor. Yalnızca `127.0.0.1` üzerinde dinliyor, kendine ait bir hesap ya da API anahtarı istemiyor; makinede zaten kurulu olan komut satırı araçlarını ve dosyaları okuyor. Codex'in limitlerini model çağırmadan kendi sunucusundan, Antigravity'ninkileri her hesap için `agy` aracından, Copilot'unkini `gh` üzerinden alıyor; token'ı pano hiç görmüyor.

Ajanlar da aynı bilgiyi okuyabilsin diye yanında küçük bir MCP sunucusu var. Sayfa Türkçe ve İngilizce, açık ve koyu temalı; klavyeden `1` ile `5` arası bölümler arasında geziyor.

Açmadan önce bitirmem gereken şey kurulum. Şu an config'in büyük kısmı benim düzenime göre; başka biri kendi araçlarını bağlayıp hangisinin gerçekten okunabildiğini görebilmeli. O kısım bitince repoyu açık hale getirip burada linkini veririm.
