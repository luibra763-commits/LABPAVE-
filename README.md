# PAVELAB — Interactive Waste Management Laboratory

PAVELAB is a browser-based environmental education platform powered by the PASARPAVE concept: transforming traditional market waste into sustainable materials. It combines an interactive Action Spiral, an infinite exhibition canvas, a paving-block laboratory, a linked simulator and dashboard, a 30-question quiz, an action planner, and eight playable games.

Everything runs client-side. Progress is stored in `localStorage`; camera frames stay on the device.

## Features

- **Action Spiral** — eight-stage journey with mouse, keyboard, wheel and touch controls.
- **Infinite Gallery** — endless canvas, drag inertia, zoom, search, filters and exhibit-to-game links.
- **PaveLab** — two distinct PASARPAVE routes, materials, 16 equipment cards, an 11-step flow, QC demo data and a live simulator.
- **Impact dashboard** — charts driven by the shared simulator state, quiz and community action planner.
- **Game Center** — eight games: Sorting Rush, Camera Scan Lab (real on-device vision), Hand Gesture Recycler (MediaPipe), Market Manager, Recycling Route, Material Detective, Eco City Builder and Environmental Decision Quest.
- **Local progression** — XP, levels, achievements and best scores; no accounts, no loot boxes.

## Run locally

JavaScript modules and camera APIs do not work from `file://`, so serve the folder over HTTP.

Windows, one click:

```bat
start.bat
```

Manual (PowerShell, XAMPP installed):

```powershell
cd "path\to\this\folder"
C:\xampp\php\php.exe -S localhost:8123 -t .
```

Then open <http://localhost:8123/>. Any static server works, for example `python -m http.server 8123`.

## Publish on GitHub Pages

1. Create an empty repository on GitHub (for example `pavelab`) and push this folder to `main`:

   ```bash
   git init -b main
   git add .
   git commit -m "Build PAVELAB interactive platform"
   git remote add origin https://github.com/YOUR-USERNAME/pavelab.git
   git push -u origin main
   ```

2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/pages.yml`) deploys on every push to `main`.
4. The site is published at `https://YOUR-USERNAME.github.io/pavelab/`.

All asset paths are relative, so the repository name does not matter. Camera and hand-tracking games work because GitHub Pages serves over HTTPS.

If you prefer branch deployment, choose **Deploy from a branch → main / (root)** instead of GitHub Actions.

## Project structure

```
index.html            app shell + file:// guard
css/main.css          design system, pages, responsive rules
css/games.css         game-center and in-game surfaces
js/app.js             hash router, nav, footer, global effects
js/pages/             home, discover, solutions, pavelab, games, impact, about
js/games/             eight game modules + shared kit
js/components/        icons, charts, art, modals, toasts, nav, footer
js/data/              categories, lab, gallery, quiz, games, quest, routes
js/sim.js             simulator calculations and demo series
assets/img/           generated illustrations and photography
```

## Scientific and privacy notes

- All simulator and game outputs are hypothetical demonstration data and are labelled as such.
- SNI 03-0691-1996 is referenced only as historical technical background. This project does not claim certification or compliance.
- No environmental statistics are invented; consult SIPSN, BSN and MENLHK for official figures.
- Camera and hand-tracking run locally. No frames are uploaded, stored or recorded, the microphone is never requested and faces are not analysed. Every camera game has a manual or keyboard alternative.

## License

Educational prototype. Add a license of your choice before redistribution; the code and generated assets are original to this project.
