---
title: "RewindBPF"
summary: "Ajanı tek kullanımlık bir dosya sistemi katmanında çalıştırıyor; iş bitince değişiklikleri ya çöpe atıyorsun ya da onaylıyorsun."
what: "Ajan rahatça çalışıyor, sen sonunda neyi değiştirdiğini fark olarak görüp karar veriyorsun."
status: "shipped"
started: 2026-07-17
updated: 2026-07-22
stack: ["Go", "eBPF", "OverlayFS", "Landlock", "cgroup v2", "Codex"]
url: "https://rewind.cmlonder.com"
repo: "https://github.com/cmlonder/rewind-bpf"
event:
  name: "OpenAI Build Week"
  url: "https://devpost.com/software/rewindbpf"
metrics:
  - label: "Gün"
    value: "6"
  - label: "Commit"
    value: "213"
  - label: "Tam zorlanan platform"
    value: "1 / 3"
order: 4
---

OpenAI Build Week için altı günde, 213 commit'le yaptığım bir prototip. Ürüne dönüşmedi ama fikri o haftadan sonra da aklımda kaldı.

## Problem

Dosya sistemine yazabilen bir ajan, farkında olmadan kaynak klasörü silebilir, bir yapılandırmanın üzerine yazabilir ya da `.env` dosyasını okuyabilir. Genelde yasaklı komutlar listesi tutuluyor ama bu listenin etrafından dolaşmak kolay, her çalıştırmadan önce bütün projeyi kopyalamak da pahalı.

## Fikir

RewindBPF sınırı başka bir yere koyuyor. Gerçek çalışma alanı değişmeyen alt katman olarak kalıyor, ajan normal bir klasör görüyor ama yaptığı her yazma ve silme tek kullanımlık bir üst katmana gidiyor. İş bitince ya üst katmanı çöpe atıyorsun ya da çakışma kontrolünden geçirip ana klasöre alıyorsun. Okuma tarafını ayrı bir politika yönetiyor; `.env` gibi dosyaları tek tek saymak yerine desenle engelliyorum.

Git'in yerine geçmiyor. Git bilerek attığın commit'i korur, Rewind ise henüz commit edilmemiş anı koruyor; takip edilmeyen dosyalar, ikili dosyalar ve geçici dosyalar da buna dahil.

## Neyi geri almıyor

Sadece korunan çalışma klasörünün içini geri alıyor. Veritabanına yazılanı, bulut API çağrısını, dışarı giden ağ isteğini ve klasör dışındaki dosyaları geri almıyor; ajan dışarıya bir istek attıysa üst katmanı silmek o isteği geri getirmiyor. Hackathon sunumlarında bu kısım genelde atlanıyor.

## Neden "1 / 3 platform"

Asıl platform Linux. Yazma anında kopyalama için OverlayFS, okuma kısıtı için Landlock, dosya sistemi izleme için eBPF, süreç izolasyonu için cgroup v2 kullanıyorum ve yetki isteyen bütün testler Ubuntu 24.04 sanal makinesinde çalışıyor.

macOS'ta APFS kopyalarıyla çalışan bir yol var; denetleyici, panel, fark dökümü ve geri alma çalışıyor ama çekirdek seviyesinde zorlama yok. Windows'ta ise sadece temel bir sözleşme var. Metriklerde "çapraz platform" yerine 1 / 3 yazmamın sebebi bu.

## Ajanla yaptım

Projeyi Codex'te yaptım, mimari ve kod incelemesi için GPT'yi kullandım. Altı günde 172 Go dosyasını tek başıma yazmadım, ajan güvenliği üzerine bir projede bunu saklamak da tuhaf olurdu.

Bu projeden aklımda kalan şu oldu: ajana sınır koyarken hangi komutu yasaklayacağından önce yazdığı şeyin nereye gittiğine bakmak gerekiyor, gerisi zaten oradan çıkıyor.
