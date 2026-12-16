# GitHub and Vercel Deployment

## 1. Repository

- The repository is `vysterical/streetcraft` on GitHub, licensed `GPL-3.0-only` (D-02, D-37). Do not create a new repository or change the license.
- Use `main` as the production branch.
- Use feature branches for phase work.
- Commit in small, reviewable units.
- Do not commit `.env`, credentials, build output, or local cache files.
- Add a useful `.gitignore` and contribution notes before public release. The license is already decided: `GPL-3.0-only` (D-02, D-37), also used as the `license` field in `package.json`.

## 2. Branch workflow

- `main`: production-ready
- `feat/<short-name>`: feature work; one branch per phase, for example `feat/phase-01-foundation` (D-32)
- `fix/<short-name>`: fixes

Each phase ends with a pull request into `main`. Never commit directly to `main`. Nothing is pushed and no pull request is opened without the user's explicit permission (D-32). Avoid mixing unrelated phases in one commit.

## 3. Vercel

- Import the GitHub repository into Vercel.
- Use the Vite framework preset: build command `npm run build`, output directory `dist`, install command `npm ci`.
- Vercel selects the Node version from the `engines` field in `package.json` (Node 24, D-31).
- The app is a static single-page application. No server functions are needed. Add SPA rewrites only if client-side routing is introduced.
- Enable preview deployments for pull requests.
- Production deploys from `main`.
- Configure environment variables only when needed.
- Keep secrets in Vercel environment settings, never in source files.
- Verify production and preview builds after each major release.

## 4. CI

GitHub Actions should run:
- Install with lockfile (`npm ci`), on the Node version in `.nvmrc`
- Typecheck
- Lint
- Format check
- Unit tests
- Production build
- Playwright smoke test in Chromium (from Phase 01, D-28)
- Translation completeness check (from Phase 11, D-25)

## 5. Deployment checks

- Verify route loading and refresh behavior.
- Verify static assets and fonts.
- Verify local save/load in supported browsers.
- Verify no server-only APIs are accessed from client-only modules incorrectly.
- Verify theme and locale persist.
- Inspect browser console and network failures.

## 6. Security and privacy

First release should not require accounts or collect personal information. If a backend is proposed later, document data collected, purpose, retention, access controls, and security implications before implementation.
