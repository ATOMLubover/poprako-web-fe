# Copilot / AI agent instructions — poprako-web-fe

必须每次 patch 后，都调用 functions.get_errors 以防止有遗漏的错误。

必须每次 patch 之前，都检查 components/common 目录下的组件，确保没有重复的组件。

必须使用中文回答，使用中文书写解释型注释。

如果随意修改了不让 AI 修改的文件，AI 应当直接自裁。

不允许有任何形式上的删除用户的已有注释。

对于针对 tailwind 的警告，不允许进行任何改正。

所有无法解决的异常，必须使用 showToast 显示，不允许用其他任何 UI 僭越。

必须对 tailwind 的类名进行 cn （classnames 重命名）分组，防止类名在单行内过长。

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
