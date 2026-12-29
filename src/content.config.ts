import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

const projects = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/projects' }),
  schema: z.object({
    // Always
    title: z.string(),
    tagline: z.string(), // One line under the title
    type: z.enum(['Mobile app', 'Web app', 'Website']), // For the filter and the cards
    industry: z.string(),
    year: z.number().int(),
    role: z.string(),
    tools: z.array(z.string()).min(1),
    order: z.number().int(),
    coverAlt: z.string(), // The cover itself is cover.webp, and cover-mobile.webp for phones.
    // One of these. A cover with a plain background sits in a wide panel of that color. A cover with a picture
    // behind the device fills the panel, and coverFocus says which part stays visible: 0 is the top, 100 the bottom.
    coverColor: hex.optional(),
    coverFocus: z.number().min(0).max(100).optional(),
    intro: z.string(),
    problem: z.string(),
    goal: z.string(),
    features: z.array(z.object({ title: z.string(), text: z.string() })).length(3),
    // What the pictures 01, 02, 03 and 04 show, in this order. Picture 2 is the file 02.png (or .jpg, .webp)
    // in the project's own folder. While it is missing, `npm run dev` shows its number (see ImageSlot.astro).
    images: z.array(z.string()).length(4),
    style: z.object({
      fonts: z.array(z.string()).min(1),
      grid: z.string().optional(),
      colors: z.array(z.object({ name: z.string(), hex })).min(1), // The main color first
    }),
    // Optional
    platform: z.string().optional(), // Shown on the case study instead of the type, such as "iOS App"
    process: z.string().optional(),
    result: z.string().optional(),
    note: z.string().optional(), // A personal line at the end
    behance: z.url().optional(),
  }),
});

export const collections = { projects };
