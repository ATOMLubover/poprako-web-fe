# Copilot / AI agent instructions — poprako-web-fe

Keep guidance short and actionable. When making code changes, prefer minimal, focused edits and follow the existing project layout.

## Big picture

- Single-page React + TypeScript app using Vite. Entry is `src/main.tsx` which registers routes with `react-router-dom`.
- Global state: lightweight runtime state via `zustand` in `src/store/app.ts`.
- UI is organized into `src/components` (shared/common UI) and feature folders under `src/features` (feature-scope components and exports). Pages live in `src/pages`.
- Path alias `@` maps to `src` (see `vite.config.ts` and `tsconfig.*.json`). Import using `@/...`.

## Common tasks & commands

- Install deps: `pnpm install` (repo uses pnpm)
- Dev server: `pnpm dev` (runs `vite`)
- Build: `pnpm build` (runs `tsc -b && vite build`) — note: TypeScript project references must succeed first.
- Preview production build: `pnpm preview` (vite preview)
- Lint: `pnpm lint` (eslint configured)

## Project-specific conventions

- Feature folders: add feature code under `src/features/<feature>/` with an `index.ts` exporting the public API for that feature.
- Shared UI: `src/components/common` for reusable components (e.g. `NatureButton`, `LodingDots`).
- Pages: top-level route targets live in `src/pages` and are wired in `src/main.tsx`.
- State: use `src/store/app.ts`'s `useAppStore` for small global values (import with `@/store/app.ts`). Keep global state minimal.
- Styling: Tailwind is used; styles live in `src/index.css` / component CSS files. Prettier + `prettier-plugin-tailwindcss` is present for formatting.
- TypeScript: repo uses strict rules (`tsconfig.app.json` and `tsconfig.node.json`). Prefer adding types and keep `noEmit: true` in app tsconfig.

## Integration points & gotchas

- Aliases: always use `@/` imports instead of relative deeply-nested paths to stay consistent.
- Router: routes are declared in `src/main.tsx`. If adding a new page, add the component file under `src/pages` and a `Route` entry.
- Build step runs `tsc -b` before `vite build`. If adding new TS project references or configuration changes, ensure `tsc -b` still succeeds locally.
- No test runner is configured in this repo — PRs usually don't include automated test runs.

## Examples (copy/paste friendly)

- Import the app store:

  `import { useAppStore } from '@/store/app.ts'`

- Add a new page and route:
  1. Create `src/pages/MyPage.tsx` exporting a React component.
  2. Add route in `src/main.tsx`:
     `<Route path="/my" element={<MyPage />} />`

## When you edit files

- Keep changes small and focused; update only files necessary for the task.
- Run `pnpm dev` and ensure HMR works for UI changes.
- Run `pnpm build` to validate TypeScript and production bundle.
- Run `pnpm lint` to catch linting issues before pushing.

## Useful files to inspect

- `package.json` — scripts and deps
- `vite.config.ts` — alias and plugins (Tailwind + React)
- `tsconfig.app.json` and `tsconfig.node.json` — strict TS rules and path mapping
- `src/main.tsx` — router and app entry
- `src/store/app.ts` — global zustand store
- `src/components/common` — shared UI patterns

If anything in these instructions is unclear or you want me to expand examples for a particular workflow (e.g., adding a new feature, integrating an API, or creating a shared component), tell me which area to expand.
