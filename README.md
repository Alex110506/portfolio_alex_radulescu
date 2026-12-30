# Alexandru Rădulescu — Portfolio

Single-page portfolio told as one day passing while you scroll: torn-paper collage at dawn, projects by day, toolkit and career at night, contact at the next dawn. Built with React 19, TypeScript, Tailwind CSS v4 and Vite; the animation is plain canvas and CSS, with no animation library.

The opening has AI, Web and DevOps as faint overlapping outlines behind the papers. As they drift apart, five dots rise from the letters. Each one becomes the dot beside a project, and together they end up as the dot in `alexr.codes`.

Design inspired by [pyhe.me](https://pyhe.me/). The code, artwork and text here are original.

## Run

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
```

## Add your images

Static files are served from `public/`:

| File | Used for |
| --- | --- |
| `public/assets/alex.jpg` | Hero and About portrait |
| `public/uploads/cv-alex-radulescu.pdf` | "Download my CV" links + terminal `cv` command |

Case-study screenshots are kept full size in `source-assets/screenshots/`, which is outside `public/` so they never ship. The site serves recompressed JPEG copies from `public/assets/shots/` at 960px and 1920px wide. After adding or replacing a screenshot, run:

```sh
npm run images   # macOS: uses the built-in `sips`
```

Then reference the file's base name (e.g. `church-1`) in that project's `images` list in `src/data/content.ts`.

## Where things live

- Jobs, milestones, case studies, skills, awards, contact links — `src/data/content.ts`; the About text is in `src/components/Hero.tsx`
- Colors, fonts, layout and how long each section stays pinned — `src/index.css`
- Scroll animation (sky colors, the dots, the dotted words, how papers fly) — `src/stage/engine.ts`; torn paper and clouds are drawn in `src/stage/paper.ts` and `src/stage/cloud.ts`
- Visitors who ask for reduced motion get the same content as an ordinary scrolling page (`html:not(.motion)` in `src/index.css`)
- Interactive terminal — `src/components/Terminal.tsx`; its facts (projects, stack, awards, contact) are read from `content.ts`
