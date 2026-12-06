# Release Notes – Nautilus Inclinometer (Game ID: G0562)

## v1.0.0 — Final Release (Phases 1–7 Complete)

### Highlights
Nautilus Inclinometer (`G0562`) transitions from an animated underwater scene to a complete, multi-biome submarine racing and deep-sea exploration game featuring procedural Canvas graphics, synthesized Web Audio, persistent career progression, and built-in frame capture tools.

---

### Milestone History

- **Phases 1–3 – Core Submarine Physics, Hazards & Audio Engine:**
  - Procedural multi-layer underwater backdrop, swaying sea flora, animated bubbles, and ambient particles.
  - Responsive pitch/lift inclinometer flight model, Hydro Boost propulsion, multi-circle collision detection, Oxygen & Hull systems, Energy Crystal pickups, Checkpoints, and synthesized Web Audio soundscape.

- **Phase 4 – Biome Progression & Objectives:**
  - Expanded into 3 distinct sectors (**Sunlit Coral Shelf**, **Abyssal Frontier**, **Volcanic Trench**) with animated Level Select preview thumbnails, Par Time / Crystal / Hull / Checkpoint mission objectives, and initial Achievement tracking.

- **Phase 5 – Submarine Garage & Career Persistence:**
  - Added full interactive Submarine Garage with rotating turntable preview, **4 playable submarine vessels** (`Nautilus Explorer`, `Abyss Runner`, `Titan Defender`, `Phantom Deep`), **9 upgrade subsystems** (Engine, Hull, Oxygen Lv 0–4), and **5 visual customization categories**.
  - Added validated crystal balance economy and backwards-compatible `localStorage` persistence (`nautilus_inclinometer_g0562_save_v2`).

- **Phase 6 – Deep-Sea Exploration, Surges & Release Polish:**
  - **Increment 1:** Added `[E]` Active Sonar Pulse (`520px`, `5.5s` cooldown), dark-water obstacle echo outlines, `9` hidden biome Underwater Relics, crystal/score/O₂ discovery rewards, and `SONAR_SCOUT` / `RELIC_ARCHIVIST` achievements.
  - **Increment 2:** Added biome-specific timed underwater current surges, Volcanic Trench eruption warnings & `MAGMA VENT SURGE` events, bottom-right Hydro Monitor Pod alerts, audio warning cues, and Tutorial controls integration.
  - **Increment 3:** Added `2` interactive Supply Capsules per sector (contact + Sonar remote unlock), `3/3` Relic Victory bonus rewards, `Relic Codex` + Career Telemetry tabs in Settings, `MASTER_EXPLORER` achievement, passive `PROXIMITY GLINT`, and immediate `SONAR_SCOUT` save persistence.
  - **Increment 4:** Added Pause **Clean View (`H`)** and direct high-DPI **Save Frame (`.png`)** capture, `0.42`-alpha i-frame visibility, dynamic toast box sizing, smooth boundary pitch damping, button blur on gameplay resume/launch, custom scrollbars, and compact responsive scaling.

- **Phase 7 – Final Release & Portfolio Preparation:**
  - Organized verified Level 1 & Level 3 gameplay captures in `docs/screenshots/`.
  - Authored final GitHub-ready `README.md` and `RELEASE_NOTES.md` with full verification of project structure and save preservation.

---

### Verified Integrity Checklist
- Zero external asset/library dependencies (works cleanly over any static HTTP server or VS Code Live Server).
- All DOM IDs (`index.html`), stylesheet rules (`style.css`), and JavaScript bindings (`main.js`) audited with zero missing targets or duplicate listeners.
- `nautilus_inclinometer_g0562_save_v2` schema compatibility preserved across all releases.
