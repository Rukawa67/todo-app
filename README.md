# To-Do List

[![CI](https://github.com/Rukawa67/todo-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Rukawa67/todo-app/actions/workflows/ci.yml)

A fast, notepad-styled to-do app that speaks English, Spanish and Portuguese. Built with React, TypeScript and Tailwind CSS.

**[Try the live demo →](https://todo.alianzagyc.com)**

| Light | Dark |
| --- | --- |
| ![To-Do List in the light theme, with two of four tasks completed](docs/screenshots/light.png) | ![To-Do List in the dark theme, with two of four tasks completed](docs/screenshots/dark.png) |

## Features

- Add, complete and delete tasks, or clear all completed ones at once
- Filter by all, active or completed, with a count for each
- Progress bar showing how much is done
- Tasks saved in your browser, with no account or server needed
- Light and dark themes that follow your system setting
- Responsive layout for phones and desktops
- Labelled controls and visible keyboard focus styles

## Languages

The app picks the first supported language in your browser's preferences and falls back to English. Interface text, plural forms and the date are localized. The tasks you type are left as written.

| Spanish | Portuguese (Brazil) |
| --- | --- |
| ![The app in Spanish](docs/screenshots/spanish.png) | ![The app in Portuguese](docs/screenshots/portuguese.png) |

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4, Google Fonts (Inter and Plus Jakarta Sans) |
| Build | Vite |
| Testing | Vitest, Testing Library, jsdom |
| Linting | Oxlint |
| CI and hosting | GitHub Actions, Vercel |

## Getting started

You need [Node.js](https://nodejs.org/) 22.22.2 or later in the 22.x line, 24.15 or later in the 24.x line, or 26 and above.

```bash
git clone https://github.com/Rukawa67/todo-app.git
cd todo-app
npm install
npm run dev
```

Then open the address Vite prints, usually http://localhost:5173.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint the code with Oxlint |
| `npm test` | Run the tests once |
| `npm run test:watch` | Run the tests again on every change |

## Project structure

```text
src/
├── App.tsx          # The to-do list UI and its logic
├── App.test.tsx     # Tests for adding, filtering, deleting and saving tasks
├── i18n.ts          # Translations and language detection
├── i18n.test.tsx    # Tests for detection, plurals and translated screens
├── index.css        # Tailwind setup, fonts and theme colors
├── main.tsx         # Entry point
└── test/setup.ts    # Shared test setup
```

## Customizing

**Colors:** the palette is a set of CSS variables in [`src/index.css`](src/index.css), with one block for the light theme and one for the dark theme.

**Adding a language:** in [`src/i18n.ts`](src/i18n.ts), add the language code to the `Language` type and a matching block of text to `messages`. The build fails if any text is missing.

## Continuous integration and deployment

[GitHub Actions](.github/workflows/ci.yml) runs lint, tests and a production build on every pull request and every push to `main`. Vercel's GitHub integration deploys the app.
