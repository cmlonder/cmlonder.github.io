// Proje sayfaları için paylaşım görseli.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { ogPng } from '../../../lib/kapak';

export async function getStaticPaths() {
  return (await getCollection('projects')).filter((e) => e.id.startsWith('tr/'))
    .map((entry) => ({ params: { slug: entry.id.split('/').pop()! }, props: { entry } }));
}
export const GET: APIRoute = ({ props }) => {
  const { entry } = props as any;
  return ogPng({ tohum: entry.id, baslik: `${entry.data.title}: ${entry.data.what}`, ust: 'Proje', alt: `cmlonder.com · ${entry.data.stack.slice(0, 4).join(' · ')}` });
};
