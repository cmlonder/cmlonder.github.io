// Her Radar bülteni için paylaşım görseli (1200x630), build sırasında.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { RADAR_SERIES } from '../../../../config';
import { formatDate } from '../../../../lib/content';
import { ogPng } from '../../../../lib/kapak';

export async function getStaticPaths() {
  return (await getCollection('radar')).filter((e) => !e.data.draft).map((entry) => {
    const [series, date] = entry.id.split('/');
    return { params: { series, date }, props: { entry, series } };
  });
}
export const GET: APIRoute = ({ props }) => {
  const { entry, series } = props as any;
  const ad = RADAR_SERIES[series as keyof typeof RADAR_SERIES]?.name ?? series;
  return ogPng({ tohum: entry.id, baslik: entry.data.summary || entry.data.title, ust: `Radar · ${ad}`, alt: `cmlonder.com · ${formatDate(entry.data.date, 'tr')}` });
};
