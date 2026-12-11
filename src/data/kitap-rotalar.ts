/**
 * İnteraktif kitapta okuma rotaları: kitabı baştan sona okumak istemeyen için
 * bir konunun izini süren, elle seçilmiş bölüm sıraları. Kitap JSON'u import'ta
 * baştan üretildiği için rotalar burada, bölüm kimliğiyle duruyor.
 *
 * Bir bölüm kimliği kitapta yoksa build durur (lib/kitap-rotalar.ts).
 */
import type { Konu } from '../lib/kitap-konu';

export type Rota = {
  id: string;
  ad: string;
  ikon: Konu;
  /** Rotanın neden var olduğu, tek cümle. */
  neden: string;
  bolumler: string[];
};

/** 'c046-c051' gibi aralıkları ve tek kimlikleri düz listeye açar. */
const b = (...parca: string[]) => parca.flatMap(p => {
  const [bas, son] = p.split('-');
  if (!son) return [bas];
  const [x, y] = [+bas.slice(1), +son.slice(1)];
  return Array.from({ length: y - x + 1 }, (_, i) => 'c' + String(x + i).padStart(3, '0'));
});

export const ROTALAR: Record<string, Rota[]> = {
  'airline-offers-orders': [
    {
      id: 'iskelet',
      ad: 'Kitabın iskeleti',
      ikon: 'pusula',
      neden: 'Her büyük kısmın giriş bölümü; bir oturuşta bütün haritayı kafana yerleştirmek için.',
      bolumler: b('c002', 'c004', 'c007', 'c017', 'c034', 'c065', 'c095', 'c106', 'c127', 'c131', 'c170', 'c204', 'c211', 'c239', 'c256'),
    },
    {
      id: 'gelir-yonetimi',
      ad: 'Gelir yönetiminin temelleri',
      ikon: 'egri',
      neden: 'Koltuğun kaça satılacağına nasıl karar verildiğini, rezervasyon sınıflarından bağımlı talebe kadar sırayla anlatan bölümler.',
      bolumler: b('c034-c039', 'c046-c061', 'c171', 'c175-c177'),
    },
    {
      id: 'ucretler',
      ad: 'Ücretler nasıl işler',
      ikon: 'fiyat',
      neden: 'Bir biletin fiyatının arkasındaki ücret dosyalama, kural kategorileri ve güzergâh fiyatlama düzeni.',
      bolumler: b('c106-c119'),
    },
    {
      id: 'teklif-siparis',
      ad: 'Tekliften siparişe',
      ikon: 'siparis',
      neden: 'Teklifin nasıl kurulduğundan PNR ve biletin yerini alacak tek siparişe kadar, kitabın asıl konusu.',
      bolumler: b('c065-c068', 'c081', 'c084', 'c092-c101', 'c133', 'c142-c144'),
    },
    {
      id: 'ndc',
      ad: "NDC'yi anlamak",
      ikon: 'ag',
      neden: 'GDS düzeninden NDC ile gelen hibrit döneme, acentenin ve havayolunun bu geçişte ne kazanıp ne kaybettiğine bakan bölümler.',
      bolumler: b('c127', 'c129-c132', 'c134-c137', 'c141', 'c145-c151', 'c157', 'c180-c181', 'c193'),
    },
    {
      id: 'yolcu',
      ad: 'Fiyat ve yolcu davranışı',
      ikon: 'dusunce',
      neden: 'Yolcunun fiyatı nasıl algıladığı, neden vazgeçtiği, neyi sahiplendiği; davranış tarafından okumak isteyen için.',
      bolumler: b('c009', 'c028', 'c030', 'c073-c075', 'c078', 'c082-c083', 'c124'),
    },
    {
      id: 'yapay-zeka',
      ad: 'Yapay zekâ ajanları',
      ikon: 'robot',
      neden: 'Arama, kişiselleştirme ve rezervasyon yapan ajanların seyahat satışını nasıl değiştirdiği.',
      bolumler: b('c211', 'c220-c221', 'c225-c238', 'c244', 'c248'),
    },
    {
      id: 'yapay-zeka-tarihi',
      ad: 'Yapay zekâ buraya nasıl geldi',
      ikon: 'cip',
      neden: 'Turing\'den bugünkü dil modellerine uzanan yol ve yapay zekânın havacılıkta yöneylem araştırmasıyla nerede buluştuğu.',
      bolumler: b('c211-c219', 'c222-c224', 'c247'),
    },
    {
      id: 'gelecek',
      ad: 'Geleceğin havayolu',
      ikon: 'ucak',
      neden: 'Planlamadan kişiselleştirmeye, kuantumdan blokzincire kadar önümüzdeki on yılda havayolu satışını neyin değiştireceği.',
      bolumler: b('c239-c246', 'c249-c256'),
    },
  ],
};
