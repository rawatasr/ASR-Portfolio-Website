// Helpers shared by the home portfolio, the work page and the case studies.
import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';

/** All projects, newest first. */
export const getProjects = async () => (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

const files = import.meta.glob<{ default: ImageMetadata }>('/src/content/projects/*/*.{webp,png,jpg,jpeg,avif}', { eager: true });

/** The type of a project as the cards show it: "Platform: Web App". */
export const platform = { 'Mobile app': 'Mobile App', 'Web app': 'Web App', Website: 'Website' };

/** Finds a picture in a project's folder. The number 4 finds 04.png or 4.jpg, and "cover" finds cover.webp. */
export const findImage = (project: string, name: string | number) =>
  Object.entries(files).find(([path]) => {
    const [folder, file] = path.split('/').slice(-2);
    const stem = file.replace(/\.\w+$/, '');
    return folder === project && (typeof name === 'number' ? Number(stem) === name : stem === name);
  })?.[1].default;

/** How strongly two colors stand out from each other, from 1 to 21 (WCAG contrast). */
const contrast = (...colors: [string, string]) => {
  const [light, dark] = colors
    .map((hex) => {
      const [r, g, b] = [1, 3, 5]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

/** Black or white text, whichever is easier to read on a color. */
export const ink = (background: string) => (contrast(background, '#111111') > contrast(background, '#ffffff') ? '#111111' : '#ffffff');

/** The color of a project's large numbers: the first of its colors that stands out on the dark page. */
export const accent = (colors: { hex: string }[]) => colors.find(({ hex }) => contrast(hex, '#111111') >= 3)?.hex ?? '#ffffff';
