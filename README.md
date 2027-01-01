# 180 AI — Project Helix

**180 AI** is a zero-tracking, hybrid local + live-grounded AI command workspace built by **180 Digital, Co.** Combining a Raycast-inspired keyboard-first command palette with Kintsugi molten-gold stone & porcelain craftsmanship, it runs symbolic calculus, multi-curve function plotting, Wikidata structured comparisons, live HTML/JS sandboxes, CSV/JSON file analysis, and optional multi-provider BYOK streaming right in your browser.

---

## Core Capabilities

- **Hybrid Reasoning Engine:**
  - **Multi-Step Query Decomposition:** Breaks compound prompts into sequential sub-tasks and synthesizes structured results.
  - **Conversation Memory & Context Carryover:** Resolves follow-up questions against prior turns in the active thread.
  - **Optional Multi-Provider BYOK Router:** Auto-detects `sk-` (OpenAI), `AIza` (Gemini), `sk-ant-` (Anthropic), and `gsk_` (Groq) keys stored strictly in `sessionStorage`—falling back seamlessly to 100% free local + live knowledge grounding when empty.
- **Symbolic Math & Multi-Curve Plotter (`/plot`, `/derivative`, `/integrate`, `/solve`):**
  - Evaluates derivatives, definite integrals, quadratic/linear equations, factorials, and statistics client-side.
  - Graphs overlaid curves (`plot sin(x), cos(x), 0.2x^2`) on a responsive HTML5 Canvas.
- **Structured Knowledge & Live Utilities (`/compare`, `/convert`, `/quiz`):**
  - Fuses **Wikidata** structured properties with **Wikipedia** summaries for clean side-by-side comparison tables.
  - Live currency conversion (`150 USD to JPY`), unit conversion (`250 km/h in mph`), PokéAPI stat battles, dictionary definitions, and interactive self-grading quizzes.
- **Live Code Sandbox & File Analyst (`/code`):**
  - Renders generated HTML/CSS/JS widgets inside an isolated `sandbox="allow-scripts"` `<iframe>` with source view and one-click `.html` download.
  - Parses uploaded `.csv`, `.json`, `.js`, `.py`, `.md`, and image files directly in browser memory.

---

## Privacy & Architecture

- **Zero Telemetry:** No analytics, tracking pixels, or external databases.
- **Offline-Ready PWA:** Powered by `manifest.json` and `sw.js` with network-first caching.
- **Portable Backups:** Export single threads to Markdown (`.md`) or back up your entire session to `.json`.

---

*Built by **180 Digital, Co.** · 100% Free Forever.*
