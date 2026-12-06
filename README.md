# Quizly

A study app with quizzes imported from JSON files. Includes 581 Polish CCNA questions in separate checkpoints for modules 1–3, modules 4–7, modules 8–10, modules 11–13, modules 14–15, modules 16–17, and the course final exam.

- A 40-question random quiz with a score and answer review.
- Single-question practice with feedback and an explanation; questions do not repeat until the selected pool is exhausted.
- Retry wrong and skipped questions after an exam.
- Mark difficult questions and practice the saved list from `/moduly` or the home scope selector. Bookmarks stay in this browser; clearing site data removes them.
- Module list and question previews at `/moduly`.

Built with React, Vite and HeroUI. No backend or user accounts. Session answers are not saved.

## Getting started

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173` or the address shown by Vite.

## Tests and build

```sh
npm test                        # data validation, sampling and scoring
npx playwright install chromium # once before running browser tests
npm run test:e2e                 # Chromium tests
npm run build                   # production files in dist/
npm run preview                 # preview the build locally
```

## Data and deployment

Questions live in [public/questions.json](public/questions.json) (modules 1–3), [public/questions-4-7.json](public/questions-4-7.json) (modules 4–7), [public/questions-8-10.json](public/questions-8-10.json) (76 questions for modules 8–10), [public/questions-11-13.json](public/questions-11-13.json) (70 questions for modules 11–13), [public/questions-14-15.json](public/questions-14-15.json) (61 questions for modules 14–15), [public/questions-16-17.json](public/questions-16-17.json) (66 questions for modules 16–17), and [public/questions-final-exam.json](public/questions-final-exam.json) (158 final exam questions). All seven load automatically. See the [format example](public/example-bank.json) and [final exam source notes](docs/final-exam-import.md) and [modules 8–10 source notes](docs/modules-8-10-import.md). Modules 11–13 source notes are in [docs/modules-11-13-import.md](docs/modules-11-13-import.md). Question 49 was excluded because it requires an external Packet Tracer activity.

Deploy the `dist/` directory. Configure `/moduly` to fall back to `index.html`.
Search indexing is intentionally disabled: the HTML includes `noindex, nofollow`, and Vite adds an `X-Robots-Tag` header.
[public/_headers](public/_headers) provides the rule for Netlify and Cloudflare Pages. On other hosts, configure `X-Robots-Tag: noindex, nofollow` and verify the header after deployment.

Component and asset licenses: [React Bits](src/components/react-bits/LICENSE.md), [Hairline](public/hairline/LICENSE), [fonts](public/fonts/README.md).

An independent educational project, not affiliated with Cisco.

Modules 14–15 source and translation notes: [docs/modules-14-15-import.md](docs/modules-14-15-import.md).

Modules 16–17 source and translation notes: [docs/modules-16-17-import.md](docs/modules-16-17-import.md). Question 47 was excluded because it requires an external Packet Tracer activity.
