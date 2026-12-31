import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

/** What every project has. A logo has nothing more. */
const project = z.object({
  title: z.string(),
  tagline: z.string(), // One line under the title
  category: z.string().optional(), // Shown on the case study instead of the type, such as "Web & Mobile App"
  industry: z.string(),
  role: z.string(),
  tools: z.array(z.string()).min(1),
  tags: z.array(z.string()).min(1), // The round tags, six for each project
  order: z.number().int(), // 1 is the newest
  draft: z.boolean().default(false), // A draft shows in `npm run dev`, but not on the published site.
  // Two files without a number: cover.png is the picture on the cards, and top.png the first one of the case study.
  topImage: z.string(), // What top.png shows
  intro: z.string(), // The large text
  overview: z.string(), // The small text under it. "\n\n" starts a new paragraph.
  // What the pictures 01, 02, 03... show, in this order. Picture 2 is the file 02.png (or .jpg, .webp) in the
  // project's own folder. While it is missing, `npm run dev` shows its number and size (see CaseImage.astro).
  // Mobile apps have 9, web apps 5, websites and logos 3.
  images: z.array(z.string()).min(3),
  // Part of the text, but without a place in the design: these two and the grid below.
  year: z.number().int().optional(),
  captions: z.array(z.string()).optional(),
});

const projects = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/projects' }),
  // The type chooses the design of the case study. It is also for the filter and the cards.
  schema: z.discriminatedUnion('type', [
    project.extend({ type: z.literal('Logo') }),
    project.extend({
      type: z.enum(['Mobile app', 'Web app', 'Website']),
      problem: z.string(),
      goal: z.string(),
      process: z.string(),
      // The first goes with the project context, the second is the design decision. The design has no place for the third.
      features: z.array(z.object({ title: z.string(), text: z.string() })).length(3),
      style: z.object({
        fonts: z.array(z.string()).min(1), // "Inter", or "Inter for body text": the page shows only the name.
        grid: z.string().optional(),
        colors: z.array(z.object({ name: z.string(), hex })).min(1),
      }),
    }),
  ]),
});

export const collections = { projects };
