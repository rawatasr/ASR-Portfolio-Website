import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Image fields are file names inside the project's own folder, such as "./screen-1.webp".
// If the file isn't there yet, the page shows a labeled placeholder (see ProjectImage.astro).
const picture = { image: z.string(), alt: z.string() };

const projects = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/projects' }),
  schema: z.object({
    // Always
    title: z.string(),
    summary: z.string(),
    type: z.enum(['Mobile app', 'Web app', 'Website']),
    industry: z.string(),
    year: z.number().int(),
    role: z.string(),
    tools: z.array(z.string()).min(1),
    order: z.number().int(),
    cover: z.string(),
    coverAlt: z.string(),
    overview: z.string(),
    highlights: z.array(z.object({ title: z.string(), text: z.string(), ...picture })).min(1).max(3),
    screens: z.array(z.object(picture)).min(4).max(8),
    // Optional
    problem: z.string().optional(),
    process: z
      .object({ text: z.string(), image: z.string().optional(), alt: z.string().optional() })
      .optional(),
    style: z
      .object({
        fonts: z.array(z.string()),
        grid: z.string().optional(),
        colors: z.array(z.object({ name: z.string(), hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/) })),
      })
      .optional(),
    result: z.string().optional(),
    behance: z.url().optional(),
  }),
});

export const collections = { projects };
