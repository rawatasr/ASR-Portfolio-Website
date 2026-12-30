# ASR Portfolio Website

Portfolio of Arvind Rawat, UI/UX Designer & Creative Developer. Built with Astro, Tailwind CSS and GSAP, and hosted on GitHub Pages.

- `npm install`, once after downloading the project
- `npm run dev` to preview the site
- `npm run build` to check that it builds

To add a case study, copy `src/content/project-template.md` to `src/content/projects/your-project/index.md` and put its images in the same folder: `cover.png` for the cards, `top.png` for the top of the case study, and the numbered ones, such as `01.png`. A mobile app has 9 numbered images, a web app 5, a website 3 and a logo 3. While one is missing, `npm run dev` shows its number and size; the published site leaves it out. A project with `draft: true` shows only in `npm run dev`.

The plan is in `PLAN.md`. The previous site is in `old-site/` and is not published.
