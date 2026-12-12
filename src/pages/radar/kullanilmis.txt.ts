import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { RADAR_SERIES } from '../../config';

/**
 * Spark'ın "bunları bir daha seçme" listesi.
 *
 * Spark URL çekemiyor ve hafızası yok; prompt'taki "daha önce yayımlananı
 * seçme" kuralı bu listeyi görmeden işe yaramıyordu (Aralık 2026'da Makale
 * Bülteni beş gün üst üste yayımlanmış makale seçti). Apps Script bu dosyayı
 * her sabah çekip Drive'ın ana dizinine Radar-Kullanilmis-Konular.md olarak
 * yazıyor, Spark prompt'u oradan okuyor.
 *
 * Kimlikler check-radar'ın baktığı alanlar (scripts/lib/radar-topics.mjs →
 * SUBJECT_KEY). Kimliği olmayan eski sayılar başlığıyla yazılıyor.
 */
const KIMLIK: Record<string, 'arxiv' | 'repo' | 'game' | 'subjects'> = {
  'paper-to-prod': 'arxiv',
  'github-radar': 'repo',
  'indie-postmortem': 'game',
  'solo-founder': 'subjects',
  'saas': 'subjects',
};

export const GET: APIRoute = async () => {
  const hepsi = (await getCollection('radar')).filter((e) => !e.data.draft);
  const satirlar: string[] = [
    '# Radar: daha önce yayımlanan konular',
    '',
    'Bu listedeki hiçbir ürünü, şirketi, repoyu, oyunu ya da arXiv makalesini yeniden seçme.',
    'Solo Girişimci ve SaaS serileri aynı listeyi paylaşır: birinde çıkan şirket ötekinde de seçilmez.',
    `Üretildi: ${new Date().toISOString().slice(0, 10)}`,
    '',
  ];

  for (const [slug, seri] of Object.entries(RADAR_SERIES)) {
    const alan = KIMLIK[slug];
    const girdiler = hepsi
      .filter((e) => e.id.split('/')[0] === slug)
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
    satirlar.push(`## ${seri.name} (${slug}) — alan: ${alan ?? 'yok'}, ${girdiler.length} sayı`, '');
    for (const e of girdiler) {
      const d = e.data as Record<string, unknown>;
      const v = alan ? d[alan] : undefined;
      const kimlik = Array.isArray(v) ? v.join(', ') : v ? String(v) : '';
      const tarih = e.data.date.toISOString().slice(0, 10);
      satirlar.push(`- ${tarih} | ${kimlik || '(kimlik yok)'} | ${e.data.title}`);
    }
    satirlar.push('');
  }

  return new Response(satirlar.join('\n'), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
};
