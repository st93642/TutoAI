# TutoAI

TutoAI is an interactive beginner course on the basics of artificial intelligence, written in Latvian. Its 9 modules include lessons, 2D labs, 3D visualizations, practice quizzes and a Latvian/English glossary. Progress and reading settings are saved in the browser's local storage.

There is no AI tutor yet. The course does not send requests to an AI model.

## Stack

- Next.js 15 (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- Three.js and Motion for visualizations
- Bun for installing dependencies and running scripts; Node.js for tests and the production server

## Setup

Install Bun and Node.js (the project was tested with Node.js 22), then run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open http://localhost:3000. The course needs no API keys. The development server and production build download fonts from Google Fonts, so they need an internet connection if the fonts are not cached.

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Remove the previous `.next` folder and start the development server |
| `bun run build` | Create a standalone production build in `.next/standalone` |
| `bun run start` | Serve the production build (run `bun run build` first) |
| `bun run lint` | Check the code with ESLint |
| `bun run typecheck` | Check TypeScript without emitting files |
| `bun run test` | Run the tests with the Node.js test runner |

## Configuration

| Variable | Description |
| --- | --- |
| `APP_URL` | Optional public base URL of the site, for example `http://localhost:3000`. Read at runtime and used for canonical links, social preview metadata and the sitemap. If it is unset or invalid, metadata uses relative URLs, robots.txt allows crawling without naming a sitemap, and the sitemap is empty. |
| `PORT` | Optional port for the production server. Defaults to 3000. |
| `BIND_HOST` | Optional address the production server listens on. Defaults to `0.0.0.0`. |

You can copy `.env.example` to `.env.local` and set `APP_URL` there.

## Project structure

```text
app/                 Pages (course home, modules, glossary), layout and global styles
components/
  common/            Reusable UI, quizzes and the 3D canvas wrapper
  labs2d/            Interactive 2D labs for each module
  layout/            Navigation, lesson layout and drawers
  scenes3d/          3D scenes for each module
  views/             Home, module and glossary views
context/             Progress and theme state
data/                Curriculum, glossary, quizzes and lesson sources
lib/                 Storage helpers and lab algorithms
public/              Static images and favicon
tests/               Automated tests
docs/                Original course implementation plan
```
