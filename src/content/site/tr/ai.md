---
title: 'Yapay zeka kullanımı'
description: 'Bu sitede "ai üretimi" etiketi ne demek, hangi içerikleri ajan yazıyor.'
updated: 2026-12-05
---

Kısaca: **etiketi olmayan yazıları ben yazıyorum. "ai üretimi" etiketi olanları bir ajan yazıyor.** Bu sitede ajanın yazdığı iki şey var: Radar bültenleri ve NotebookLM'den çıkardığım kitaplar.

## Benim yazdıklarım

Etiket yoksa fikir ve cümle benim. Araştırırken, kod yazarken ya da metni gözden geçirirken model kullanıyorum, bunu saklamıyorum. Ama birinci tekil şahısla kurulan, bir görüşü savunan her cümleyi ben yazıyor ya da anlatıp kendi sesime çevirtiyorum, sonra okuyup düzeltiyorum. Sadece yazım ve dil bilgisi düzeltmesi için model kullandığım yazıya etiket koymuyorum. Bu çizgiyi [Simon Willison'ın yazısından](https://simonwillison.net/2026/Mar/1/ai-writing/) aldım.

(Bir not: bu sitenin ilk halinde AI'nin yazdığı ama etiket taşımayan yer tutucu yazılar vardı. 5 Aralık 2026'da hepsini sildim.)

## Ajanın yazdıkları

Radar bültenlerini her gün bir ajan yazıyor. Konuyu, kaynakları nereden seçeceğini ve formatı ben belirledim; cümleler onun. Burada iki kuralım var:

- Her iddianın kaynağı metinde numaralı, linki sayfanın sonunda. Doğrulamayı okura bırakıyorum.
- Ajanın "doğruladım" demesine güvenmiyorum. Bir keresinde açamadığı bir sayfanın adresini tahmin edip bir Google arama linkine sardı ve "profilden çekildi" yazdı. Bu talimatla düzelen bir şey değil, ajanın yapamadığı bir şey. O yüzden metinde "doğrulandı" gibi bir ifade yok; sadece iddia ve kaynağı var, kontrolü okur yapıyor.

## Etiket nerede görünüyor

Ajanın yazdığı sayfada tarihin yanında kesikli çerçeveli bir **ai üretimi** işareti var. Aynı işaret liste kartlarında ve menüde de çıkıyor, tıklayınca bu sayfaya geliyor.

<figure class="ai-ornek" data-kim="biz">
  <div class="ornek-kart ornek-biz" aria-hidden="true">
    <span class="ornek-baslik"></span>
    <span class="ornek-kunye">21 Eylül 2026 <span aria-hidden="true">·</span> <span class="ornek-pill">ai üretimi</span></span>
  </div>
  <figcaption>Bu sitede işaret künyede, tarihin yanında.</figcaption>
</figure>

Makineler için de aynısı var: işaretli sayfalarda `<meta name="ai-disclosure" content="ai-generated">`, Markdown aynasında `AI: ai-generated` satırı, RSS ve JSON-LD'de IPTC'nin [`trainedAlgorithmicMedia`](http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia) tanımı.

Meta ve YouTube da aynı yolu seçti; içeriği gizlemek yerine nereden geldiğini etiketliyorlar ([Meta](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/), [YouTube](https://blog.youtube/news-and-events/disclosing-ai-generated-content/)).

## Hata görürseniz

Bir bültende ya da kitapta yanlış bir bilgi görürseniz [GitHub'da issue açın](https://github.com/cmlonder/cmlonder.github.io/issues) ya da yazının altına yorum bırakın. Ajanın kaçırdığı her hata, kuralları düzeltmem için bir örnek oluyor.
