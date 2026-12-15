# GitHub and Vercel Deployment

## 1. Repository

- Create a GitHub repository for Streetcraft.
- Use `main` as the production branch.
- Use feature branches for phase work.
- Commit in small, reviewable units.
- Do not commit `.env`, credentials, build output, or local cache files.
- Add a useful `.gitignore`, license decision, and contribution notes before public release.

## 2. Branch workflow

Suggested:
- `main`: production-ready
- `feat/<short-name>`: feature work
- `fix/<short-name>`: fixes

Each phase should end with a reviewable commit or pull request. Avoid mixing unrelated phases in one commit.

## 3. Vercel

- Import the GitHub repository into Vercel.
- Use the detected Next.js build settings unless the project requires otherwise.
- Enable preview deployments for pull requests.
- Production deploys from `main`.
- Configure environment variables only when needed.
- Keep secrets in Vercel environment settings, never in source files.
- Verify production and preview builds after each major release.

## 4. CI

GitHub Actions should run:
- Install with lockfile
- Typecheck
- Lint
- Unit tests
- Production build

Add Playwright smoke tests when stable and affordable.

## 5. Deployment checks

- Verify route loading and refresh behavior.
- Verify static assets and fonts.
- Verify local save/load in supported browsers.
- Verify no server-only APIs are accessed from client-only modules incorrectly.
- Verify theme and locale persist.
- Inspect browser console and network failures.

## 6. Security and privacy

First release should not require accounts or collect personal information. If a backend is proposed later, document data collected, purpose, retention, access controls, and security implications before implementation.
