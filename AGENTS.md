# cmlonder.com

Cemal Önder'in kişisel sitesi. Astro 7, statik çıktı, GitHub Pages.
İçerik Markdown dosyaları olarak repoda durur — ajanların yazı ekleyip
düzenlemesi bu yüzden birinci sınıf bir kullanım senaryosudur.

> `CLAUDE.md` bu dosyaya symlink'tir. Tek kaynak; ikisini senkronize etmeye çalışma.

## Geliştirme

```bash
pnpm dev      # arka planda: pnpm astro dev --background
pnpm build    # dist/ üretir — şema ihlalleri ve tip hataları burada patlar
```

`pnpm astro dev stop | status | logs` ile arka plan sunucusu yönetilir.

**Değişiklikten sonra her zaman `pnpm build` çalıştır.**

## Mimari kararlar (değiştirmeden önce oku)

**İçerik tipi = olgunluk seviyesi, konu değil.** Dört koleksiyon konuya göre
değil, yazının ne kadar pişmiş olduğuna göre ayrılır:

| Koleksiyon | Ne | Uzunluk |
|---|---|---|
| `essays` | Bitmiş argüman. İddialı, fikir değiştirmeyi amaçlar | 1000+ kelime |
| `notes` | Sesli düşünme. Bitmemiş, çoğu zaman yanlış | 200-800 kelime |
| `playbooks` | Tekrarlanabilir karar. Sabit şablon | 500-1500 kelime |
| `signals` | Link + neden önemli. İki cümle, fazlası değil | 100 kelimeden az |

Ayrıca `library` var: okuma listesi. Diğerlerinden farklı — tarihi, konusu ve
kendi yazı sayfası yok. Sadece anasayfada ve `/library`'de kart olarak görünür.
Alanları: `title`, `author`, `year`, `note` (tek cümle), `url`, `order`.

**Konular ayrı bir eksen.** `src/config.ts` içindeki `TOPICS` altı sabit
sütundur ve zod enum'u olarak zorunludur. Yeni konu uydurma — build patlar.
Serbest konu gerekiyorsa `topics`'e yeni bir kebab-case ad ekle; `check-topics` ikizleri yakalar.

**Çeviri opsiyoneldir.** Aynı slug iki dilde varsa otomatik bağlanır. Bir yazı
tek dilde yaşayabilir. Kullanıcı açıkça istemedikçe çeviri üretme.

**Site iki dilde yayında** (20 Ara 2026, Cemal'in kararı: aşamalı açılış, kök adres
İngilizce). Kök adres İngilizce anasayfa, Türkçe `/tr/` altında. `SITE.defaultLocale`
**'en' kalmalı**: URL biçimini o belirliyor (İngilizce prefix'siz, Türkçe `/tr/`),
çevirmek yayındaki her Türkçe adresi kırar. Tek dile dönmek gerekirse iki düğme birlikte
çevrilir: `src/config.ts` → `SITE.liveLocale` ve `astro.config.mjs` → `TEK_DIL`.

Kurallar:

- **Arayüzde yapılan her değişiklik iki dilde yapılır.** Yeni metin hem `tr` hem `en`
  sözlüğüne girer; yalnız Türkçe metin eklemek İngilizce sayfada Türkçe bırakır.
- İki dilde aynı olan sayfalar `src/layouts/sayfa/` altında tek layout: `lang` prop'u
  alır, metinleri dosyanın başındaki `T = { tr: {...}, en: {...} }[lang]` sözlüğünden
  okur. `src/pages/` ve `src/pages/tr/` altındaki dosyalar yalnızca o layout'u çağıran
  ince sarmalayıcıdır.
- Proje oyuncakları (`src/scripts/projeler/`) dili `<html lang>`'dan okur:
  `dil.ts` → `EN`, `dil(tr, en)`, `sozluk({...})`.
- İngilizce metinler Cemal'in İngilizce sesiyle yazılır:
  `/mnt/project-files/ses-hafizasi/cemal-english-voice.md`. Sayfada "çeviri gözden
  geçirilmedi" uyarısı **gösterilmez** (Cemal, 17 Ara); `reviewed` alanı yalnız iç takip.
- Radar 2. aşamada İngilizceye açıldı (24 Ara 2026): `/radar` yalnız çevrilmiş sayıları
  gösteriyor, çevrilmemiş sayının eski adresi `/tr/radar/...`'ya yönleniyor (ayrıntı Radar
  bölümünde).
- Şimdilik yalnız Türkçe olanlar: etkileşimli kitap (slaytların metni görüntünün
  içinde; EN sayfalarda İngilizce başlık + "In Turkish for now", `src/data/kitap-en.ts`),
  vurgu yorumları (worker yalnız `/tr/` anahtarı kabul ediyor), Esma'daki isimlerin
  anlamları (dinî metin, modelle çevrilmez).
- `llms.txt` ve `/llms-full.txt` İngilizce indeks üretiyor.
- Kapalı dil modunda (`TEK_DIL = true`) `Base.astro` kapalı dilin sayfalarını `noindex`
  yapar ve sitemap yalnız açık dili alır; iki dil modunda hreflang kendi dilini, öbür
  dili ve `x-default`'u (İngilizce) basar.

**Renk sadece `src/styles/tokens.css` içinde tanımlanır.** Başka hiçbir dosyada
ham hex olmamalı. Token eklersen açık ve koyu temanın ikisini de tanımla ve
kontrastı ölç (gövde metni en az 4.5:1).

## Dosya düzeni

```
src/
  config.ts              Tek doğruluk kaynağı: koleksiyonlar, konular, etiketler, intro
  content.config.ts      Zod şemaları
  content/<koleksiyon>/<dil>/<slug>.md
  lib/content.ts         Dil-duyarlı sorgular, çeviri eşleme, URL üretimi
  lib/routes.ts          getStaticPaths üreteci (en ve tr tek yerden)
  layouts/               Base, EntryPage, ListPage, AnaSayfa (iki dilin anasayfası), sayfa/ (iki dilli sayfa layoutları)
  components/            EntryCard, ThemeToggle, StructuredData
  pages/                 en kökte, tr /tr/ altında
  styles/tokens.css      Renk, tipografi, boşluk token'ları
```

## Yazı ekleme

Dosya yolu: `src/content/<koleksiyon>/<dil>/<slug>.md`
Slug: kebab-case, İngilizce, ASCII, tarih içermez.

Her koleksiyonda zorunlu frontmatter:

```yaml
title: string
description: string     # tek cümle; liste sayfalarında ve meta description'da kullanılır
pubDate: YYYY-MM-DD
topics: [...]           # TOPICS enum'undan en az bir tane
```

Opsiyonel: `updatedDate`, `draft` (varsayılan false), `audience`, `ai`

Koleksiyona özel zorunlu alanlar:

| Koleksiyon | Ek alan |
|---|---|
| `essays` | `featured: boolean` (varsayılan false) |
| `notes` | `status`: seedling, budding veya evergreen (varsayılan seedling) |
| `playbooks` | `problem: string` ve `context: string` — ikisi de zorunlu |
| `signals` | `url: string` (geçerli URL) ve `source: string` — ikisi de zorunlu |

`playbooks` gövdesi şu başlıkları bu sırayla içermeli:
`## Problem`, `## Context`, `## Approach`, `## Tradeoffs`, `## When this stops working`

## Makine tarafı (otomatik üretiliyor, elle düzenleme)

| Yol | Ne |
|---|---|
| `/<koleksiyon>/<slug>.md` | Her yazının ham Markdown aynası |
| `/llms.txt` | Ajanlar için site özeti ve öne çıkan içerik |
| `/llms-full.txt` | Her dildeki her girdinin tam indeksi |
| `/rss.xml`, `/tr/rss.xml` | Besleme |
| `/sitemap-index.xml` | Sitemap (`.md` aynaları hariç) |
| JSON-LD | Her yazıda BlogPosting/TechArticle artı Person |

Yeni koleksiyon eklersen şu üretenleri de güncelle:
`src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts`,
`src/pages/[collection]/[...slug].md.ts` ve Türkçe karşılığı.

## Radar — makine üretimi bölge

`/radar` diğer koleksiyonlardan **kategorik olarak farklı**: metni bir ajan
yazıyor. Bu yüzden kardeş bir bölüm değil, ayrı bir bölge — ana RSS'e karışmaz,
anasayfa ızgarasında durmaz, kendi beslemesi vardır.

**Ajanın kendi güven beyanına güvenilmez.** Çıktı yalnızca iddia + kaynak URL +
kaynak bağlantısı içerir; doğrulama okura bırakılmıştır:

```bash
pnpm verify:radar    # her kaynağı çeker, beklenen değer metinde mi diye bakar
```

Sonuç `src/data/radar-verification.json`'a yazılır, sayfa oradan okur.
Doğrulanamayan iddialar **silinmez** — gövdeden önce ayrı bir kutuda listelenir.

Neden böyle: ajan URL çekemiyor. Çekemediği bir sayfanın adresini tahmin edip
Google arama linkine sarıp "profilden çekildi" dediği gözlendi. Bu bir talimat
sorunu değil, yetenek sınırı. Detay: `/ai` sayfası.

### Seriler

Radar bir bölüm değil, **bölge**. İçinde adlandırılmış seriler var; her seri
ayrı bir ajan görevine ve Drive'da ayrı bir klasöre karşılık gelir.

```
src/content/radar/<seri>/<YYYY-MM-DD>.md      koleksiyon 'radar'   (Spark'ın Türkçe aslı)
     -> /tr/radar               (seriler)
     -> /tr/radar/<seri>        (o serinin bültenleri)
     -> /tr/radar/<seri>/<tarih>
src/content/radar-en/<seri>/<YYYY-MM-DD>.md   koleksiyon 'radarEn' (İngilizce çeviri)
     -> /radar, /radar/<seri>, /radar/<seri>/<tarih>
```

**İki dil (2. aşama, 24 Ara 2026).** Türkçe asıl `/tr/radar` altında, İngilizce kök
`/radar` yalnız çevrilmiş sayıları listeliyor. Kimlik (`<seri>/<tarih>`) iki koleksiyonda
aynı; fotoğraflar (`radar-foto.json`) ve OG görseli kimlikten bulunuyor. Sayfa mantığı
`src/layouts/radar/` altında (`RadarAna`, `RadarSeri`, `RadarSayi`, `RadarListe`, hepsi
`lang` alıyor); `src/pages/radar/` ve `src/pages/tr/radar/` ince sarmalayıcı. Bileşenler
(`RadarKart`, `RadarMeta`, `RadarGorsel`, `RadarFoto`, `RadarPano`, `Kivilcim`, `RadarOyun`)
`lang` prop'u alıyor; seri adları `RADAR_SERIES_EN`'de (RADAR_SERIES'e alan eklenmedi,
`scripts/lib/series.mjs` o bloğu regex'le okuyor), `radarSeriAdi(seri, lang)` ile okunur.
Adres için `radarYol(lang, ...)` (lib/radar.ts) kullan, `/radar/...` elle yazma.

- **Eski adresler kırılmıyor:** çevirisi olmayan her Türkçe sayı için `/radar/<seri>/<tarih>`
  yine üretiliyor ama `Yonlendir.astro` ile `/tr/radar/...`'ya yönleniyor (meta refresh +
  canonical + noindex). İngilizce sayısı olmayan seri, kategori ve konu sayfaları da aynı.
- **Makine uçları yerinde ve Türkçe:** `/radar/series.json`, `/radar/kullanilmis.txt`,
  `/radar/rss.xml`, `/radar/<seri>/rss.xml` (aboneler ve `NEWSLETTER.lists` bunları okuyor).
  Aynı Türkçe beslemeler `/tr/radar/rss.xml` ve `/tr/radar/<seri>/rss.xml`'de de var;
  İngilizce besleme `/radar/en.xml`. Türkçe beslemelerde bağlantı `/tr/radar/...`, guid eski
  `/radar/.../` adresi (değişirse okuyucular her sayıyı yeni sanar). Hepsi `lib/radar-rss.ts`.
- **Çeviri kapısı:** `node scripts/check-radar-ceviri.mjs [seri/tarih]` İngilizce dosyanın
  aslına sadık olduğunu makinece denetler (kimlik alanları, `translationOf` = Türkçe dosyanın
  sha256'sının ilk 16 hanesi, bağlantılar, dipnotlar, alıntılar birebir, sayılar, başlık
  sayısı ve son başlık `## Sources`). Türkçe bülten değişirse çeviri bayat sayılır.
- **Çeviri yardımcısı:** `node scripts/radar-cevir.mjs eksik | istem <seri/tarih> | yaz
  <seri/tarih> <dosya>`. Çeviriyi kendisi yapmaz: eksikleri listeler, çevirmen modelin
  istemini basar, çıktıyı `src/content/radar-en/`'e yazıp kapıdan geçirir (geçmezse siler).
  Talimat `scripts/radar-ceviri-ajan.md`. Türkçe bültenlere dokunulmaz.

Yeni seri açmak: `pnpm radar:seri <slug> "<Seri Adı>" "<açıklama>"` — `src/config.ts` ->
`RADAR_SERIES` içine tek girdi yazar, başka bir şey değişmez. Bilerek elle: Spark'ın dosya
adındaki bir yazım hatası sessizce yeni seri açmasın; bilinmeyen ad Drive'da kuyrukta kalır.
Seri `series.json` yayına çıkmadan (push + deploy) Apps Script eşleştiremez. Anasayfa ve
`/tr/radar` listesi seriyi ilk bülten gelene kadar göstermez; `/tr/radar/<slug>` sayfası hemen vardır.
Drive klasörünü Apps Script ilk bültende kendisi açıyor, `src/content/radar/<seri>/`
klasörünü de `check-radar.mjs` oluşturuyor.

`RADAR_SERIES` **iki tarafın ortak sözlüğü**: site onu `/radar/series.json`
olarak yayınlıyor, Drive'daki Apps Script oradan okuyor. Seri listesi
`.gs` dosyasında yok — kopya tutmuyoruz.

**Tekrar seçimi için `/radar/kullanilmis.txt`** (12 Ara 2026). Spark URL çekemiyor ve
hafızası yok, prompt'taki "yayımlananı seçme" kuralı listeyi görmeden çalışmıyordu. Site
her serinin kimlik alanlarını (arxiv, repo, game, subjects) bu dosyada yayınlıyor; Apps
Script `listeyiGuncelle()` her sabah 05:00'te onu Drive ana dizinine
`Radar-Kullanilmis-Konular.md` olarak yazıyor. 24 Ara 2026'dan beri ayrıca seri başına kısa dosyalar
yazıyor (`Radar-Kullanilmis-Solo-SaaS.md`, `-GitHub.md`, `-Indie.md`, `-Makale.md`); her prompt
yalnız kendi dosyasını okuyor, çünkü 31 KB'lık tek dosyada Spark Indie bölümüne inmeden yayımlanmış bir oyunu yeniden seçti.
Prompt'lar ayrıca yalnız 2026 ve sonrası konu istiyor. Spark işleri 07:00-08:00 arasında
koştuğu için `bultenleriIsle` 09:00'da.

**Spark dosyayı Drive'ın ana dizinine yazıyor**, klasöre değil:

```
<Seri Adı>-PARSE-YYYY-MM-DD.md      örn. Solo-Girisimci-Bulteni-PARSE-2026-09-18.md
```

Apps Script addaki seri adını normalleştirip (`Türkçe harf katlanır, harf ve
rakam dışındaki her şey atılır`) `series.json` ile eşleştiriyor, GitHub'a
itiyor, sonra Drive'da seri klasörüne `<tarih>.md` olarak taşıyor. Eşleşmeyen
ad taşınmıyor ve gönderilmiyor — sessizce yanlış klasöre düşmesindense
kuyrukta kalması iyi. Ana dizindeki diğer dosyalara `-PARSE-` kalıbı
olmadığı için dokunulmuyor.

Sıra şu yüzden önemli: **önce GitHub, sonra taşıma.** Push patlarsa dosya ana
dizinde kalıyor ve ertesi gün tekrar deneniyor; bu yüzden ayrıca
"gönderildi mi" defteri tutulmuyor.

Ortak sözleşme (dosya adı, frontmatter, gövde, kaynak, görülmüş hatalar):
`.claude/skills/radar-bulten/SKILL.md` — Spark'a da aynı dosya skill olarak veriliyor.

### Görseller ve mini oyun (2026-12-06)

Bülten görseli fotoğraf değil, içerikten çizilen SVG sahne: `RadarGorsel.astro`
(seri başına sahne; konu, repo, arXiv, gelir `lib/radar.ts`'ten). Indie Oyun
Bülteni'nde görsel `RadarOyun.astro` + `scripts/radar-oyun.ts`: bültenin piksel
yaratığıyla oynanan beş seviyeli mini oyun. **Oyun yalnızca `/radar` anasayfasında**
(`RadarKart oyun`); bülten ve seri sayfasında oyun yazıya aitmiş gibi okunuyordu,
orada fotoğraf ya da durağan sahne var (Cemal, 6 Ara). Hareketler yalnızca opacity/transform,
ekrana girince başlar, `prefers-reduced-motion`'da durur. Cemal bu tür etkileşimi
uygun her yerde istiyor.

### Fotoğraflar (2026-12-07)

Her bültenin üstünde, gövdesinde ve kartında gerçek görsel var: `src/data/radar-foto.json`
(id -> görseller), dosyalar `public/radar/foto/<seri>/<tarih>/NN.webp` + `NN@560.webp`.
Sıra: konunun kendi görseli (README, arXiv figürü, Steam ekranı, ürün sitesi), sonra logo,
en son üretilmiş görsel. Ölçü Ehl-i Sünnet: kadın, içki, kumar, domuz, put ya da başka dinin
ibadet sembolü görünen, müstehcen ya da AI kokan görsel konmaz (Raflar kapakları dahil); elenenler
`scripts/data/radar-foto-red.json`'da, tekrar önerilmez. Fotoğrafı olmayan bülten eski SVG
sahnesinde kalır.

Günlük iş Cemal'in Mac'inde yerel bir Claude Code zamanlanmış işi (12 Ara'dan beri; Multica
kapatıldı): her gün 11:00 (İstanbul) o güne kadar gelen bültenler için aday toplar, öneriyi CLI ile
`santral oner`'in seçtiği Claude dışı modele yaptırır (Antigravity, Codex ya da başkası), seçilenleri Claude yukarıdaki kurallarla
denetler, yerleştirir, build edip `main`'e iter (deploy push'la başlar), ardından
Radar çevirisini yapar (`scripts/radar-ceviri-ajan.md`). Talimatı
[`scripts/radar-foto-ajan.md`](./scripts/radar-foto-ajan.md). GitHub Actions'ta değil, çünkü
Cemal işin kendi makinesindeki ajanında koşmasını istiyor. Uygun görsel çıkmayan bülten
manifest'e boş liste olarak yazılır, ertesi gün yeniden denenmez; tekrar denemek için o satırı sil.

```bash
node scripts/radar-foto.mjs hazirla --eksik   # manifest'te kaydı olmayan bültenler
node scripts/radar-foto.mjs topla             # ağ ister: Mac'te (bulut sandbox'ta değil)
node scripts/radar-foto.mjs sec               # isteğe bağlı: API ile seçim (ANTHROPIC_API_KEY); ajan bunu kendisi yapıyor
node scripts/radar-foto.mjs yerlestir
node scripts/radar-foto.mjs kontakt           # elle bakmak için numaralı temas kâğıtları
node scripts/radar-foto.mjs eksik
```

### Yeni bülten ekleme

```bash
pnpm radar solo-founder <spark-ciktisi.md>
pnpm verify:radar
pnpm verify
```

**Frontmatter'ı Spark yazıyor.** `check-radar.mjs` doğruluyor ve sınıflandırmayı
`scripts/lib/radar-topics.mjs` sözlüğünden geçiriyor: `tags` -> `topics`, İngilizce/Türkçe
ikizler tek ada, kategoriyle aynı konu düşer. Yeni ikiz görürsen sözlüğe ekle; `check-topics`
sözlükteki bir takma adın içerikte kaldığını hata sayar. Türkçe kesme
işareti (`BuiltWith'in`) elle tırnaklanan YAML'ı bozuyor — bu hata hem ajanda
hem bu repoda ayrı ayrı gerçekleşti.

Ajanın sözleşmesi: iki çitli blok, arada serbest metin.

````
```radar
date: 2026-09-16
title: ...
summary: ...
```

... gövde ...

```claims
iddia | url | tarih | tür | aranacak
Pieter Levels ~3M $ ARR | https://... | 2025-10-29 | İkincil analiz | 3M
Post Bridge 55.175 $ MRR |  |  | TrustMRR — derin link yok |
```
````

`aranacak` = kaynak metninde aranacak değer. Boşsa kapı doğrulayamaz.

Ayrıştırıcı **sessizce devam etmez**: blok eksikse, alan sayısı tutmazsa,
URL geçersizse veya Google arama linkiyse durur. Yarım ayrıştırıp yanlış veri
üretmektense hata vermeyi tercih eder.

## Ne nereye yazılır

Editoryal rehber **[WRITING.md](./WRITING.md)** içinde: hangi içerik hangi
bölüme ait, başlık nasıl atılır, ne yazılmaz. Bir girdi eklerken oradaki
tanımlara uy — özellikle `signals` iki cümle, `playbooks` son başlığı atlamaz,
`notes` emin olmadığını söyler.

## Tasarım kuralları

Yeni sayfa, bölüm ya da bileşen yaparken **[DESIGN.md](./DESIGN.md)**'ye uy:
görsel önce gelir, PowerPoint tarzı diyagram yok, her proje oynanabilir bir
sahne, her ana sayfada konusuna bağlı küçük animasyon (`Isaret.astro`),
ölçüler işaretle. Ölçü sayfaları Raflar ve Projeler.

## Sahibinin yapacakları

Marka kararları, yer tutucu temizliği ve cutover adımları **[TODO.md](./TODO.md)**
içinde. Oradaki maddeleri kendi başına yapma — hepsi kişisel tercih veya dış
sistem erişimi gerektiriyor.

## Doğrulama

```bash
pnpm verify    # build + tip kontrolü + kırık link ve başlık hiyerarşisi
pnpm check     # tip kontrolü + link kontrolü (dist/ zaten varsa)
```

CI aynı adımları çalıştırır; tip hatası, kırık link veya başlık atlaması
deploy'u durdurur.

**TypeScript 6'da sabit.** `astro check`, TS 7'nin kaldırdığı programatik
API'ye dayanıyor. Astro destek verene kadar `typescript@^6` kalmalı, yoksa
`astro check` çalışmadan hata verir.

Sayfa dosyalarında `lang === 'tr' ? ... : ...` **yazma**. Sayfalar tek dilli;
TypeScript o karşılaştırmayı ölü dal olarak işaretler ve iki dilin metni aynı
dosyada ikizlenir. Metinler `src/config.ts` içindeki `PAGE` sözlüğünde durur,
sayfa `PAGE[lang].x` der.

Layout ve bileşenlerde aynısı **serbest** — oraya `lang` prop olarak geliyor,
ölü dal oluşmuyor. Bedeli şu: görünen Türkçe metin config dışında ~30 yere
dağılmış durumda. **Bir adı değiştirirken config.ts yetmez**, eski dizeyi
`src/` genelinde grep'le. 2026-09-18'de "Tezgâh -> Bahçe" geçişi tam da bundan
eksik çıktı: `ListPage.astro` içindeki sabit `'Tezgâha dön'` sözlükte olmadığı
için taramadan kaçtı ve her liste sayfasında eski adla yayına gitti.

## İnteraktif açıklayıcılar

Yöntem [samwho.dev](https://samwho.dev/load-balancing/)'den alındı: simülasyon,
yazının içine **düz HTML custom element** olarak gömülür. Parametreler HTML
niteliği. MDX gerekmez, framework yok.

```markdown
<c-replicas rps="30" read-pct="90" replicas="2" style="--ex-height: 210px" description="Ekran okuyucu için ne olduğunu anlatan cümle.">
</c-replicas>
```

**Markdown tuzağı:** açılış etiketi tek satırda ve satırda başka bir şey
olmadan bitmeli, kapanış etiketi alt satıra alınmalı. Aksi halde CommonMark
bunu blok saymaz ve `<p>` içine sarar.

### Yeni açıklayıcı ekleme

1. `src/scripts/explainers/<ad>.ts` — `Explainer` taban sınıfından türet.
   Doldurman gerekenler: `controls()`, `reset()`, `step(dt)`, `draw()`,
   opsiyonel `stats()`. Taban sınıf canvas ölçeklemeyi, oynat/durdur/sıfırla
   kontrollerini, ekran dışında duraklatmayı, `prefers-reduced-motion`'ı ve
   renklerin `tokens.css`'ten okunmasını halleder — tema değişince simülasyon
   da değişir.
2. Dosyanın sonunda `customElements.define('c-<ad>', Sinif)`.
3. `src/scripts/explainers/boot.ts` içindeki `REGISTRY`'ye bir satır ekle.
   Sayfada o etiket yoksa modül indirilmez.
4. Stil gerekiyorsa `base.css` içindeki `.ex` bloğuna ekle; her açıklayıcı aynı
   çerçeveyi paylaşır.

**Kurallar:**
- `description` niteliği zorunlu — canvas'ın `aria-label`'ı olur.
- Renkleri elle yazma, `this.palette` kullan.
- `step(dt)` saf olmalı: aynı dt ile aynı sonucu vermeli, `Date.now()` çağırma.
- Simülasyon bir iddiayı görünür kılmalı. Süs olacaksa koyma.

Örnek: [`replicas.ts`](./src/scripts/explainers/replicas.ts). Onu kullanan
deneme 5 Ara 2026'da silindi (Cemal'in yazısı değildi); açıklayıcı kodu
bir sonraki gerçek yazıda kullanılmak üzere duruyor.

## İnteraktif kitaplar

Bir NotebookLM defterini kitaplıkta yeni kitaba dönüştürmek için
[İnteraktif Kitaplar rehberini](./docs/interactive-books.md) izle.

**Metin içi sahneler (6 Ara 2026).** Bölüm metninin arasına giren animasyon ve
etkileşimler JSON'a yazılmıyor (import onu baştan üretiyor): yerleşim
`src/data/kitap-sahneleri.ts` içinde bölüm, alt başlık, çapa ve etiket olarak
duruyor. Çapa bir paragrafın, listenin ya da tablo başlığının ilk kelimeleri;
bulunamazsa build durur. Sahneler `src/scripts/kitap-sahne/` altında DOM/SVG
custom element (`ortak.ts` tabanı, `boot.ts` kaydı), stil
`src/styles/kitap-sahne.css`. Bölüm bölüm öneri planı (738 öneri, 34 aile):
https://claude.ai/artifact/DmiGYuphbF5Z8cNLjrMKHF

Plan elle değil üreteçle yerleşiyor: `node scripts/kitap-sahne-yerlestir.mjs`
`scripts/data/kitap-sahne-plani.tsv` (plan) ve `kitap-sahne-ek.tsv` (planın
dışında sonradan bulunan yerler) satırlarını okuyor, aile kuralıyla
(`scripts/data/kitap-sahne-aileleri.mjs`, metinden varyant seçen regex'ler)
bileşene çeviriyor, çapayı anahtar kelimeyle buluyor ve
`src/data/kitap-sahneleri.json`'a yazıyor. Aynı bölümde aynı bileşen ve
varyant bir kez çıkar. Yeni sahne = ek TSV'ye satır, gerekirse aile kuralına
varyant, sonra üreteci çalıştır. Belge çizimleri (PNR ekranı, bilet koçanı,
EMD, Order fişi, biniş kartı) `belgeler.ts` içinde, kayıt gösteren her sahne
bunları kullanıyor.

## Sunum slaytları

NotebookLM gibi araçlardan çıkan sunumlar **ayrı bir sayfa değil**: slaytlar
bölümün içine, anlattıkları yerin yanına giriyor. Sayfanın altına yığılmış bir
deste okunmuyor; anlatının parçası olan slayt okunuyor.

```bash
pnpm deck <slug> <pdf>     # public/decks/<slug>/ -> NN.webp, NN@800.webp, slides.json
```

Yazıda tek satır:

```markdown
![Slaytın ne gösterdiği](/decks/crs-evolution/04.webp "Altına düşecek cümle.")
```

`plugins/remark-slides.mjs` bunu `<figure class="slide">` + `srcset` +
`width`/`height` + `<figcaption>` haline getiriyor. **Elle `<figure>` yazma.**

İki şey build'i durdurur: alt metni boş slayt, ve `slides.json`'da olmayan
slayt numarası. Alt metni zorunlu çünkü slaytın içindeki her şey piksel —
metin katmanı yok, ekran okuyucu ve pagefind yalnızca alt metnini görüyor.

**PDF repoya konmuyor**, indirme bağlantısı verilmiyor. 10 slayt WebP olarak
1.6 MB; aynı PDF 10.9 MB.

**Proje ekran görüntüleri** aynı eklentiden geçiyor (7 Ara 2026). Görsel
`node scripts/proje-ekran.mjs <slug> <kaynak> <ad>` ile `public/projeler/<slug>/`
altına iner (dikey 750 + @360, yatay 1200 + @640). Yazıda aynı paragrafa konan
1-3 görsel yan yana bir satır olur, yatay ekran sütunu taşar; ölçü dosyadan
okunur, alt metni boşsa build durur. Proje sayfasında dokununca büyüyor.
Video da aynı yazımla giriyor: `![alt](/projeler/<slug>/x.mp4 "…")` kendi dosyamız (afişi aynı adlı
`.webp`), `![alt](/projeler/<slug>/youtube:<id> "…")` YouTube (afişi `yt-<id>.webp`, oynatıcı
dokununca yüklenir). Projelerin sırası `src/lib/projeler.ts` → `SABIT`.

Bölümü sıfırdan kurmak için `new-chapter` skill'i var: domain, başlık, PDF ve
brifing verildiğinde slaytları üretip yazıya yerleştiriyor.

## E-posta aboneliği

Buttondown, `src/config.ts` → `NEWSLETTER`. `username` boşken sayfaya **hiçbir
şey** düşmez. Form düz HTML POST (`Subscribe.astro`), JS yok; seri seçimi
`tag` alanıyla. Seri beslemeleri `/radar/<seri>/rss.xml`, hepsi `/radar/rss.xml` (Türkçe, eski adreste kalıyor);
yeni seri açınca `NEWSLETTER.lists`'e de bir satır ekle. Açma adımları TODO.md 10.

## Yorumlar

giscus (GitHub Discussions). `src/config.ts` içindeki `COMMENTS.enabled`
kapalıyken sayfaya **hiçbir şey** düşmez — ne iframe ne script. Açma adımları
[TODO.md](./TODO.md) madde 6'da; giscus GitHub App kurulmadan açma.

`Comments.astro` içindeki script `is:inline` olmak zorunda: Astro normal
`<script>` etiketlerini koşuldan bağımsız paketler ve kapalıyken sayfaya ölü
kod düşer.

Yorum kutusu `commentable: true` olan girdilerde çıkar. Essay'lerde varsayılan
açık, diğer koleksiyonlarda kapalı — boş bir yorum kutusu sayfayı fakir
gösteriyor.

## Vurgu yorumları

Okur metinden bir parça seçip Notion'daki gibi kenarda yorum bırakıyor; şimdilik
yalnızca Şu Sıralar'da (`Paylasim.astro` içindeki `.metin`, `data-vurgu` = kalıcı yol).
Yorumlar giscus'la aynı Discussions kategorisinde, okurun GitHub hesabıyla duruyor.
Site ile GitHub arasında `workers/vurgu` (Cloudflare Worker) var, çünkü giscus.app
başka kökenlere CORS vermiyor ve GraphQL okumak bile token istiyor. Kurulum ve
uç noktalar `workers/vurgu/README.md`.

`src/config.ts` → `VURGU.api` boşken sayfaya hiçbir şey düşmez. İstemci
`src/scripts/vurgu/` (dinamik import, yalnızca `[data-vurgu]` varsa iner).
Çapa alıntı + önündeki/arkasındaki 32 karakter; metin değişip alıntı bulunamazsa
yorum silinmiyor, metnin altında "yeri kaybolan" olarak listeleniyor. Başka bir
bölüme açmak = o bölümün gövdesine `data-vurgu`, `data-vurgu-api` ve çerçeveye
`data-vurgu-cerceve`; worker'da `KEY_PREFIX` zaten `/tr/`.

## Gezinme (2026-12-05 sadeleştirmesi)

Menü yedi düz bağlantı (Raflar 5 Ara'da, Şu Sıralar 6 Ara'da eklendi). Geniş ekranda tek kapsül, bulunulan bölüm kendi `Isaret`'ini oynatıyor (`NavItem.isaret`); 64rem altında "Menü" düğmesi popover bir kâğıt açıyor, JS yok (7 Ara 2026): **Yazılar** (`/workbench`, dört
koleksiyonun tek akışı; tür satırdaki etiket), **Kitaplar** (`/tr/library`:
interaktif kitaplar + domain kitapları + okuma rafı, raf boşken görünmez),
**Radar**, **Projeler**, **Hakkımda**. Liste `src/config.ts` → `NAV`;
ikincil sayfalar `FOOTER_LINKS`. Yeni bölüm eklemek menüye öğe eklemek
demek değil — önce bu beş kapıdan birinin altına sığıyor mu bak.

Anasayfa boş bloğu basmaz: koleksiyon, kitap ya da proje yoksa o bölüm yok.
Türkçe anasayfa `src/layouts/AnaSayfa.astro` (6 Ara 2026): her bölüm kendi
sayfasının oynanabilir parçasını taşıyor (raf vitrini, proje oyuncakları, Radar
mini oyunu, yazı kapakları, Kitap3B + mini bölüm haritası ve zar, Hakkımda
durakları `src/data/duraklar.ts`). İngilizce anasayfa da aynı layout (`lang="en"`); eski `HomePage.astro` ve `Masa.astro` 20 Ara 2026'da silindi.

**Şu Sıralar (`/tr/now`) = kısa paylaşım akışı** (5 Ara 2026). Tweet gibi:
her dosya bir paylaşım, `src/content/now/tr/<YYYY-MM-DD-SSDD>.md`. Frontmatter
`date` (saatli, +03:00), link paylaşımında `url` + `linkTitle` + `linkNote`,
isteğe bağlı `quote`, `pinned` ve `tweet`
(`url`, `author`, `handle`, `text`, `date`: önce düz alıntı basılır, X'in widgets.js'i
yalnızca kayıt ekrana yaklaşınca yüklenir). Süzgeç sekmesi yok, tek akış. Gövde paylaşımın metni, birkaç cümle.
Kendi RSS'i `/tr/now/rss.xml`. Cemal "şunu paylaş" dediğinde buraya yazılır.

**Raflar (`/tr/shelves`, menüde, 5 Ara 2026)**: kitap, film, oyun. Girdi
`src/content/<library|films|games>/tr/<slug>.md`; not boş olabilir, `favorite`
ve `categories` (Türkçe serbest etiket: "Teknik", "RPG") raf süzgecini besliyor.
Cemal yeni bir şey söyledikçe yalnızca söylediğini girdi olarak ekle, detay uydurma.

**Kullandıklarım (`/uses`)** veriden: `src/data/uses.ts` (Mac envanterinden,
5 Ara 2026). **Raflar (`/tr/shelves`)**: kitap/film/oyun tek sayfa; durum
`done | current | queued`. Raflar boşken altbilgide bağlantısı yok; ilk
gerçek girdiyle `FOOTER_LINKS`'e `/shelves` eklenir. Künye (`/colophon`)
içeriği silik, rota duruyor.

Eski havacılık domain kitabı `archived: true` (5 Ara 2026): sayfaları
üretilmiyor, adresleri `/library`'ye yönleniyor (`astro.config.mjs` →
`ARCHIVED_DOMAINS`). Dosyalar repoda.

Site metinleri (Hakkımda, anasayfa, bölüm açıklamaları, projeler, `/ai`)
Cemal'in sesiyle yeniden yazıldı. Ses kaynağı:
`/mnt/project-files/ses-hafizasi/cemal-ses-profili.md`. Yeni metinde sıfat
yığma, "derinlemesine/kapsamlı/kıymetli" gibi AI cilası kullanma.

## Yer tutucu içerik

2026-12-05'te AI'nin yazdığı 120 yer tutucu girdi (`placeholder: true`)
ve onlara ait raf kapakları silindi. Kalan her içerik gerçek ya da makine
üretimi olarak işaretli (Radar, NotebookLM kitapları). Yeni yer tutucu
ekleme: boş bölüm, sahte dolu bölümden iyidir. Gerçek yazılar Cemal'in
anlattığından, `cemal-writing-voice` ile yazılıyor.

## Kurallar

- `/notes/` klasörü (kökte) gitignore'da — kişisel araştırma notları, asla commit etme.
- `src/content/notes/` ise takip edilir. İkisini karıştırma.
- Tohum içerikler gövdesinde "Tohum içerik" uyarısı taşır; gerçek yazı
  eklenince silinmeli.
- Kod yorumları ve commit mesajları Türkçe. Site içeriği İngilizce veya Türkçe.

## Araç zinciri

`@astrojs/markdown-satteri` **doğrudan bağımlılık ve astro ile aynı sürümde
kalmalı.** Astro 7'de varsayılan markdown işleyicisi Sätteri; `markdown.processor`
ile eklenti vermek için paketi kendimiz import ediyoruz (astro re-export
etmiyor). Klasik `remarkPlugins` kullanmak `@astrojs/markdown-remark` kurup
bütün siteyi eski unified boru hattına almak demek — tek bir slayt eklentisi
için o bedel ödenmiyor. Astro'yu yükseltirken bu paketin sürümünü de eşle.


`packageManager` alanı pnpm sürümünü sabitler — CI ve local aynı sürümü
kullanır. pnpm 10'a geçerken dikkat: build script onayı (`esbuild`, `sharp`)
artık `package.json` içindeki `pnpm.onlyBuiltDependencies` alanından değil,
`pnpm-workspace.yaml` içindeki `allowBuilds` alanından okunuyor. Sürümü
yükseltirken o dosyayı geri getir, yoksa CI `ERR_PNPM_IGNORED_BUILDS` ile durur.

## Backlink'ler

`getBacklinks(lang)` yazıların gövdesindeki **site içi** markdown
bağlantılarını tarayıp ters indeks kuruyor; `Backlinks.astro` her yazının
altında gösteriyor. Bağlantı yoksa bölüm hiç render edilmiyor.

İki kural:

- Önbellek **dile göre** ayrılmalı. Tek önbellek kullanınca ilk çağıran
  dilin haritası diğerine de dönüyordu; `/tr/` ve kök ayrı ağlar.
- Yalnızca `/` ile başlayan yollar sayılıyor. Tam URL (`https://cmlonder.com/...`)
  bağ kurmuyor — `WRITING.md` bunu yazarlara söylüyor.

Olgunluk seviyesi (`seedling`/`budding`/`evergreen`) **yalnızca notes
şemasında**. Koleksiyonların kendisi zaten bir olgunluk ekseni olduğu için
denemelere veya playbook'lara ayrıca seviye vermek çelişki üretiyor.

## Görseller

`sharp` **zorunlu bir bağımlılık**. Kurulu değilken Astro optimize
görsel üretemiyor ama build'i düşürmüyor — sadece uyarı basıyor, ve
`<img>` var olmayan bir `.webp`'yi gösteriyor. Yani build yeşil, sayfa
kırık. Bu sessiz kırılmayı `check-build.mjs` artık yakalıyor
("eksik görsel" sayacı).

Kitap kapakları `scripts/fetch-covers.mjs` ile Open Library'den
indirilip **repoda** tutuluyor: hotlink yok, gizlilik sorunu yok,
kaynak sitenin kapanması bizi etkilemiyor. Konvansiyon:
`src/assets/covers/<slug>.jpg`. Frontmatter'a bir şey yazılmıyor.

## Raflar

`SHELVES` (config.ts) üç rafı tanımlıyor: `library`, `films`, `games`.
Şemalar ayrı (`rafBase` + ortama özgü alanlar) ama sayfalar ortak:
`ShelfIndex.astro`, `ShelfEntry.astro`, `ShelfCard.astro`.

Maggie'nin *antilibrary*'si ayrı bir koleksiyon DEĞİL: her rafın
içindeki `status: queued`. Böylece fikir üç ortama da genelleşiyor ve
altı ayrı sayfa yerine üç sayfa yetiyor.

Kapak konvansiyonla bulunuyor: `src/assets/covers/<slug>.jpg`.
Frontmatter'a `image:` yazılmıyor — dosya varsa kullanılıyor, yoksa
tipografik kapağa düşülüyor.

Kart başlık seviyesi bağlama göre (`level` prop'u): ana ızgarada `h2`,
"Sırada" bölümünde `h3`. Sabit `h3` bırakılırsa `check-build.mjs`
başlık atlaması veriyor.
