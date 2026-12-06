---
title: "NotebookLM Chunker"
summary: "Uzun bir PDF'i başlıklarından bölüp NotebookLM'e ayrı kaynaklar olarak yükleyen, sonra her parça için rapor, slayt, quiz ya da sesli özet sıraya koyan açık kaynak bir araç."
what: "Dört yüz sayfalık bir kitabı veriyorum, başlık başlık kaynaklara bölünmüş bir defter ve her bölüm için ayrı çıktılar alıyorum."
status: "live"
started: 2026-03-07
updated: 2026-11-15
stack: ["Python", "PyMuPDF", "notebooklm-py", "Playwright", "Electron"]
url: "https://github.com/cmlonder/notebooklm-chunker/releases"
repo: "https://github.com/cmlonder/notebooklm-chunker"
metrics:
  - label: "Studio türü"
    value: "9"
  - label: "Son sürüm"
    value: "0.7"
  - label: "Commit"
    value: "81"
order: 4
---

NotebookLM'e uzun bir kitabı tek dosya olarak verince sorulara cevap veriyor ama çıktılar dağılıyor. Dört yüz sayfalık bir kitaptan slayt destesi istediğinde kitabın tamamını tek bir desteye sıkıştırıyor, her bölümün kendi destesi olmuyor. Ben kitabı bölüm bölüm çalışmak istiyordum, her bölümün kendi raporu, kendi quiz'i, kendi sesli özeti olsun. Bunu elle yapmak, yani PDF'i bölmek, parçaları tek tek yüklemek ve her biri için Studio'dan ayrı ayrı istekte bulunmak tek bir kitap için bile bitmeyen bir işti. Chunker bu işi baştan sona yapıyor.

Açık kaynak, MIT lisanslı. Masaüstü uygulaması macOS, Windows ve Linux için GitHub'daki sürümlerde, komut satırı sürümü de PyPI'da. Ben de kendi bilgisayarımda aktif olarak kullanıyorum.

## Başlıktan böl

![Chunker'ın yapı ekranı: 417 sayfalık belge, parça başına en az 2,5 en çok 4 sayfa, tahminen 128 parça, baştan ve sondan atlanacak sayfalar](/projeler/notebooklm-chunker/01-parca.webp "Parça boyu sayfa aralığıyla ayarlanıyor, kesim yeri başlıklardan seçiliyor.")

İşin çekirdeği bölme kuralı. Sayfa sayısına göre düz kesince bir bölüm iki parçanın ortasında kalıyor ve iki parça da yarım bir konuyu anlatıyor. Chunker parça başına en az ve en çok sayfa sınırını alıyor, sonra bu aralığa düşen başlık sınırlarından keseceği yeri seçiyor. PDF'in içindekiler tablosu varsa başlıkların seviyesini oradan okuyor ve aralıkta bir bölüm başı varsa alt başlığa onu tercih ediyor. Her sayfanın üstünde tekrar eden başlık satırlarını ayıklıyor, ön sözü, içindekileri ve dizini baştan ve sondan atlayabiliyorum.

Yukarıdaki demo bu kuralın sadeleştirilmiş hali. Sınırları değiştirince parçalar yeniden kesiliyor; aralığa hiçbir başlık sığmazsa parça sayfadan kesiliyor ve kırmızıya dönüyor.

## Yüklemeden önce bak

![Kaynaklar ekranı: solda parça listesi taslak olarak, sağda seçilen parçanın Markdown metni düzenlenebilir halde](/projeler/notebooklm-chunker/02-kaynak.webp "Her parça yüklenmeden önce okunabiliyor, başlığı ve metni düzeltilebiliyor.")

Bölünen parçalar önce Markdown olarak bir katalogda duruyor. Arayabiliyorum, açıp okuyabiliyorum, başlığını ya da metnini düzeltebiliyorum. Yanlış kesilmiş bir parçayı NotebookLM'e yükleyip sonra oradan silmektense burada görmek çok daha kolay. Bir PDF'in birden fazla bölünmüş sürümünü de tutabiliyorum, her birinin kendi yükleme ve Studio durumu oluyor.

Yükleme her parçayı ayrı takip ediyor. İnternet gidip gelirse ya da işlem yarıda kalırsa baştan başlamıyor, kaldığı yerden devam ediyor. Bölme ve düzenleme kısmı internetsiz de çalışıyor.

## Studio işleri sıraya girer

![NotebookLM ekranı: Legacy Airline Domain defterinde 170 senkronize kaynak, sağda Studio oluşturucuda rapor ve slayt destesi seçenekleri](/projeler/notebooklm-chunker/03-studio.webp "Kaynakları seçip her biri için hangi Studio çıktısının üretileceğini seçiyorum.")

Defter dolunca kaynakları seçip Studio'dan ne istediğimi seçiyorum. Dokuz türün hepsi var: rapor, slayt destesi, quiz, bilgi kartı, sesli özet, video, infografik, zihin haritası ve veri tablosu. Seçili kaynakların hepsi için tek bir çıktı da isteyebiliyorum, her kaynak için ayrı birer tane de. Her türün dili, biçimi ve aynı anda kaç tane çalışacağı ayarlardan geliyor; sık kullandığım istemleri de bir kütüphanede tutuyorum.

![Kuyruk ekranı: 332 iş, 170 slayt destesi, 70 quiz ve 92 bilgi kartı, ilk slayt işinde kota doldu hatası ve yeniden dene düğmesi](/projeler/notebooklm-chunker/04-kuyruk.webp "Kota dolunca o tür bekliyor, diğerleri devam ediyor.")

Ekrandaki defter benim havacılık alanı üzerine çalıştığım defter: 170 kaynak ve her biri için slayt destesi, quiz ve bilgi kartı, kuyrukta toplam 332 iş. Bu kadar işte NotebookLM'in kotasına mutlaka takılıyorsunuz. Kuyruk bu yüzden türe göre çalışıyor; slayt kotası dolunca sadece slayt işleri bekliyor ve kendi kendine yeniden deniyor, quiz'ler ve kartlar akmaya devam ediyor. Kuyruktan çıkan işler NotebookLM tarafında işlenmeye devam ediyor, bitenleri de uygulamanın içinden açıp bakabiliyorum.

## Komut satırı ve hesaplar

Aynı motor `nblm` adıyla komut satırında da var. `nblm run` bir iş akışı dosyasını baştan çalıştırıyor, `nblm resume` yarıda kalanı sürdürüyor, `nblm studios` da daha önce yüklenmiş bir deftere sonradan yeni Studio çıktıları ekliyor. Birden fazla Google hesabıyla çalışabiliyor, her komut hangi profille çalışacağını alıyor.

NotebookLM'in resmî bir API'si yok, Chunker bu yüzden açık kaynak `notebooklm-py` kütüphanesinin üstünde duruyor ve girişi bir tarayıcı penceresinden yapıyor. 0.7 sürümüyle masaüstü uygulaması kendi motorunu da içinde taşıyor; artık Python, pip ya da Playwright kurmadan indirip açmak yetiyor. Uygulama imzalı değil, macOS'ta ilk açılışta Gizlilik ve Güvenlik ayarından bir kez izin vermek gerekiyor.
