# NAUTILUS INCLINOMETER (Game ID: G0562)

**Genre:** 2D Physics-Driven Underwater Submarine Racing & Exploration  
**Engine:** Vanilla HTML5 Canvas · CSS3 · Web Audio API  
**Persistence Key:** `nautilus_inclinometer_g0562_save_v2` (`localStorage`)  
**Live Demo:** https://usha15125.github.io/Nautilus-Inclinometer/  
**Repository:** https://github.com/usha15125/Nautilus-Inclinometer

---

## Project Overview

**Nautilus Inclinometer (G0562)** is an interactive submarine exploration and action-racing game that challenges players to navigate underwater environments across three distinct ocean depths. Pilots trim hull pitch inclination, balance buoyancy and hydrodynamic lift, manage Hydro Boost and life-support Oxygen reserves, deploy Active Sonar to locate sunken relics in pitch-black waters, and customize four distinct submarine classes.

---

## Screenshots

### Level 1 – Sunlit Coral Shelf
![Level 1 - Sunlit Coral Shelf](docs/screenshots/nautilus-inclinometer-lvl1.png)

### Level 3 – Volcanic Trench
![Level 3 - Volcanic Trench](docs/screenshots/nautilus-inclinometer-lvl3.png)

---

## Game Objectives

In each sector dive, pilots balance speed, precision steering, resource conservation, and deep-sea exploration:

- **Primary Objective:** Reach the sector Finish Gate (`2,200m` – `3,400m`) before Hull Integrity or Oxygen drops to zero.
- **Crystal Quota:** Collect sector Energy Crystals (`8` / `10` / `12`+) to earn score multipliers, crystals, O₂ refills, and boost charge.
- **Checkpoints:** Clear all `3` Underwater Gate Checkpoints per sector for instant `+18` O₂, `+20` Boost, and bonus points.
- **Par Time & Hull Targets:** Beat the biome par clock (`01:30.0`, `01:35.0`, `01:45.0`) and preserve hull integrity (`>= 40%` Lvl 1, `>= 50%` Lvl 2–3) for bonus Crystal payouts.
- **Bonus Exploration Objective:** Discover all `3` sector Underwater Relics in a single run for `+350` Score and `+10` bonus Crystals.

---

## Three Underwater Sectors

| Level | Sector Name | Distance | Par Time | Crystal Target | Min Hull | Environmental Profile |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | **Sunlit Coral Shelf** *(Beginner)* | `2,200m` | `01:30.0` | `8+` | `40%` | Caustic surface rays, tropical fish schools, coral ridges, rock pillars & static barriers, mild `Thermal Tailwind` and `Coral Cross-Drift` surges. |
| **2** | **Abyssal Frontier** *(Intermediate)* | `2,800m` | `01:35.0` | `10+` | `50%` | Twilight darkness shroud, glowing jellyfish, oscillating barriers, tethered sea mines, `Abyssal Undertow` & `Deep Jet Stream` surges. |
| **3** | **Volcanic Trench** *(Advanced)* | `3,400m` | `01:45.0` | `12+` | `50%` | Basalt monoliths, hydrothermal seafloor vents with pre-eruption warnings, `Trench Shear Current`, `Thermal Rift Surge`, and `Magma Vent Surges`. |

---

## Gameplay Mechanics & Feature List

- **Inclinometer & Hydrodynamic Physics:** Pitch angle (`-0.56` to `+0.56` rad) converts forward velocity into vertical lift alongside manual dive/ascend thrust, natural buoyancy, and external current forces.
- **Oxygen & Hull Management:** Depth-scaled oxygen drain (with shallow-water recovery `< 82px` Y), multi-circle hull collision detection, knockback resistance, and post-impact translucent invulnerability frames.
- **Submarine Garage & Crystal Economy:**
  - **4 Unlockable Models:** `Nautilus Explorer` (Balanced), `Abyss Runner` (High Speed), `Titan Defender` (Heavy Armor), `Phantom Deep` (Deep Recon) with real-time animated turntable preview.
  - **9 Subsystem Upgrades (Lv 0–4):** `Engine` (Acceleration, Maximum Speed, Boost Power, Energy Regen), `Hull` (Max Durability, Collision Resistance, Damage Reduction), and `Oxygen` (Oxygen Capacity, Consumption Efficiency).
  - **Visual Customization:** 5 Hull Paint presets, 4 Headlight Beams, 3 Propeller styles, 4 Glow Halos, and 4 Exterior Patterns.
- **Active Sonar (`E`) & Hidden Relics:** Expanding `520px` sonar wave (`5.5s` cooldown) highlights rocks, mines, and barrier safe-gaps even in deep darkness; detects `9` unique Relics (`3` per sector) paired with passive proximity glints (`<= 175px`), `+5` Crystals, bonus Score, `+10` O₂, and full **Relic Codex** tracking.
- **Emergency Supply Capsules:** `2` interactive Supply Capsules per sector triggered by contact or Sonar (`<= 240px`) restoring up to `+22` O₂, `+10` Hull HP, and `+25` Boost energy.
- **Dynamic Environmental Warnings:** Timed biome surges featuring pre-event countdown borders, Web Audio warning alerts, directional water streaks, and a live bottom-right **Hydro Monitor Pod**.
- **9 Unlockable Achievements & Career Telemetry:** Full tracking across `Settings & Awards` (including `Echo Locator`, `Deep Sea Archivist`, and `Abyssal Cartographer`).
- **Built-In Presentation Tools:** Pause **Clean View (`H`)** hides modal blur for unobstructed viewing, and **Save Frame (`.png`)** exports sharp high-DPI canvas screenshots directly.

---

## Controls

| Input | Function |
| :--- | :--- |
| `W` / `↑` | Thrust Forward & Ascend |
| `S` / `↓` | Brake & Dive |
| `A` / `D` or `←` / `→` | Trim Nose Inclination (Pitch) |
| `Space` | Engage Hydro Boost |
| `E` | Fire Active Sonar Pulse (`5.5s` cooldown) |
| `Esc` | Pause / Resume / Back to Previous Screen |
| `R` | Quick Restart (from Pause, Game Over, or Victory) |
| `H` | Toggle Clean View (while Paused) |
| `Enter` | Advance / Quick Retry from Menu, Victory, or Game Over |
[Detailed Game Controls](docs/CONTROLS.md)

---

## Technical Architecture

```text
Nautilus-Inclinometer/
├── index.html                  # Fixed 960x540 canvas stage & 8 modular DOM overlays
├── style.css                   # Responsive 16:9 viewport scaling, glass HUD UI & scrollbars
├── main.js                     # Self-contained game engine, physics, audio, UI & save validator
├── docs/screenshots/           # Verified gameplay screenshots (Level 1 & Level 3)
├── RELEASE_NOTES.md            # Version history & v1.0.0 release summary
├── README.md                   # Documentation & GitHub presentation
└── .gitattributes              # Git line-ending normalization rules
```

- **Loop & Timing (`gameLoop` / `update` / `render`):** Single capped delta-time `requestAnimationFrame` loop (`dt <= 0.05s`) cleanly separated into simulation and DPR-aware layered rendering (`maxDpr: 2`).
- **Rendering & Optimization:** Deterministic seeded track & biome generators (`createRng`), offscreen cached parallax tile buffers (`sceneryCache`), viewport entity culling (`viewLeft`/`viewRight`), and zero-allocation object pools (`particlePool(84)`, `floatingTextPool(8)`).
- **Audio Engine (`audioEngine`):** Synthesized Web Audio oscillators + filtered ambient hydro soundscape with automatic lifecycle mute/resume and user toggle persistence.
- **Persistence (`validateProgress`):** Defensive schema validation against `localStorage['nautilus_inclinometer_g0562_save_v2']`, safely preserving earlier Phase 4/5/6 saves across updates.

---

## Technologies Used

- **HTML5 Canvas 2D API** (procedural sprites, parallax reefs, sonar rings, lighting masks, inclinometer & gauge HUD)
- **CSS3** (Flexbox/Grid responsive overlays, glassmorphism, adaptive mobile/short-viewport media rules)
- **Vanilla JavaScript (ES6+, `'use strict'`)** (no external frameworks, bundlers, or external asset dependencies)
- **Web Audio API** (synthesized procedural SFX and ambient ocean drone)
- **Web Storage API (`localStorage`)** (client-side save persistence)
- **Git, GitHub & GitHub Pages** (version control and static web hosting)

---

## Installation & Execution Instructions

Play directly online at **[https://usha15125.github.io/Nautilus-Inclinometer/](https://usha15125.github.io/Nautilus-Inclinometer/)** or run locally (no build step or package installation required):

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/usha15125/Nautilus-Inclinometer.git
   cd Nautilus-Inclinometer
   ```
2. **Run via VS Code Live Server (Recommended):**
   - Open the folder in VS Code, right-click `index.html`, and choose **Open with Live Server**.
3. **Or Serve with Any Static HTTP Server:**
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
4. Open the local server URL in a modern Chromium, Firefox, or Edge browser.

---

## Release Notes

See [RELEASE_NOTES.md](RELEASE_NOTES.md) for the complete `v1.0.0` (Phase 1–7) feature summary and milestone history.
