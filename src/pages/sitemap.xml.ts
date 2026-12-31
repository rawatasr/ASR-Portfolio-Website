// The list of pages for search engines. New projects are added by themselves, and drafts stay out.
import type { APIRoute } from 'astro';
import { getProjects } from '../projects';
import { url } from '../site';

export const GET: APIRoute = async ({ site }) => {
  const paths = ['', 'work/', ...(await getProjects()).map(({ id }) => `work/${id}/`)];
  const pages = paths.map((path) => `  <url><loc>${new URL(url(path), site).href}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
