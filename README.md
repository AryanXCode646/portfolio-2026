# Portfolio 2026 — Aryan Saxena

Engineering portfolio for **Aryan Saxena** (B.Tech Computer Science & Engineering, 2023–2027), showcasing verified repositories in AI/ML, computer vision, reinforcement learning, quantum simulation, neuromorphic computing, and planetary imaging.

Live URL: **[https://aryanxcode646.github.io/portfolio-2026/](https://aryanxcode646.github.io/portfolio-2026/)**

---

## Features

- **Verified Case Studies (`js/data.js`)**: Six real GitHub repositories (`Q-Plastic`, `ARL`, `ObjectDetectionTracking`, `NeuroChip AR`, `Samanvaya`, `DiseasePrediction`) with problem statements, engineering decisions, testing summaries, measured results, and known limitations.
- **Deterministic Neural Forward-Pass Sandbox (`js/neural-sandbox.js`)**: Interactive 4→6→6→3 multilayer perceptron with fixed reproducible weights, exact weighted-sum computation, and selectable `ReLU`, `GELU`, `Sigmoid`, and `Tanh` activations (educational forward-pass demo, not a trained production model).
- **Browser Intent Routing Simulator (`js/voice-emulator.js`)**: Client-side keyword intent router with `performance.now()` timing and optional Web Speech API (`window.speechSynthesis`) output.
- **Portfolio CLI (`js/terminal.js`)**: Keyboard-accessible command-line interface grounded in `portfolioData`, built with safe DOM APIs (`createElement` / `textContent`).
- **Local Portfolio FAQ Assistant (`js/ai-assistant.js`)**: Rule-based FAQ dialog grounded in `portfolioData` with safe Markdown-to-DOM rendering (`SecurityUtils.renderSafeMarkdownFragment`).
- **Skills Matrix & Theme Switcher (`js/main.js`)**: Real-time skill search/filtering without fabricated skill percentages, plus 5 color themes (`dark`, `light`, `dracula`, `monokai`, `matrix`).

---

## Architecture & Directory Structure

`js/data.js` acts as the single source of truth for personal info, education, experience, skills, and project case studies.

```text
portfolio-2026/
├── .github/workflows/deploy.yml   # Quality gates + GitHub Pages deployment
├── css/style.css                  # Responsive styles, themes, focus & reduced-motion rules
├── js/
│   ├── security.js                # HTML escaping, URL protocol validation, safe Markdown DOM renderer
│   ├── data.js                    # Single source of truth (frozen via deepFreeze)
│   ├── audio.js                   # Optional Web Audio API UI feedback
│   ├── neural-sandbox.js          # Deterministic 4->6->6->3 MLP engine + Canvas 2D visualizer
│   ├── voice-emulator.js          # Browser intent routing simulator
│   ├── particles.js               # 3D wireframe backdrop (DPR-aware, visibility & reduced-motion safe)
│   ├── terminal.js                # Safe DOM-based portfolio CLI
│   ├── ai-assistant.js            # Local FAQ assistant dialog
│   └── main.js                    # Controllers, accessible modal focus trap, navigation, contact form
├── tests/
│   ├── unit.test.js               # Node.js unit tests for security, data, math, routing, FAQ
│   └── e2e.spec.js                # Playwright browser tests (functional, XSS DOM, axe-core, 320–1920px)
├── index.html                     # Semantic HTML5 entry point + CSP + SEO metadata
├── favicon.svg                    # SVG favicon
├── robots.txt                     # Search crawler directives
├── sitemap.xml                    # XML sitemap
├── package.json                   # Linting, validation, and test scripts
├── eslint.config.mjs              # ESLint configuration
├── .htmlvalidate.json             # html-validate configuration
└── playwright.config.js           # Playwright test runner configuration
```

---

## Running Locally

### Prerequisites
- Node.js 20+ and npm
- Python 3 (for local static file serving)

### Linux / macOS
```bash
git clone https://github.com/AryanXCode646/portfolio-2026.git
cd portfolio-2026
npm install
python3 -m http.server 3000 --bind 127.0.0.1
```

### Windows (PowerShell)
```powershell
git clone https://github.com/AryanXCode646/portfolio-2026.git
cd portfolio-2026
npm install
python -m http.server 3000 --bind 127.0.0.1
```

Open `http://127.0.0.1:3000` in your browser.

---

## Testing & Quality Checks

```bash
# HTML5 validation
npm run validate:html

# JavaScript linting (ESLint)
npm run lint

# Unit & mathematical verification tests (Node.js built-in test runner)
npm run test:unit

# End-to-end browser, XSS DOM, WCAG 2.2 AA (axe-core), and responsive tests
npm run test:e2e

# Lighthouse desktop & mobile performance/accessibility/SEO/best-practices audits (3 runs each)
npm run audit:lighthouse:ci

# Run the entire suite
npm test
```

If Playwright browsers are not installed yet on a fresh machine, run:
```bash
npx playwright install chromium
```

---

## Security, Accessibility & Performance

- **Security & GitHub Pages Limitations**:
  - `index.html` enforces a `<meta http-equiv="Content-Security-Policy">` with `script-src 'self'` (no `'unsafe-inline'` for scripts) and `object-src 'none'`.
  - All untrusted/user inputs in the FAQ assistant, terminal CLI, and toast notifications are rendered via `textContent` or `SecurityUtils.renderSafeMarkdownFragment`, and external URLs are validated with `SecurityUtils.validateUrl`.
  - GitHub Pages serves static files without configurable HTTP response headers; directives that require HTTP headers (`frame-ancestors`, `X-Content-Type-Options`, `Permissions-Policy`, `Strict-Transport-Security`) cannot be enforced via `<meta>` tags on GitHub Pages.
  - **Cloudflare Pages Edge Headers (`_headers`, `wrangler.toml`)**: Repository-side configuration is included for Cloudflare Pages to deliver `Content-Security-Policy` (including `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` as real HTTP response headers. `wrangler.toml` targets `_site` (`pages_build_output_dir = "_site"`), generated cleanly by `npm run build`. External setup required: connect this repository in the Cloudflare Pages dashboard (build command: `npm run build`, output directory: `_site`) or deploy via `npm run build && npx wrangler pages deploy _site`.
- **Accessibility**:
  - Verified against WCAG 2.2 AA using `@axe-core/playwright` with zero critical or serious violations.
  - Includes a skip-to-content link, `<main>` landmark, visible `:focus-visible` outlines, modal focus trapping with `Escape` close and focus restoration, `aria-expanded` mobile navigation state, `aria-live` status regions, and `@media (prefers-reduced-motion: reduce)`.
- **Performance**:
  - Canvas animations (`particles.js`, `neural-sandbox.js`) scale with `devicePixelRatio`, pause on `document.hidden`, and stop animation loops when `prefers-reduced-motion: reduce` is enabled.

---

## CI/CD & Deployment

`.github/workflows/deploy.yml` runs on all pull requests and pushes to `main`:
1. `quality` job runs `html-validate`, `eslint`, `node --test`, and `playwright test`, then packages only static runtime assets into `_site/`.
2. `deploy` job runs **only** on `main` after `quality` succeeds, deploying `_site/` to GitHub Pages with least-privilege permissions.

---

## Contact

- **Email**: [aryansaxena407@gmail.com](mailto:aryansaxena407@gmail.com)
- **GitHub**: [https://github.com/AryanXCode646](https://github.com/AryanXCode646)
- **LinkedIn**: [https://www.linkedin.com/in/aryan-saxena-0213363ab](https://www.linkedin.com/in/aryan-saxena-0213363ab)
- **Location**: Rudrapur (U.S. Nagar), Uttarakhand, India
