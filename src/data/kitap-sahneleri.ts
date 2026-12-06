/**
 * İnteraktif kitapların metnine gömülen sahneler.
 *
 * Kitap JSON'u `pnpm books:import` ile baştan üretiliyor, o yüzden yerleşim
 * burada duruyor: bölüm, alt başlık, çapa ve etiket. Çapa, alt başlıktaki bir
 * paragrafın, listenin (maddeler boşlukla birleşik) ya da tablonun
 * (`başlık | başlık`) başı; sahne o bloğun hemen arkasına giriyor. Çapa
 * bulunamazsa build durur, sessizce kaybolan sahne olmasın.
 *
 * Plan: https://claude.ai/artifact/DmiGYuphbF5Z8cNLjrMKHF
 */
export type Sahne = {
  /** Alt başlık kimliği, ör. `konu-3`. */
  bolum: string;
  /** Bloğun ilk kelimeleri. */
  capa: string;
  /** `src/scripts/kitap-sahne/boot.ts` içindeki custom element. */
  etiket: string;
  /** Ekran okuyucu ve JS gelmeden görünen tek cümle. */
  aciklama: string;
};

export const SAHNELER: Record<string, Record<string, Sahne[]>> = {
  'airline-offers-orders': {
    c034: [{
      bolum: 'konu-3', capa: 'Terim | Teknik Tanım', etiket: 'c-ag-terimleri',
      aciklama: 'LAX, DFW, LHR ve BOS haritasında bacak, segment, O&D hizmeti ve pazar sekmelerle ayrı ayrı çiziliyor.',
    }],
    c042: [{
      bolum: 'konu-3', capa: 'PB = min[', etiket: 'c-kapi',
      aciklama: '20 koltuklu bir kabine onaylı yolcu, go-show, standby ve kayıtsız yolcu binerken gelmeyenler ve bağlantıyı kaçıranlar düşüyor; formül canlı hesaplanıyor.',
    }],
    c043: [{
      bolum: 'konu-3', capa: 'Bununla birlikte, aktarmalı uçuşlar', etiket: 'c-bacak-od',
      aciklama: 'LAX-DFW uçuşundaki son koltuk için yerel 250 dolarlık yolcu ile 400 dolarlık LAX-DFW-BOS aktarmalı yolcu yarışıyor; bacak bazlı ve O&D bazlı karar yan yana.',
    }],
    c065: [{
      bolum: 'konu-7', capa: 'Düşük Yakıt Tüketimi', etiket: 'c-turnaround',
      aciklama: '180 kişilik bir uçağın yerdeki dönüşü zaman çizelgesinde; kayıtlı bagaj oranı düştükçe dönüş kısalıyor ve günde yapılan sefer sayısı artıyor.',
    }],
    c095: [{
      bolum: 'konu-3', capa: 'Sistem mimarisi açısından', etiket: 'c-order-kayitlari',
      aciklama: 'Bagaj, koltuk, uçuş değişikliği ve lounge eklendikçe eski dünyada PNR, e-bilet ve EMD kayıtlarına, Order dünyasında tek siparişe kaç dokunuş gittiği sayılıyor.',
    }],
  },
};

export const sahneler = (kitap: string, bolum: string, altBaslik: string) =>
  (SAHNELER[kitap]?.[bolum] ?? []).filter(s => s.bolum === altBaslik);
