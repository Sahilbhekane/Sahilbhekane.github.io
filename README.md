# Sahilbhekane.github.io

Personal academic portfolio of Sahil Bhekane. Plain HTML, CSS and JavaScript with no build step and no external requests.

## Deploy on GitHub Pages
1. Create a public repository named exactly `Sahilbhekane.github.io`.
2. Upload every file in this folder to the repository root (keep `css/`, `js/`, `assets/`), and commit to `main`.
3. In Settings > Pages, set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Open https://sahilbhekane.github.io/ after a minute or two.

## Preview locally
`python3 -m http.server 8000`, then open http://localhost:8000.

## Updating
- Content lives in `index.html`; colours and fonts are CSS variables at the top of `css/style.css`.
- Replace `assets/Sahil_Bhekane_Resume.pdf` with your compiled resume (keep the file name).
- The NeurIPS notice on the home page hides itself after 11 Dec 2026 (`data-until` in `index.html`).
- Optional: add a 1200x630 `og-image.png` and an `og:image` meta tag for link previews.
