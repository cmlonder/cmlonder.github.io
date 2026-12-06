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
import uretilen from './kitap-sahneleri.json';

export type Sahne = {
  /** Alt başlık kimliği, ör. `konu-3`. */
  bolum: string;
  /** Bloğun ilk kelimeleri. */
  capa: string;
  /** `src/scripts/kitap-sahne/boot.ts` içindeki custom element. */
  etiket: string;
  /** Ekran okuyucu ve JS gelmeden görünen tek cümle. */
  aciklama: string;
  /** Sahnenin üstünde görünen kavram adı (plandan). */
  kavram?: string;
  /** Custom element nitelikleri: varyant, tohum, sayılar. */
  ayar?: Record<string, string>;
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

type Uretilen = { bolum: string; altBaslik: string; capa: string; etiket: string; kavram: string; aciklama: string; ayar: Record<string, string> };
const URETILEN = uretilen as unknown as Record<string, Uretilen[]>;

/** Elle yerleştirilenler artı plandan üretilenler (`scripts/kitap-sahne-yerlestir.mjs`). */
export const sahneler = (kitap: string, bolum: string, altBaslik: string): Sahne[] => [
  ...(SAHNELER[kitap]?.[bolum] ?? []).filter(s => s.bolum === altBaslik),
  ...(URETILEN[kitap] ?? []).filter(s => s.bolum === bolum && s.altBaslik === altBaslik)
    .map(s => ({ bolum: s.altBaslik, capa: s.capa, etiket: s.etiket, aciklama: s.aciklama, kavram: s.kavram, ayar: s.ayar })),
];

/** Kitaptaki toplam sahne sayısı (künyedeki sayaç için). */
export const sahneSayisi = (kitap: string) =>
  Object.values(SAHNELER[kitap] ?? {}).reduce((t, l) => t + l.length, 0) + (URETILEN[kitap]?.length ?? 0);
