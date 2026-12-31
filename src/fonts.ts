// The fonts of a case study: each project font is shown in its own letters, and the tags are in Inter.
import type { CollectionEntry } from 'astro:content';
import type { ProductData } from './projects';
type Project = CollectionEntry<'projects'>['data'];

// These four aren't on Google Fonts, so the closest free font stands in for them. Helvetica is on most computers.
const standIns: Record<string, string> = {
  'Aura Luxess': 'Bodoni Moda',
  'Neue Haas Grotesk': 'Helvetica',
  'Product Sans': 'Google Sans',
  Thunder: 'Antonio',
};

/** The fonts to show. "Inter for body text" has the name "Inter" and the use "body text". */
export const projectFonts = ({ style }: ProductData) =>
  style.fonts.map((font) => {
    const [name, use] = font.split(' for ');
    return { name, use, family: standIns[name] ?? name };
  });

/** The address of these fonts. Google Fonts sends only the letters that the page shows, so this is a small download. */
export const fontLink = (project: Project) => {
  const fonts = project.type === 'Logo' ? [] : projectFonts(project); // The page of a logo has no font samples.
  const letters = new Set(['Aa', ...fonts.map(({ name }) => name), ...project.tags.map((tag) => tag.toUpperCase())].join(''));
  const families = new Set(['Inter:wght@400;600;700']);
  for (const { family } of fonts) {
    if (family === 'Fjalla One') families.add(family); // It has one weight.
    else if (!['Inter', 'Manrope', 'Helvetica'].includes(family)) families.add(`${family}:wght@600;700`); // Every page already has Manrope.
  }
  const query = [...families].map((family) => `family=${family.replaceAll(' ', '+')}`).join('&');
  return `https://fonts.googleapis.com/css2?${query}&text=${encodeURIComponent([...letters].sort().join(''))}&display=swap`;
};
