// Helpers shared by the home portfolio, the work page and the case studies.
import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

/** The text of an app or a website. A logo has no problem, goal, process, features or style. */
export type ProductData = Exclude<CollectionEntry<'projects'>['data'], { type: 'Logo' }>;

/** All projects, newest first. Drafts are only in the preview (`npm run dev`), not on the published site. */
export const getProjects = async () =>
  (await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft)).sort((a, b) => a.data.order - b.data.order);

const files = import.meta.glob<{ default: ImageMetadata }>('/src/content/projects/*/*.{webp,png,jpg,jpeg,avif}', { eager: true });

/** The type of a project as the cards show it: "Category: Web App". */
export const category = { 'Mobile app': 'Mobile App', 'Web app': 'Web App', Website: 'Website', Logo: 'Logo' };

/** Finds a picture in a project's folder: 4 finds 04.png or 4.jpg, "cover" finds cover.png or Cover.png. A .jpg or .png wins over a .webp. */
export const findImage = (project: string, name: string | number) =>
  Object.entries(files).find(([path]) => {
    const [folder, file] = path.split('/').slice(-2);
    const stem = file.replace(/\.\w+$/, '');
    return folder === project && (typeof name === 'number' ? Number(stem) === name : stem.toLowerCase() === name);
  })?.[1].default;

/** Is a color dark enough for white text? The text then has a contrast of at least 3.5. */
export const isDark = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.25;
};
