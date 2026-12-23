# Nauman — Video Editor Portfolio

Editorial video editor portfolio deployed via GitHub Pages for [`niveaaa/niveaaa.in`](https://github.com/niveaaa/niveaaa.in).

## Stack
- **Vite + React + TypeScript**
- **ShaderGradient** (`@shadergradient/react`) + **React Three Fiber** (`@react-three/fiber`)
- **Liquid Glass** SVG optical refraction & **Lenis** smooth scrolling
- **Vimeo** playback inside the Screening Room modal (with **Grade Lab** preview fallback)
- **Built-in Studio Admin (`/admin/`)** backed directly by `public/data/content.json` (no third-party CMS)

## Local Development
```bash
npm install
npm run dev
```
- Portfolio: `http://127.0.0.1:5173/`
- Studio Admin: `http://127.0.0.1:5173/admin/` — opens automatically with **no login** and saves directly to `public/data/content.json` and `public/images/`.

## Deploy to GitHub Pages (`niveaaa/niveaaa.in`)
1. Push this repository to `https://github.com/niveaaa/niveaaa.in` on branch `main`.
2. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds `dist/` and deploys it on every push to `main`.
4. (Optional) Add your custom domain `niveaaa.in` under **Settings → Pages → Custom domain**. Because `vite.config.ts` uses `base: './'`, assets work on both `https://niveaaa.in/` and `https://niveaaa.github.io/niveaaa.in/`.

## Live Editing via `/admin/`
Visit **`/admin/`** on your deployed site (or click **ADMIN** in the footer):
1. Create a GitHub **Fine-grained Personal Access Token** (`Settings → Developer settings → Personal access tokens → Fine-grained tokens`) scoped **only** to `niveaaa/niveaaa.in` with **Contents: Read and write**.
2. Sign in with the token (optionally saved in your browser).
3. Edit projects, upload thumbnails, paste public or unlisted **Vimeo URLs**, or update your profile, showreel, socials, contact sheet, and craft chapters.
4. Click **Publish to Site** — commits directly to `main`, and GitHub Actions rebuilds automatically in ~30–60 seconds.
