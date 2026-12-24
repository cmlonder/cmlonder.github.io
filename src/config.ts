/**
 * Sitenin tek doğruluk kaynağı. Metin/isim değişiklikleri burada yapılır.
 */

export const SITE = {
  url: 'https://cmlonder.com',
  author: 'Cemal Önder',
  /**
   * URL BİÇİMİNİ belirler, gösterilen dili değil: İngilizce prefix'siz
   * (/essays/x), Türkçe /tr/ altında. Adresler yayında olduğu için
   * 'en' kalmalı — gösterilen dili `liveLocale` seçiyor.
   */
  defaultLocale: 'en' as const,
  locales: ['en', 'tr'] as const,
  /**
   * Yayındaki dil. `null` = iki dil de yayında (20 Ara 2026'dan beri).
   * 30 Eyl - 20 Ara 2026 arası 'tr' idi: İngilizce gezinmeden, aramadan ve
   * sitemap'ten çekilmişti, sayfalar noindex alıyordu.
   *
   * Tek dile dönmek: burayı 'tr' yap ve astro.config.mjs'deki TEK_DIL'i
   * `true` çevir. İkisi birlikte çevrilir.
   */
  liveLocale: null as 'en' | 'tr' | null,
} as const;

export type Locale = (typeof SITE.locales)[number];

/** Bu dil yayında mı? Kapalı dil gezinmede, aramada ve sitemap'te yok. */
export const isLive = (lang: Locale): boolean =>
  SITE.liveLocale === null || SITE.liveLocale === lang;

/** Dil anahtarı yalnızca iki dil de yayındayken görünür. */
export const LANG_SWITCH: boolean = SITE.liveLocale === null;

/** İçerik tipleri = olgunluk seviyeleri. Konu DEĞİL. */
export const COLLECTIONS = ['essays', 'notes', 'playbooks', 'signals'] as const;
export type CollectionName = (typeof COLLECTIONS)[number];

/**
 * 6 tematik sütun. Koleksiyondan bağımsız; bir konu her tipte görünebilir.
 * Şemada enum olarak zorunlu tutuluyor — ajanların uydurmasını engeller.
 */
export const TOPICS = [
  'agentic-development',
  'solution-architecture',
  'scale-and-performance',
  'solo-company',
  'ai-news',
  'use-case',
] as const;
export type Topic = (typeof TOPICS)[number];

type Dict = Record<Locale, string>;

export const COLLECTION_LABELS: Record<CollectionName, Dict> = {
  essays:    { en: 'Essays',    tr: 'Denemeler' },
  notes:     { en: 'Notes',     tr: 'Notlar' },
  playbooks: { en: 'Playbooks', tr: "Kılavuzlar" },
  signals:   { en: 'Signals',   tr: 'Bulduklarım' },
};

/** Makine tarafı için tekil tip adı (.md aynası, llms.txt, JSON-LD). */
export const ENTRY_TYPE: Record<CollectionName, string> = {
  essays: 'essay',
  notes: 'note',
  playbooks: 'playbook',
  signals: 'signal',
};

export const COLLECTION_BLURBS: Record<CollectionName, Dict> = {
  essays: {
    en: 'Finished arguments. Long, opinionated, meant to change your mind.',
    tr: 'Bir fikri sonuna kadar götürdüğüm uzun yazılar.',
  },
  notes: {
    en: "Thinking out loud. Unfinished, exploratory, often wrong.",
    tr: 'Bitmemiş kısa notlar, bir kısmı ileride yanlış çıkabilir.',
  },
  playbooks: {
    en: 'Repeatable decisions. Problem, context, approach, tradeoffs.',
    tr: 'Birden fazla kez karşıma çıkan problemleri nasıl çözdüğümü ve bunun neye mal olduğunu anlattığım yazılar.',
  },
  signals: {
    en: 'A link and why it matters. Two sentences, no more.',
    tr: 'Okuyup önemli bulduğum linkler ve her birinin neden önemli olduğu, iki cümleyle.',
  },
};

/**
 * Konu etiketleri. Altı ANA konu burada; serbest konular TOPIC_EXTRA'da,
 * ikisinde de yoksa konu adı olduğu gibi gösteriliyor.
 *
 * Tek eksen kararı: eskiden `topics` ve `tags` diye iki kavram vardı,
 * biri enum biri serbest, biri tıklanabilir biri değil. Aynı şeyin iki
 * adı olması her sayfada farklı bir isim demekti.
 */
export const TOPIC_LABELS: Record<Topic, Dict> = {
  'agentic-development':   { en: 'Agentic Development',   tr: 'Ajanlarla Geliştirme' },
  'solution-architecture': { en: 'Solution Architecture',  tr: 'Çözüm Mimarisi' },
  'scale-and-performance': { en: 'Scale & Performance',    tr: 'Ölçek & Performans' },
  'solo-company':          { en: 'Solo Company',           tr: 'Tek Kişilik Şirket' },
  'ai-news':               { en: 'AI News',                tr: 'Yapay Zeka Haberleri' },
  'use-case':              { en: 'Use Cases',              tr: "Use-Case'ler" },
};

/** Notların olgunluk aşaması (digital garden konvansiyonu). */
export const STATUS_LABELS = {
  /* Türkçede sıra: filiz (yeni sürgün) -> fidan (genç ağaç).
     Önceden ters yazılmıştı. */
  seedling: { en: 'Seedling', tr: 'Filiz' },
  budding:  { en: 'Budding',  tr: 'Fidan' },
  evergreen:{ en: 'Evergreen',tr: 'Kökleşmiş' },
} as const;

export const UI: Record<Locale, Record<string, string>> = {
  en: {
    topics: 'Topics', allTopics: 'All topics', readMore: 'Read',
    empty: 'Nothing here yet.',
    home: 'Home', latest: 'Latest',
    openNote: 'Read the note',
  },
  tr: {
    topics: 'Konular', allTopics: 'Tüm konular', readMore: 'Oku',
    empty: 'Burada henüz bir şey yok.',
    home: 'Ana sayfa', latest: 'Son eklenenler',
    openNote: 'Notu oku',
  },
};

/**
 * Şemsiye bölüm — Maggie'deki "The Garden"ın karşılığı.
 * Dört koleksiyonun tamamını kapsayan üst kavram. Nav'daki dropdown ve
 * anasayfadaki ikinci blok bunu kullanır.
 * İSİM GEÇİCİ: beğenilmezse sadece bu iki satır değişir.
 */
/**
 * Kitaplar çatısı (2026-12-05): interaktif kitaplar, domain kitapları ve
 * okuma rafı tek sayfada, /tr/library. Raf boşken bölümü görünmüyor.
 */
export const BOOKS = {
  name:  { en: 'Books', tr: 'Kitaplar' } as Record<Locale, string>,
  blurb: {
    en: 'Books I put together to study a field from start to finish. Some have quizzes and flashcards at the end of each chapter.',
    tr: 'Bir alanı baştan sona çalışmak için hazırladığım kitaplar, bazılarında bölüm sonunda quiz ve kartlar var.',
  } as Record<Locale, string>,
  interactive: { en: 'Interactive books', tr: 'İnteraktif kitaplar' } as Record<Locale, string>,
  domains: { en: 'Domain books', tr: 'Alan kitapları' } as Record<Locale, string>,
};

/** Okuma listesi — koleksiyon makinesinin dışında, kendi sayfası var. */
/**
 * Raflar — kitap, film, oyun.
 *
 * Üçü de aynı şablonu paylaşıyor ama alanları kendine özgü: kitabın
 * yazarı, filmin yönetmeni, oyunun geliştiricisi var.
 *
 * Maggie'nin "Antilibrary"si burada ayrı bir koleksiyon değil, her rafın
 * içindeki `queued` durumu. Böylece fikir üç ortama da genelleşiyor:
 * okunmamış kitap, izlenmemiş film, oynanmamış oyun.
 */
/**
 * Domain'ler — tek bir alanda parça parça yazılan, ama bütün olarak
 * okunabilen gövdeler.
 *
 * Koleksiyonlar (yazı/not/playbook) bir BİÇİM ekseni, konular bir KONU
 * ekseni. Domain üçüncü bir eksen: aynı zanaatın belirli bir sektöre
 * uygulanması. Havacılıkta overbooking ile e-ticarette oversell aynı
 * problem — bunu görebilmek tek alan uzmanlığından zor taklit edilir.
 *
 * Omurga dosyası yazılmamış bölümleri de tanımlıyor: içindekiler ilk
 * günden tam yayınlanıyor, yazılmamışlar söz olarak duruyor.
 */
/**
 * İletişim. Sitede ikna olmuş bir okurun gidecek yeri yoktu: ne e-posta,
 * ne ne yaptığına dair bir cümle. Tek çağrı "RSS ile takip et"ti.
 *
 * `open` alanları şimdilik yer tutucu — doldurulunca sayfada görünürler,
 * boşken hiç render edilmiyorlar.
 */
export const CONTACT = {
  email: 'cemalonder1@gmail.com',
  github: 'https://github.com/cmlonder',
  linkedin: 'https://www.linkedin.com/in/cmlonder/',
  /** Boş bırakılan alanlar sayfada görünmez. */
  open: {
    en: ['', ''],
    tr: ['', ''],
  } as Record<Locale, string[]>,
  cv: '',
  label: {
    en: { write: 'Write to me', elsewhere: 'Elsewhere', open: 'What I am up for', cv: 'CV' },
    tr: { write: 'Bana yaz', elsewhere: 'Başka yerlerde', open: 'Açık olduğum konular', cv: 'CV' },
  } as Record<Locale, Record<string, string>>,
  blurb: {
    en: 'The fastest way to reach me is email. I read everything; I answer what I can.',
    tr: 'Bir şey sormak ya da konuşmak isterseniz en kolay e-postayla ulaşırsınız, yetişebildiğim kadarına cevap veriyorum.',
  } as Record<Locale, string>,
};

export const PROJECTS = {
  path: 'projects',
  name:  { en: 'Projects', tr: 'Projeler' } as Record<Locale, string>,
  blurb: {
    en: 'Projects I made, what they are for and where they stand now.',
    tr: 'Yaptığım projeler, ne işe yaradıkları ve şu an ne durumda oldukları.',
  } as Record<Locale, string>,
};

export const PROJECT_STATUS: Record<string, Record<Locale, string>> = {
  live:     { en: 'Live',      tr: 'Canlı' },
  shipped:  { en: 'Shipped',   tr: 'Yayında' },
  building: { en: 'Building',  tr: 'Yapılıyor' },
  archived: { en: 'Archived',  tr: 'Arşivde' },
};

/** Proje sayfası metinleri — sayfa dosyaları tek dilli, ölü dal olmasın. */
export const PROJECT_UI: Record<Locale, Record<string, string>> = {
  en: { started: 'Started', updated: 'Updated', stack: 'Stack', live: 'Live', source: 'Source',
        event: 'Hackathon', badge: 'Hackathon' },
  tr: { started: 'Başladı', updated: 'Güncellendi', stack: 'Yığın', live: 'Adres', source: 'Kaynak',
        event: 'Hackathon', badge: 'Hackathon' },
};

/**
 * AI üretimi işareti. İki kademe: `generated` (metni ajan yazdı; işaret
 * görünür) ve `assisted` (AI ile düzeltildi; işaret yok, kural /ai'de).
 * Araç adı (NotebookLM vb.) künyeden çıktı — /ai sayfası anlatıyor.
 */
export const AI_UI: Record<Locale, { label: string; mini: string; title: string; anchor: string }> = {
  en: { label: 'ai-written', mini: 'ai', anchor: '#where-the-label-shows',
        title: 'An agent wrote this text.' },
  tr: { label: 'ai üretimi', mini: 'ai', anchor: '#etiket',
        title: 'Bu metni bir yapay zekâ ajanı yazdı.' },
};

export const DOMAINS = {
  path: 'domains',
  name:  { en: 'Domains', tr: 'Domain' } as Record<Locale, string>,
  blurb: {
    en: 'One domain at a time, written in chapters. The outline is public from day one — including what is not written yet.',
    tr: 'Bir sektörü bölüm bölüm anlatan kitaplar; henüz yazılmamış bölümler de içindekilerde görünüyor.',
  } as Record<Locale, string>,
};

/**
 * Domain sayfa metinleri. Sayfa dosyaları tek dilli olduğu için içlerinde
 * `lang === 'tr' ? ... : ...` yazmak ölü dal üretiyor ve astro check
 * hata veriyor — bu projede daha önce aynı sorun PAGE sözlüğüyle çözüldü.
 */
export const DOMAIN_UI: Record<Locale, Record<string, string>> = {
  en: {
    chapters: 'chapters',
    notes: 'Margin notes',
    audience: 'Assumed audience',
    written: 'chapters written',
    contents: 'Contents',
    note: 'The whole map is here: the parts the book is split into, and inside them the chapters. Parts I have not started yet are listed as well, and the line under each chapter is a promise of what it will cover.',
    chapter: 'Chapter',
    of: 'of',
    nextUp: 'Next chapter',
    notYet: 'Not written yet',
    partsStarted: 'parts started',
    partNotStarted: 'not started yet',
    backToSpine: 'All chapters',
    crossRef: 'Related, in another domain',
  },
  tr: {
    chapters: 'bölüm',
    notes: 'Kenar notları',
    audience: 'Kime',
    written: 'bölüm yazıldı',
    contents: 'İçindekiler',
    note: 'Henüz başlamadığım parçalar da listede, bölüm altındaki kısa not o bölümün neyi anlatacağını söylüyor.',
    chapter: 'Bölüm',
    of: '/',
    nextUp: 'Sıradaki bölüm',
    notYet: 'Henüz yazılmadı',
    partsStarted: 'parça başladı',
    partNotStarted: 'henüz başlamadı',
    backToSpine: 'Tüm bölümler',
    crossRef: 'Farklı bir sektörde, benzer problem',
  },
};

/**
 * Etiket sözlüğü.
 *
 * Kural: SLUG HER ZAMAN ASCII/İngilizce, gösterim yerelleştirilmiş.
 * Sebebi basit — slug URL'de yaşıyor. "tek-kişi" gibi bir slug hem
 * yüzde-kodlanmış çirkin bir adres üretiyor hem de dil değiştirince
 * bağlantı kırılıyor.
 *
 * Sözlükte olmayan slug ham haliyle gösteriliyor; yeni etiket eklemek
 * için burayı güncellemek ZORUNLU değil.
 */
/** Serbest konuların çevirileri. Yoksa konu adı olduğu gibi çıkar. */
export const TOPIC_EXTRA: Record<string, Record<Locale, string>> = {
  'abstraction': { en: 'abstraction', tr: 'soyutlama' },
  'automation': { en: 'automation', tr: 'otomasyon' },
  'bottleneck': { en: 'bottleneck', tr: 'darboğaz' },
  'career': { en: 'career', tr: 'kariyer' },
  'combinatorics': { en: 'combinatorics', tr: 'bileşim' },
  'communication': { en: 'communication', tr: 'iletişim' },
  'complexity': { en: 'complexity', tr: 'karmaşıklık' },
  'cost': { en: 'cost', tr: 'bedel' },
  'craft': { en: 'craft', tr: 'zanaat' },
  'data': { en: 'data', tr: 'veri' },
  'deduction': { en: 'deduction', tr: 'çıkarım' },
  'depth': { en: 'depth', tr: 'derinlik' },
  'design': { en: 'design', tr: 'tasarım' },
  'determinism': { en: 'determinism', tr: 'belirlilik' },
  'discovery': { en: 'discovery', tr: 'keşif' },
  'distributed': { en: 'distributed', tr: 'dağıtık' },
  'distribution': { en: 'distribution', tr: 'dağıtım' },
  'documentary': { en: 'documentary', tr: 'belgesel' },
  'ethics': { en: 'ethics', tr: 'etik' },
  'failure': { en: 'failure', tr: 'başarısızlık' },
  'feedback': { en: 'feedback', tr: 'geribesleme' },
  'form': { en: 'form', tr: 'biçim' },
  'foundational': { en: 'foundational', tr: 'temel' },
  'founding': { en: 'founding', tr: 'kuruluş' },
  'games': { en: 'games', tr: 'oyun' },
  'habit': { en: 'habit', tr: 'alışkanlık' },
  'institutions': { en: 'institutions', tr: 'kurum' },
  'ip': { en: 'ip', tr: 'ip monetization' },
  'knowledge': { en: 'knowledge', tr: 'bilgi' },
  'language': { en: 'language', tr: 'dil' },
  'longform': { en: 'longform', tr: 'uzun soluklu' },
  'mastery': { en: 'mastery', tr: 'ustalık' },
  'method': { en: 'method', tr: 'yöntem' },
  'models': { en: 'models', tr: 'model' },
  'optimization': { en: 'optimization', tr: 'optimizasyon' },
  'partnership': { en: 'partnership', tr: 'ortaklık' },
  'patterns': { en: 'patterns', tr: 'örüntü' },
  'production': { en: 'production', tr: 'üretim' },
  'puzzles': { en: 'puzzles', tr: 'bulmaca' },
  'repetition': { en: 'repetition', tr: 'tekrar' },
  'resilience': { en: 'resilience', tr: 'dayanıklılık' },
  'risk': { en: 'risk', tr: 'risk' },
  'rules': { en: 'rules', tr: 'kural' },
  'scope': { en: 'scope', tr: 'kapsam' },
  'simulation': { en: 'simulation', tr: 'simülasyon' },
  'systems': { en: 'systems', tr: 'sistem' },
  'teaching': { en: 'teaching', tr: 'öğretme' },
  'team': { en: 'team', tr: 'ekip' },
  'time': { en: 'time', tr: 'süre' },
  'timing': { en: 'timing', tr: 'zamanlama' },
  'tradeoffs': { en: 'tradeoffs', tr: 'ödün' },
};

export const SHELVES = {
  library: {
    path: 'library',
    name:  { en: 'Library', tr: 'Kitaplık' },
    blurb: {
      en: 'Books I have read, books I want to read and the one I am reading now.',
      tr: 'Okuduğum, okuyacağım ve şu an elimde olan kitaplar.',
    },
    creator: { en: 'Author', tr: 'Yazar' },
    done:    { en: 'Read', tr: 'Okuduklarım' },
    current: { en: 'Reading', tr: 'Okuyorum' },
    queued:  { en: 'Up next', tr: 'Sırada' },
    queuedBlurb: {
      en: 'Books I have not read yet but want to keep close.',
      tr: 'Okumadığım ama elimin altında durmasını istediğim kitaplar.',
    },
    ratio: '2 / 3',
  },
  films: {
    path: 'films',
    name:  { en: 'Films', tr: 'Filmler' },
    blurb: {
      en: 'Films I have watched and films I want to watch.',
      tr: 'İzlediğim ve izleyeceğim filmler.',
    },
    creator: { en: 'Director', tr: 'Yönetmen' },
    done:    { en: 'Watched', tr: 'İzlediklerim' },
    current: { en: 'Watching', tr: 'İzliyorum' },
    queued:  { en: 'Watchlist', tr: 'İzleme listesi' },
    queuedBlurb: {
      en: 'Films on my list, waiting their turn.',
      tr: 'Listeye attığım, sırası gelince izleyeceğim filmler.',
    },
    ratio: '2 / 3',
  },
  games: {
    path: 'games',
    name:  { en: 'Games', tr: 'Oyunlar' },
    blurb: {
      en: 'Games I have played and games I want to play.',
      tr: 'Oynadığım ve oynayacağım oyunlar.',
    },
    creator: { en: 'Studio', tr: 'Geliştirici' },
    done:    { en: 'Played', tr: 'Oynadıklarım' },
    current: { en: 'Playing', tr: 'Oynuyorum' },
    queued:  { en: 'Backlog', tr: 'Oynanacaklar' },
    queuedBlurb: {
      en: 'Games I bought or installed but have not started yet.',
      tr: 'Aldığım ya da kurduğum, henüz başlamadığım oyunlar.',
    },
    ratio: '3 / 4',
  },
} as const;

/** Eski adlandırma; SHELVES.library ile aynı. */
export const LIBRARY = SHELVES.library;

export type ShelfName = keyof typeof SHELVES;
export const SHELF_NAMES = Object.keys(SHELVES) as ShelfName[];


/**
 * Yorumlar (giscus). Yorumlar repodaki GitHub Discussions'ta durur.
 *
 * enabled=false iken hiçbir şey render edilmez. Açmadan önce giscus GitHub
 * App'inin bu repoda kurulu olması gerekir (github.com/apps/giscus), yoksa
 * her yazıda hata kutusu çıkar.
 */
/**
 * Google Analytics 4.
 *
 * `enabled` kapalıyken sayfaya HİÇBİR ŞEY düşmez — ne script etiketi ne
 * dataLayer; yorumlardaki kuralın aynısı. Ayrıca yalnızca üretim
 * build'inde basılıyor: localhost gezintisi mülke veri yazmasın.
 *
 * Bunu açmak colophon'daki "analitik yok" cümlesini yalanlar; o cümle
 * bu sabitle birlikte güncellendi. İkisi birlikte değişir.
 */
export const ANALYTICS = {
  enabled: true,
  ga4: 'G-1W2Z58W0MF',
};

/**
 * E-posta aboneliği — Buttondown. `username` boşken sayfaya HİÇBİR ŞEY
 * düşmez (form yok, script yok); doldurunca formlar açılır. Form düz HTML
 * POST: JS'siz çalışır, çift onay ve çıkış Buttondown'da.
 *
 * Seri bazlı abonelik etiketle: form her seçili seri için bir `tag`
 * gönderiyor, Buttondown yoksa etiketi kendisi açıyor. RSS-to-email
 * otomasyonları seri beslemesini (/radar/<seri>/rss.xml) o etikete gönderir.
 */
/**
 * Çeviri hedef dilleri. Kuyruk her hedef için ayrı üretilir
 * (/translate-queue/<dil>.json); Spark görevi dil başına tetiklenir.
 * Site bugün yalnız en/tr render ediyor; diğer diller üretilir ama
 * src/translations/<dil>/ altında bekler — locale desteği ayrı iş.
 */
export const TRANSLATION_TARGETS = ['en'] as const;

export const NEWSLETTER = {
  username: '',                      // buttondown.com/<username>; TODO.md madde 10
  /** Abonelik seçenekleri: etiket -> ad. `own` = benim yazdıklarım. */
  lists: {
    own:            { tag: 'yazilar',       name: { en: 'My essays and notes', tr: 'Yazılarım ve notlarım' } as Record<Locale, string>, feed: (l: Locale) => (l === 'tr' ? '/tr/rss.xml' : '/rss.xml') },
    'solo-founder': { tag: 'solo-girisimci', name: { en: 'Solo Founder Bulletin (daily, Turkish)', tr: 'Solo Girişimci Bülteni (günlük)' } as Record<Locale, string>, feed: () => '/radar/solo-founder/rss.xml' },
    'saas':         { tag: 'saas', name: { en: 'SaaS Bulletin (daily, Turkish)', tr: 'SaaS Bülteni (günlük)' } as Record<Locale, string>, feed: () => '/radar/saas/rss.xml' },
    'github-radar': { tag: 'github-radar',  name: { en: 'GitHub Radar (daily, Turkish)', tr: 'GitHub Radar (günlük)' } as Record<Locale, string>, feed: () => '/radar/github-radar/rss.xml' },
    'paper-to-prod':  { tag: 'makale',        name: { en: 'Paper-to-Prod (daily, Turkish)', tr: 'Makale Bülteni (günlük)' } as Record<Locale, string>, feed: () => '/radar/paper-to-prod/rss.xml' },
    'indie-postmortem': { tag: 'indie-game', name: { en: 'Indie Game Bulletin (daily, Turkish)', tr: 'Indie Oyun Bülteni (günlük)' } as Record<Locale, string>, feed: () => '/radar/indie-postmortem/rss.xml' },
  },
};
export type NewsletterList = keyof typeof NEWSLETTER.lists;

export const NEWSLETTER_UI: Record<Locale, Record<string, string>> = {
  en: { title: 'Subscribe', blurb: 'You can follow my posts and the Radar issues by RSS.',
        email: 'Email', go: 'Subscribe', note: 'Double opt-in, unsubscribe in every email, no tracking pixels.',
        rss: 'RSS', feeds: 'Feeds', compact: 'Get this series by email', all: 'All options', allRadar: 'All Radar series (English translations)' },
  tr: { title: 'Abone ol', blurb: 'Yazılarımı ve Radar bültenlerini RSS ile takip edebilirsiniz.',
        email: 'E-posta', go: 'Abone ol', note: 'Onay e-postası gelir, her iletide çıkış linki var, takip pikseli yok.',
        rss: 'RSS', feeds: 'Beslemeler', compact: 'Bu seriyi e-postayla al', all: 'Bütün seçenekler', allRadar: 'Bütün radar serileri' },
};

export const COMMENTS = {
  enabled: true,
  repo: 'cmlonder/cmlonder.github.io',
  repoId: 'R_kgDOUbFfAw',
  category: 'Announcements',
  categoryId: 'DIC_kwDOUbFfA84DFpWk',
};

/**
 * Vurgu yorumları: okur metinden bir parça seçip kenarda yorum bırakıyor.
 * Yorumlar giscus'la aynı Discussions kategorisinde, okurun kendi GitHub
 * hesabıyla duruyor; site ile GitHub arasında `workers/vurgu` var.
 *
 * `api` boşken sayfaya HİÇBİR ŞEY düşmez (öznitelik yok, modül indirilmez).
 * Kurulum: workers/vurgu/README.md.
 */
export const VURGU = {
  api: 'https://vurgu.cemalonder1.workers.dev',                  // https://vurgu.<hesap>.workers.dev
};

/**
 * Radar — makine üretimi bölge. Bilerek ayrı tutuluyor: ana RSS'e karışmaz,
 * anasayfada Essays kartlarıyla aynı ızgarada durmaz.
 */
/**
 * Radar sınıflandırma etiketleri.
 * Anahtarlar Spark'ın frontmatter'a yazdığı değerler; burada yalnızca
 * Türkçe karşılıkları duruyor. Bilinmeyen değer sessizce gizleniyor —
 * yeni bir kategori bülteni yayınlanmaktan alıkoymasın.
 */
/**
 * Radar kategorileri — eksen ÜRÜN TİPİ.
 *
 * Önceki set ("eBPF", "moleküler gastronomi", "noir asset kütüphaneleri")
 * taksonomi değil örnek listesiydi; o gün o dalda iki doğrulanabilir solo
 * kurucu bulmak neredeyse imkânsızdı ve joker sürekli devreye giriyordu.
 *
 * Bu on kova hem dünyayı kapsıyor hem de her gün bulunabilir, ve
 * aralarındaki fark bir iş modeli farkı — yani bültenin sorduğu
 * "hangisi ayakta kalıyor" sorusuna gerçekten cevap veriyorlar.
 */
export const RADAR_CATEGORY: Record<string, string> = {
  saas: 'SaaS',
  eklenti: 'Eklenti',
  'gelistirici-araci': 'Geliştirici aracı',
  oyun: 'Oyun',
  icerik: 'İçerik',
  'dijital-varlik': 'Dijital varlık',
  'dizin-veri': 'Dizin & veri',
  otomasyon: 'Otomasyon',
  donanim: 'Donanım',
  'hizmet-urunu': 'Hizmet ürünü',
  'pazar-yeri': 'Pazar yeri',
  'e-ticaret': 'E-ticaret',
};

/** İngilizce Radar sayfalarının kategori etiketleri; slug'lar aynı. */
export const RADAR_CATEGORY_EN: Record<string, string> = {
  saas: 'SaaS',
  eklenti: 'Plugin',
  'gelistirici-araci': 'Developer tool',
  oyun: 'Game',
  icerik: 'Content',
  'dijital-varlik': 'Digital asset',
  'dizin-veri': 'Directory & data',
  otomasyon: 'Automation',
  donanim: 'Hardware',
  'hizmet-urunu': 'Productized service',
  'pazar-yeri': 'Marketplace',
  'e-ticaret': 'E-commerce',
};

export const radarKategori = (cat: string, lang: Locale): string =>
  (lang === 'en' ? RADAR_CATEGORY_EN : RADAR_CATEGORY)[cat] ?? cat;



export const RADAR_REVENUE_SOURCE: Record<string, string> = {
  platform: 'Platform verisi',
  interview: 'Kurucu mülakatı',
  self_reported: 'Kurucu beyanı',
  developer_blog: 'Geliştirici yazısı',
  estimated: 'Tahmin (yöntem yazıda)',
  unknown: 'Kaynağı belirsiz',
};

export const RADAR_REVENUE_SOURCE_EN: Record<string, string> = {
  platform: 'Platform data',
  interview: 'Founder interview',
  self_reported: 'Self-reported by the founder',
  developer_blog: 'Developer blog post',
  estimated: 'Estimate (method in the text)',
  unknown: 'Source unclear',
};

export const RADAR = {
  path: 'radar',
  name:  { en: 'Radar', tr: 'Radar' } as Record<Locale, string>,
  blurb: {
    en: 'Daily briefings written by AI agents from data pipelines I set up, published without my edits. Written in Turkish, translated by a model.',
    tr: 'Yapay zekâ ajanları tarafından derlenen ve otomatik veri akışlarıyla doğrudan yayına alınan günlük bültenler.',
  } as Record<Locale, string>,
};

/**
 * Radar serileri. Her seri ayrı bir ajan görevine karşılık gelir ve
 * Drive'da kendi klasörü vardır. Yeni bir günlük bülten eklemek:
 * buraya bir satır + Drive'da aynı adla klasör.
 */
export const RADAR_SERIES = {
  'solo-founder': {
    name: 'Solo Girişimci Bülteni',
    driveFolder: 'Radar/Solo Girişimci Bülteni',
    blurb: 'Doğrulanmış gelir ve ciro rakamlarıyla tek kişilik yazılım girişimlerini inceleyen günlük bülten.',
  },
  'saas': {
    name: 'SaaS Bülteni',
    driveFolder: 'Radar/SaaS Bülteni',
    blurb: 'Büyüyen SaaS girişimlerinin iş modellerini, gelir metriklerini ve dönüm noktalarını aktaran günlük vaka analizi.',
  },
  'github-radar': {
    name: 'GitHub Radar',
    driveFolder: 'Radar/GitHub Radar',
    blurb: 'Öne çıkan açık kaynak projelerin mimari kararlarını, topluluk dinamiklerini ve canlı sistem risklerini değerlendiren bülten.',
  },
  'indie-postmortem': {
    name: 'Indie Oyun Bülteni',
    driveFolder: 'Radar/Indie Oyun Bülteni',
    blurb: 'Bağımsız oyunların çıkış süreçlerini, istek listesi dinamiklerini, dağıtım stratejilerini ve şeffaf gelir tablolarını ele alan günlük inceleme.',
  },
  'paper-to-prod': {
    name: 'Makale Bülteni',
    driveFolder: 'Radar/Makale Bülteni',
    blurb: 'Akademik yapay zekâ ve bilgisayar bilimleri makalelerinin üretim ortamına uygulanabilirliğini, kod kalitesini ve getireceği maliyet avantajlarını irdeleyen bülten.',
  },
} as const;

export type RadarSeries = keyof typeof RADAR_SERIES;

/**
 * Serilerin İngilizce adı ve açıklaması. RADAR_SERIES'e alan olarak
 * eklenmedi: scripts/lib/series.mjs o bloğu regex'le okuyor ve
 * series.json Apps Script'in sözleşmesi, ona dokunmuyoruz.
 */
export const RADAR_SERIES_EN: Record<RadarSeries, { name: string; blurb: string }> = {
  'solo-founder': {
    name: 'Solo Founder Bulletin',
    blurb: 'A daily look at one-person software businesses, with revenue figures checked against their sources.',
  },
  'saas': {
    name: 'SaaS Bulletin',
    blurb: 'A daily case study of a growing SaaS company: business model, revenue metrics and turning points.',
  },
  'github-radar': {
    name: 'GitHub Radar',
    blurb: 'Notable open source projects: their architecture decisions, community health and production risks.',
  },
  'indie-postmortem': {
    name: 'Indie Game Bulletin',
    blurb: 'A daily review of indie game launches: wishlists, distribution choices and open revenue numbers.',
  },
  'paper-to-prod': {
    name: 'Paper Bulletin',
    blurb: 'AI and computer science papers read for one question: can this run in production, and what does it cost?',
  },
};

/** Seri adı, sayfanın diline göre. Bilinmeyen seri slug olarak döner. */
export function radarSeriAdi(seri: string, lang: Locale): string {
  if (lang === 'en') return RADAR_SERIES_EN[seri as RadarSeries]?.name ?? seri;
  return (RADAR_SERIES as Record<string, { name: string }>)[seri]?.name ?? seri;
}
export function radarSeriBlurb(seri: string, lang: Locale): string {
  if (lang === 'en') return RADAR_SERIES_EN[seri as RadarSeries]?.blurb ?? '';
  return (RADAR_SERIES as Record<string, { blurb: string }>)[seri]?.blurb ?? '';
}

export const HUB = {
  path: 'workbench',
  /* 2026-12-05: menü beş kapıya indi. Dört koleksiyon okura ayrı bölüm
     olarak değil, tek "Yazılar" akışı olarak görünüyor; tür bir etiket. */
  name:  { en: 'Writing', tr: 'Yazılar' } as Record<Locale, string>,
  blurb: {
    en: 'Everything I write, newest first. Long essays, short notes and links in one list.',
    tr: 'Yazdığım her şey, en yenisi üstte. Uzun denemeler, kısa notlar ve linkler aynı listede.',
  } as Record<Locale, string>,
};

/** Anasayfa hero'su. Maggie'nin kalıbı: kalın isim + cümlenin devamı. */
/** Yazılımda ilk yıl. Deneyim süresi buradan hesaplanıyor, elle yazılmıyor. */
export const KARIYER_BASLANGIC = 2015;

/** Tarih biçimleme için BCP-47 etiketi. Sayfa dosyalarında lang === 'tr' dallanması yasak. */
export const LOCALE_TAG: Record<Locale, string> = { en: 'en-GB', tr: 'tr-TR' };

export const HERO: Record<Locale, { name: string; rest: string; role: string; now: string }> = {
  en: {
    name: 'Cemal Önder',
    rest: '. Where I write about my own projects, what I read and what keeps me thinking.',
    role: 'Solution architect',
    now: 'Building my own projects with agents',
  },
  tr: {
    name: 'Cemal Önder',
    rest: '. Kendi projelerimi, okuduklarımı ve kafama takılanları yazdığım yer.',
    role: 'Çözüm mimarı',
    now: 'Kendi projelerimi ajanlarla yapıyorum',
  },
};

/**
 * Üst navigasyon — beş kapı, açılır menü yok (2026-12-05 sadeleştirmesi).
 * `global: true` dil önekini almayan adres demek (Radar dil bağımsız).
 * Kullandıklarım, Arşiv ve abonelik altbilgide: FOOTER_LINKS.
 */
/** `isaret`: bölümün sayfa başlığındaki işaret (Isaret.astro); menüde de o oynuyor. */
export type NavItem = {
  label: string; href: string; global?: boolean;
  isaret?: 'radar' | 'kitap' | 'kalem' | 'proje' | 'konum' | 'saat' | 'disk' | 'sayac';
};
export const NAV: Record<Locale, NavItem[]> = {
  en: [
    { label: 'Writing', href: '/workbench', isaret: 'kalem' },
    { label: 'Books', href: '/library', isaret: 'kitap' },
    { label: 'Shelves', href: '/shelves', isaret: 'disk' },
    { label: 'Now', href: '/now', isaret: 'saat' },
    /* 2. aşama: İngilizce Radar çevrilmiş sayıları gösteriyor, kalanı /tr/radar'a yönleniyor. */
    { label: 'Radar', href: '/radar', isaret: 'radar' },
    { label: 'Projects', href: '/projects', isaret: 'proje' },
    { label: 'About', href: '/about', isaret: 'konum' },
  ],
  tr: [
    { label: 'Yazılar', href: '/workbench', isaret: 'kalem' },
    { label: 'Kitaplar', href: '/library', isaret: 'kitap' },
    { label: 'Raflar', href: '/shelves', isaret: 'disk' },
    { label: 'Şu Sıralar', href: '/now', isaret: 'saat' },
    { label: 'Radar', href: '/radar', isaret: 'radar' },
    { label: 'Projeler', href: '/projects', isaret: 'proje' },
    { label: 'Hakkımda', href: '/about', isaret: 'konum' },
  ],
};

/** Altbilgideki ikincil bağlantılar. */
export const FOOTER_LINKS: Record<Locale, NavItem[]> = {
  en: [
    { label: 'Uses', href: '/uses' },
    { label: 'Site in numbers', href: '/stats' },
    { label: 'Archive', href: '/archive' },
    { label: 'Subscribe', href: '/subscribe' },
    { label: 'AI usage', href: '/ai' },
  ],
  tr: [
    { label: 'Kullandıklarım', href: '/uses' },
    { label: 'Sayılarla site', href: '/stats' },
    { label: 'Arşiv', href: '/archive' },
    { label: 'Abone ol', href: '/subscribe' },
    { label: 'Yapay zeka kullanımı', href: '/ai' },
  ],
};

/**
 * Sayfa metinleri. Sayfa dosyaları tek dilli olduğu için içlerinde
 * `lang === 'tr' ? ... : ...` yazmak hem ölü dal hem ikizleme üretiyordu.
 * Metin burada, sayfa sadece `PAGE[lang].x` diyor.
 */
export const PAGE: Record<Locale, {
  back: string;
  home: string;
  updated: string;
  tools: string;
  repoPath: string;
  showFile: string;
  topicsBlurb: string;
  topicBlurb: (topic: string) => string;
  tagsTitle: string;
  tagsBlurb: string;
  tagBlurb: (tag: string) => string;
  archiveTitle: string;
  archiveBlurb: string;
  nowTitle: string;
  nowBlurb: string;
  nowIntro: string;
  nowAll: string;
  nowOlder: string;
  nowNewer: string;
  subscribe: string;
  translated: string;
  audience: string;
  recently: string;
  findTitle: string;
  findBlurb: string;
  symptoms: string;
  clear: string;
  allPlaybooks: string;
  problem: string;
  context: string;
  match: string;
  noSelection: string;
  noMatch: string;
  findAction: string;
  notFoundTitle: string;
  notFoundDek: string;
  notFoundHead: string;
  /** Diğer dildeki aynı cümle: 404 tek dosya, iki dil de yazılı. */
  notFoundAlt: string;
}> = {
  en: {
    back: 'Back home',
    home: 'Home',
    updated: 'Updated',
    tools: 'Allowed tools',
    repoPath: 'Repo path',
    showFile: 'Show the full file',
    topicsBlurb: 'Everything I write sits under one of six headings. A topic can appear in any format.',
    topicBlurb: (t) => `Everything filed under ${t} — essays, notes, playbooks and signals.`,
    tagsTitle: 'Tags',
    tagsBlurb: 'Free-form labels, unlike the six fixed topics. Bigger means more often.',
    tagBlurb: (t) => `Everything tagged ${t}.`,
    archiveTitle: 'Archive',
    archiveBlurb: 'Everything I have written here, newest first. Yearly, in one list.',
    nowTitle: 'Now',
    nowBlurb: 'My short posts and scribbles.',
    nowIntro: 'My short posts and scribbles: links I found and things I keep thinking about.',
    nowAll: 'Back to the feed',
    nowOlder: 'Previous',
    nowNewer: 'Next',
    subscribe: 'Subscribe',
    translated: 'Machine-translated from the Turkish original; not yet reviewed by me.',
    audience: 'Assumed audience',
    recently: 'Recently',
    findTitle: 'Which playbook?',
    findBlurb: 'Pick the symptoms you are seeing. Matching playbooks rise to the top.',
    symptoms: 'Symptoms',
    clear: 'Clear',
    allPlaybooks: 'All playbooks',
    problem: 'Problem',
    context: 'Context',
    match: 'match',
    noSelection: 'Nothing selected — showing everything, cheapest fix first.',
    noMatch: 'Nothing matches that combination. Try removing a symptom.',
    findAction: 'Which playbook? Find it by symptom',
    notFoundTitle: 'Not found',
    notFoundDek: 'That page does not exist.',
    notFoundHead: "This page isn't here.",
    notFoundAlt: 'Bu sayfa burada yok.',
  },
  tr: {
    back: 'Ana sayfaya dön',
    home: 'Ana sayfa',
    updated: 'Güncellendi',
    tools: 'İzinli araçlar',
    repoPath: 'Repo yolu',
    showFile: 'Tam metni göster',
    topicsBlurb: 'Yazıların konuya göre gruplanmış hali.',
    topicBlurb: (t) => `${t} konusundaki yazılar.`,
    tagsTitle: 'Etiketler',
    tagsBlurb: 'Konuların dışında kalan serbest etiketler.',
    tagBlurb: (t) => `${t} etiketli tüm içerikler.`,
    archiveTitle: 'Arşiv',
    archiveBlurb: 'Yayınladığım her şey, tarih sırasıyla.',
    nowTitle: 'Şu Sıralar',
    nowBlurb: 'Paylaşımlarım ve karalamalarım.',
    nowIntro: 'Paylaşımlarım, karalamalarım. Katılmadığın ya da eklemek istediğin bir yer olursa o kısmı işaretleyip yanına yazabilirsin, okuyanların ne düşündüğünü duymak isterim.',
    nowAll: 'Akışa dön',
    nowOlder: 'Önceki',
    nowNewer: 'Sonraki',
    subscribe: 'Abone ol',
    translated: 'İngilizce aslından makine çevirisi; henüz gözden geçirmedim.',
    audience: 'Hedef kitle',
    recently: 'Son eklenenler',
    findTitle: 'Hangi kılavuz?',
    findBlurb: 'Seçilen belirtilere uyan kılavuzlar üste çıkar.',
    symptoms: 'Belirtiler',
    clear: 'Temizle',
    allPlaybooks: "Tüm kılavuzlar",
    problem: 'Problem',
    context: 'Bağlam',
    match: 'eşleşme',
    noSelection: 'Bütün kılavuzlar, en kolay çözümden başlayarak.',
    noMatch: 'Bu belirtilere uyan kılavuz yok.',
    findAction: 'Hangi kılavuz? Belirtiden bul',
    notFoundTitle: 'Sayfa bulunamadı',
    notFoundDek: 'Adres değişmiş ya da sayfayı kaldırmış olabilirim.',
    notFoundHead: 'Bu sayfa burada yok.',
    notFoundAlt: "This page isn't here.",
  },
};

/** Bir konunun o dildeki adı: ana konu -> serbest konu -> ham metin. */
export function topicLabel(topic: string, lang: Locale): string {
  return (TOPIC_LABELS as Record<string, Dict>)[topic]?.[lang]
    ?? TOPIC_EXTRA[topic]?.[lang]
    ?? topic;
}
