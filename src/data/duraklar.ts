// Hakkımda yolculuğunun durakları; anasayfadaki şerit de buradan okuyor.
export interface Durak { yil: string; yer: string; sehir: string; not: string; kapi?: [number, number] }
export const DURAKLAR: Durak[] = [
  { yil: '2015', yer: 'Yıldız Teknik Üniversitesi', sehir: 'İstanbul', not: 'Bilgisayar mühendisliğini burada bitirdim; yüksek lisansın tez aşaması da yine burada sürüyor.', kapi: [860, 560] },
  { yil: '2016 – 2018', yer: 'Turkcell', sehir: 'İstanbul', not: 'İlk işim buradaydı, milyonlarca kişinin kullandığı BiP’in arka tarafında API yazıyordum.', kapi: [700, 452] },
  { yil: '2018 – 2019', yer: 'Adesso', sehir: 'Dortmund', not: 'Merkezi Dortmund’da olan bu yazılım evinde sıfırdan kurulan projelerde çalıştım.', kapi: [700, 360] },
  { yil: '2019 – 2021', yer: 'Easy Software', sehir: 'Leipzig', not: 'Merkezi Leipzig’de olan bu şirkette ekiplerin ortak kullandığı altyapı servislerinde çalıştım.', kapi: [690, 556] },
  { yil: '2021 – 2022 · 2024 – 2025', yer: 'Trendyol', sehir: 'İstanbul', not: 'E-ticaretin en yoğun tarafındaydım; milyonlarca ürünü, aramayı ve kampanya zirvelerini taşıyan servisler. Paris’ten sonra bir yıllığına geri döndüm.', kapi: [1100, 330] },
  { yil: '2022 – 2024', yer: 'Heetch', sehir: 'Paris', not: 'Avrupa ve Afrika’da çalışan bir çağrılı taşımacılık şirketinde, yeni ülkelere açılırken sürücü tarafında çalıştım.', kapi: [420, 560] },
  { yil: '2025 –', yer: 'Turkish Technology', sehir: 'İstanbul', not: 'Şimdi havayolunun teklif ve sipariş sistemlerinin mimarisi üzerinde çalışıyorum.' },
];
