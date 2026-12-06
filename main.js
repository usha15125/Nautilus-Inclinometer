// ============================================================
// Nautilus Inclinometer - G0562
// Main JavaScript game engine
// Handles gameplay, submarine movement, controls and interactions.
// ============================================================
'use strict';

/**
 * Nautilus Inclinometer (G0562)
 * Phase 4: Multi-level progression (3 distinct underwater biomes), level select,
 * mission objectives, rewards & achievements, Web Audio soundscape, and
 * validated localStorage persistence.
 */

// ============================================================================
// 1. Configuration, Levels & Achievement Definitions
// ============================================================================

const GAME_CONFIG = {
  id: 'G0562',
  title: 'Nautilus Inclinometer',
  width: 960,
  height: 540,
  pixelsPerMeter: 5,
  menuCruiseSpeed: 95,
  maxDpr: 2,
};

const GAME_STATES = {
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  GARAGE: 'GARAGE',
  TUTORIAL: 'TUTORIAL',
  SETTINGS: 'SETTINGS',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER',
  VICTORY: 'VICTORY',
};

const SAVE_STORAGE_KEY = 'nautilus_inclinometer_g0562_save_v2';

const LEVEL_CONFIGS = [
  {
    id: 1,
    name: 'SUNLIT CORAL SHELF',
    difficulty: 'Beginner',
    diffClass: 'diff-tag--beginner',
    description:
      'Vibrant shallow reefs and tropical fish schools. Master pitch inclination, boost timing, and crystal runs.',
    trackLengthPx: 11000, // 2,200m
    timeLimitSec: 90,
    targetCrystals: 8,
    minHullPct: 40,
    scoreMult: 1.0,
    completionBonus: 1000,
    baseDepthMeters: 35,
    maxExtraDepthMeters: 55,
    oxygenDrainBase: 1.55,
    seed: 56211,
    palette: {
      skyStops: ['#16839c', '#0e5c78', '#083a54', '#042033', '#02101d'],
      farRidge: ['#08324a', '#041a2b', 'rgba(72, 175, 200, 0.24)'],
      midRidge: ['#0a3d56', '#051f30', 'rgba(84, 198, 222, 0.30)'],
      reefRidge: ['#0e475e', '#093142', '#041824', '#247f99'],
      fgColor: '#03121e',
      fgRim: '#0c384e',
      rayStrength: 1.0,
      bioGlow: 0.9,
      visibilityDarkness: 0,
      emberMode: false,
      tropicalFish: true,
      jellyfishCount: 2,
    },
    hazardProfile: {
      gapMin: 132,
      gapMax: 168,
      spacingMin: 270,
      spacingMax: 350,
      allowOscillatingBarriers: false,
      allowMines: false,
      allowVents: false,
      allowCurrents: false,
    },
  },
  {
    id: 2,
    name: 'ABYSSAL FRONTIER',
    difficulty: 'Intermediate',
    diffClass: 'diff-tag--intermediate',
    description:
      'Dark twilight waters lit by pulsing jellyfish. Navigate jagged rock formations with reduced visibility.',
    trackLengthPx: 14000, // 2,800m
    timeLimitSec: 95,
    targetCrystals: 10,
    minHullPct: 50,
    scoreMult: 1.25,
    completionBonus: 1500,
    baseDepthMeters: 240,
    maxExtraDepthMeters: 85,
    oxygenDrainBase: 1.95,
    seed: 56222,
    palette: {
      skyStops: ['#082c47', '#051f36', '#04162b', '#020c1c', '#01060f'],
      farRidge: ['#051d33', '#020d1a', 'rgba(78, 152, 210, 0.20)'],
      midRidge: ['#062238', '#031222', 'rgba(92, 180, 226, 0.25)'],
      reefRidge: ['#092a40', '#061b2c', '#020c16', '#1b5f7d'],
      fgColor: '#010912',
      fgRim: '#09273b',
      rayStrength: 0.32,
      bioGlow: 1.65,
      visibilityDarkness: 0.38,
      emberMode: false,
      tropicalFish: false,
      jellyfishCount: 7,
    },
    hazardProfile: {
      gapMin: 108,
      gapMax: 142,
      spacingMin: 235,
      spacingMax: 310,
      allowOscillatingBarriers: true,
      allowMines: true,
      allowVents: false,
      allowCurrents: false,
    },
  },
  {
    id: 3,
    name: 'VOLCANIC TRENCH',
    difficulty: 'Advanced',
    diffClass: 'diff-tag--advanced',
    description:
      'Erupting hydrothermal vents, magma glow, and fierce underwater currents guarding narrow basalt passages.',
    trackLengthPx: 17000, // 3,400m
    timeLimitSec: 105,
    targetCrystals: 12,
    minHullPct: 50,
    scoreMult: 1.5,
    completionBonus: 2200,
    baseDepthMeters: 520,
    maxExtraDepthMeters: 120,
    oxygenDrainBase: 2.25,
    seed: 56233,
    palette: {
      skyStops: ['#161526', '#21131b', '#261013', '#1c090a', '#0f0405'],
      farRidge: ['#211118', '#0f0608', 'rgba(255, 118, 64, 0.22)'],
      midRidge: ['#291418', '#140809', 'rgba(255, 134, 72, 0.28)'],
      reefRidge: ['#2e1616', '#1c0c0c', '#0e0404', '#b84b2c'],
      fgColor: '#0c0405',
      fgRim: '#4a1b12',
      rayStrength: 0.14,
      bioGlow: 1.45,
      visibilityDarkness: 0.2,
      emberMode: true,
      tropicalFish: false,
      jellyfishCount: 3,
    },
    hazardProfile: {
      gapMin: 94,
      gapMax: 126,
      spacingMin: 215,
      spacingMax: 285,
      allowOscillatingBarriers: true,
      allowMines: true,
      allowVents: true,
      allowCurrents: true,
    },
  },
];

const ACHIEVEMENTS = [
  { id: 'FIRST_DIVE', title: 'Reef Explorer', desc: 'Complete Level 1: Sunlit Coral Shelf' },
  { id: 'ABYSS_WALKER', title: 'Abyssal Navigator', desc: 'Complete Level 2: Abyssal Frontier' },
  { id: 'TRENCH_MASTER', title: 'Trench Conqueror', desc: 'Complete Level 3: Volcanic Trench' },
  { id: 'CRYSTAL_HUNTER', title: 'Crystal Collector', desc: 'Collect 25+ cumulative Energy Crystals' },
  { id: 'SPEED_DEMON', title: 'Hydrodynamic Ace', desc: 'Finish any level under its par time limit' },
  { id: 'IRON_HULL', title: 'Untouchable Pilot', desc: 'Finish any level with 90%+ Hull Integrity' },
  { id: 'SONAR_SCOUT', title: 'Echo Locator', desc: 'Uncover an underwater discovery using Active Sonar [E]' },
  { id: 'RELIC_ARCHIVIST', title: 'Deep Sea Archivist', desc: 'Catalog 3 unique Underwater Discoveries' },
  { id: 'MASTER_EXPLORER', title: 'Abyssal Cartographer', desc: 'Catalog all 9 unique Underwater Discoveries across all sectors' },
];

const DISCOVERY_CATALOG = {
  1: [
    { id: 'L1_AMPHORA', name: 'Sunken Amphora', progressRatio: 0.26, yBias: 365 },
    { id: 'L1_FOSSIL', name: 'Trilobite Reef Slab', progressRatio: 0.56, yBias: 155 },
    { id: 'L1_COMPASS', name: 'Mariner Astrolabe', progressRatio: 0.83, yBias: 325 },
  ],
  2: [
    { id: 'L2_BEACON', name: 'Lost Bathysphere Core', progressRatio: 0.24, yBias: 165 },
    { id: 'L2_PEARL', name: 'Bioluminescent Pearl', progressRatio: 0.54, yBias: 345 },
    { id: 'L2_OBELISK', name: 'Trench Monolith Shard', progressRatio: 0.82, yBias: 205 },
  ],
  3: [
    { id: 'L3_GEODE', name: 'Magma Obsidian Geode', progressRatio: 0.25, yBias: 355 },
    { id: 'L3_CYLINDER', name: 'Thermal Core Capsule', progressRatio: 0.55, yBias: 175 },
    { id: 'L3_CROWN', name: 'Nautilus Relic Crest', progressRatio: 0.84, yBias: 295 },
  ],
};

const KNOWN_DISCOVERY_IDS = new Set(
  Object.values(DISCOVERY_CATALOG)
    .flat()
    .map((entry) => entry.id)
);

const BIOME_EVENT_PROFILES = {
  1: {
    intervalMin: 13,
    intervalMax: 16.5,
    warningDuration: 2.6,
    activeDuration: 4.2,
    events: [
      {
        kind: 'current',
        label: 'THERMAL TAILWIND',
        dirHint: 'SPEED BOOST · LIFT ↑',
        forceX: 62,
        forceY: -78,
        pitchTorque: -0.18,
        color: '#5ce6ff',
      },
      {
        kind: 'current',
        label: 'CORAL CROSS-DRIFT',
        dirHint: 'DOWNWARD DRIFT ↓',
        forceX: -32,
        forceY: 96,
        pitchTorque: 0.22,
        color: '#7ef7d4',
      },
    ],
  },
  2: {
    intervalMin: 12,
    intervalMax: 15.5,
    warningDuration: 2.6,
    activeDuration: 4.5,
    events: [
      {
        kind: 'current',
        label: 'ABYSSAL UNDERTOW',
        dirHint: 'HEADDRAG ← · SINK ↓',
        forceX: -84,
        forceY: 138,
        pitchTorque: 0.36,
        color: '#78b8ff',
      },
      {
        kind: 'current',
        label: 'DEEP JET STREAM',
        dirHint: 'TAIL SURGE → · LIFT ↑',
        forceX: 90,
        forceY: -132,
        pitchTorque: -0.34,
        color: '#5ce6ff',
      },
    ],
  },
  3: {
    intervalMin: 11,
    intervalMax: 14,
    warningDuration: 2.6,
    activeDuration: 4.6,
    events: [
      {
        kind: 'current',
        label: 'TRENCH SHEAR CURRENT',
        dirHint: 'CROSS-SHEAR ← · ↓',
        forceX: -96,
        forceY: 162,
        pitchTorque: 0.44,
        color: '#ffad5c',
      },
      {
        kind: 'volcanic',
        label: 'MAGMA VENT SURGE',
        dirHint: 'VENT ERUPTIONS ↑↑',
        forceX: 35,
        forceY: -38,
        pitchTorque: -0.24,
        color: '#ff6f3c',
      },
      {
        kind: 'current',
        label: 'THERMAL RIFT SURGE',
        dirHint: 'TURBO FLOW → · ↑',
        forceX: 105,
        forceY: -148,
        pitchTorque: -0.38,
        color: '#ffa44f',
      },
    ],
  },
};

const SUBMARINE_MODELS = {
  explorer: {
    id: 'explorer',
    name: 'Nautilus Explorer',
    role: 'Balanced',
    cost: 0,
    unlockReqLevel: 1,
    desc: 'Balanced starter research vessel.',
    baseStats: {
      cruiseVx: 175,
      maxVx: 415,
      accelMult: 1.0,
      boostBonus: 135,
      boostDrain: 32,
      boostRegen: 7.5,
      maxHull: 100,
      damageMult: 1.0,
      invulnBonus: 0,
      knockbackResist: 0,
      maxOxygen: 100,
      oxygenDrainMult: 1.0,
      pitchAgility: 1.0,
    },
  },
  runner: {
    id: 'runner',
    name: 'Abyss Runner',
    role: 'High Speed',
    cost: 35,
    unlockReqLevel: 1,
    desc: 'Sleek interceptor built for maximum velocity.',
    baseStats: {
      cruiseVx: 205,
      maxVx: 465,
      accelMult: 1.24,
      boostBonus: 155,
      boostDrain: 30,
      boostRegen: 9.0,
      maxHull: 85,
      damageMult: 1.1,
      invulnBonus: 0,
      knockbackResist: 0,
      maxOxygen: 95,
      oxygenDrainMult: 1.04,
      pitchAgility: 1.2,
    },
  },
  titan: {
    id: 'titan',
    name: 'Titan Defender',
    role: 'Heavy Armor',
    cost: 65,
    unlockReqLevel: 1,
    desc: 'Reinforced heavy hull with high durability.',
    baseStats: {
      cruiseVx: 162,
      maxVx: 390,
      accelMult: 0.92,
      boostBonus: 125,
      boostDrain: 32,
      boostRegen: 7.0,
      maxHull: 145,
      damageMult: 0.72,
      invulnBonus: 0.2,
      knockbackResist: 0.25,
      maxOxygen: 115,
      oxygenDrainMult: 0.94,
      pitchAgility: 0.88,
    },
  },
  phantom: {
    id: 'phantom',
    name: 'Phantom Deep',
    role: 'Deep Recon',
    cost: 90,
    unlockReqLevel: 2,
    desc: 'Advanced stealth sub with elite O2 efficiency.',
    baseStats: {
      cruiseVx: 196,
      maxVx: 452,
      accelMult: 1.18,
      boostBonus: 150,
      boostDrain: 27,
      boostRegen: 9.5,
      maxHull: 115,
      damageMult: 0.85,
      invulnBonus: 0.15,
      knockbackResist: 0.15,
      maxOxygen: 135,
      oxygenDrainMult: 0.78,
      pitchAgility: 1.15,
    },
  },
};

const SUBMARINE_ORDER = ['explorer', 'runner', 'titan', 'phantom'];

const UPGRADE_CATEGORIES = [
  {
    category: 'ENGINE',
    items: [
      { key: 'engineAccel', name: 'Acceleration', effect: '+12% thrust response / lvl', maxLevel: 4, costs: [12, 22, 36, 55] },
      { key: 'engineSpeed', name: 'Maximum Speed', effect: '+22 top speed & +12 cruise / lvl', maxLevel: 4, costs: [14, 25, 40, 60] },
      { key: 'engineBoost', name: 'Boost Power', effect: '+22 boost surge & -8% drain / lvl', maxLevel: 4, costs: [12, 24, 38, 56] },
      { key: 'engineRegen', name: 'Energy Regen', effect: '+2.4/s boost recharge / lvl', maxLevel: 4, costs: [10, 20, 32, 48] },
    ],
  },
  {
    category: 'HULL',
    items: [
      { key: 'hullMax', name: 'Max Durability', effect: '+20 max hull HP / lvl', maxLevel: 4, costs: [12, 22, 36, 55] },
      { key: 'hullResist', name: 'Collision Resistance', effect: '+0.16s shield & -16% knockback / lvl', maxLevel: 4, costs: [10, 20, 34, 52] },
      { key: 'hullArmor', name: 'Damage Reduction', effect: '-9% hazard damage / lvl', maxLevel: 4, costs: [14, 26, 42, 62] },
    ],
  },
  {
    category: 'OXYGEN',
    items: [
      { key: 'oxygenMax', name: 'Oxygen Capacity', effect: '+20 max O2 reserve / lvl', maxLevel: 4, costs: [10, 18, 30, 46] },
      { key: 'oxygenEff', name: 'Consumption Efficiency', effect: '-9% O2 drain rate / lvl', maxLevel: 4, costs: [12, 22, 35, 52] },
    ],
  },
];

const CUSTOMIZATION_OPTIONS = {
  bodyColor: {
    teal: { label: 'Abyssal Teal', swatch: '#2ab8cf', top: '#4bd0e6', mid: '#1b6d8a', bot: '#0b3347', stroke: '#9cf5ff' },
    amber: { label: 'Solar Amber', swatch: '#f09c38', top: '#ffbe55', mid: '#c96f1e', bot: '#5c2808', stroke: '#ffe4a8' },
    crimson: { label: 'Crimson Coral', swatch: '#e6504a', top: '#ff7066', mid: '#b82d35', bot: '#4a0d15', stroke: '#ffc2bd' },
    obsidian: { label: 'Stealth Slate', swatch: '#4a627a', top: '#68829e', mid: '#2d3f54', bot: '#111a26', stroke: '#b8d4f0' },
    violet: { label: 'Bio Violet', swatch: '#9656e8', top: '#b87dff', mid: '#6e34b5', bot: '#29104d', stroke: '#e2c4ff' },
  },
  headlightColor: {
    cyan: { label: 'Ice Cyan', swatch: '#8ef5ff', rgb: '195, 252, 255', lens: '#e8ffff' },
    halogen: { label: 'Warm Halogen', swatch: '#ffe08a', rgb: '255, 232, 168', lens: '#fff6d6' },
    emerald: { label: 'Emerald Sonar', swatch: '#6effba', rgb: '130, 255, 198', lens: '#d8ffec' },
    magenta: { label: 'Plasma Rose', swatch: '#ff96f2', rgb: '255, 165, 245', lens: '#ffe0fc' },
  },
  propellerStyle: {
    classic: { label: 'Brass Twin' },
    turbine: { label: 'Tri-Blade' },
    shroud: { label: 'Hydro Shroud' },
  },
  glowEffect: {
    subtle: { label: 'Standard', swatch: '#2b5d73', rgb: null },
    cyan: { label: 'Cyan Pulse', swatch: '#5af2ff', rgb: '90, 242, 255' },
    solar: { label: 'Solar Halo', swatch: '#ffc356', rgb: '255, 195, 86' },
    phantom: { label: 'Phantom Rim', swatch: '#c480ff', rgb: '196, 128, 255' },
  },
  exteriorDetail: {
    stripe: { label: 'Gold Trim' },
    chevrons: { label: 'Race Chevrons' },
    plates: { label: 'Armor Plates' },
    runes: { label: 'Bio Runes' },
  },
};

// ============================================================================
// 2. Canvas, DOM References, DPR & Resize Handling
// ============================================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const dom = {
  menuScreen: document.getElementById('menuScreen'),
  levelSelectScreen: document.getElementById('levelSelectScreen'),
  garageScreen: document.getElementById('garageScreen'),
  tutorialScreen: document.getElementById('tutorialScreen'),
  settingsScreen: document.getElementById('settingsScreen'),
  pauseScreen: document.getElementById('pauseScreen'),
  gameOverScreen: document.getElementById('gameOverScreen'),
  victoryScreen: document.getElementById('victoryScreen'),

  menuCareerSummary: document.getElementById('menuCareerSummary'),
  levelGrid: document.getElementById('levelGrid'),
  garagePreviewCanvas: document.getElementById('garagePreviewCanvas'),
  garagePreviewName: document.getElementById('garagePreviewName'),
  garageCrystalBalance: document.getElementById('garageCrystalBalance'),
  garageStatsBars: document.getElementById('garageStatsBars'),
  subModelGrid: document.getElementById('subModelGrid'),
  tabUpgradesBtn: document.getElementById('tabUpgradesBtn'),
  tabCustomizeBtn: document.getElementById('tabCustomizeBtn'),
  garageUpgradesPane: document.getElementById('garageUpgradesPane'),
  garageCustomizePane: document.getElementById('garageCustomizePane'),
  garageFeedback: document.getElementById('garageFeedback'),

  careerStatsBox: document.getElementById('careerStatsBox'),
  achievementsList: document.getElementById('achievementsList'),
  tabAchievementsBtn: document.getElementById('tabAchievementsBtn'),
  tabCodexBtn: document.getElementById('tabCodexBtn'),
  relicCodexList: document.getElementById('relicCodexList'),
  toggleAudioBtn: document.getElementById('toggleAudioBtn'),
  resetProgressBtn: document.getElementById('resetProgressBtn'),
  resetConfirmBox: document.getElementById('resetConfirmBox'),
  confirmResetBtn: document.getElementById('confirmResetBtn'),
  cancelResetBtn: document.getElementById('cancelResetBtn'),

  pauseLevelTitle: document.getElementById('pauseLevelTitle'),
  pauseStats: document.getElementById('pauseStats'),
  gameOverReason: document.getElementById('gameOverReason'),
  gameOverStats: document.getElementById('gameOverStats'),
  victoryBadge: document.getElementById('victoryBadge'),
  victoryTitle: document.getElementById('victoryTitle'),
  victoryUnlockNote: document.getElementById('victoryUnlockNote'),
  victoryStats: document.getElementById('victoryStats'),
  victoryObjectives: document.getElementById('victoryObjectives'),

  openLevelsBtn: document.getElementById('openLevelsBtn'),
  quickLaunchBtn: document.getElementById('quickLaunchBtn'),
  openGarageBtn: document.getElementById('openGarageBtn'),
  howToPlayBtn: document.getElementById('howToPlayBtn'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  levelsGarageBtn: document.getElementById('levelsGarageBtn'),
  levelsBackBtn: document.getElementById('levelsBackBtn'),
  garageDeployBtn: document.getElementById('garageDeployBtn'),
  garageBackBtn: document.getElementById('garageBackBtn'),
  tutorialLevelsBtn: document.getElementById('tutorialLevelsBtn'),
  tutorialBackBtn: document.getElementById('tutorialBackBtn'),
  settingsBackBtn: document.getElementById('settingsBackBtn'),
  resumeBtn: document.getElementById('resumeBtn'),
  pauseRestartBtn: document.getElementById('pauseRestartBtn'),
  pauseLevelsBtn: document.getElementById('pauseLevelsBtn'),
  pauseMenuBtn: document.getElementById('pauseMenuBtn'),
  cleanPreviewBtn: document.getElementById('cleanPreviewBtn'),
  saveScreenshotBtn: document.getElementById('saveScreenshotBtn'),
  restorePauseMenuBtn: document.getElementById('restorePauseMenuBtn'),
  retryBtn: document.getElementById('retryBtn'),
  gameOverLevelsBtn: document.getElementById('gameOverLevelsBtn'),
  gameOverMenuBtn: document.getElementById('gameOverMenuBtn'),
  nextLevelBtn: document.getElementById('nextLevelBtn'),
  playAgainBtn: document.getElementById('playAgainBtn'),
  victoryGarageBtn: document.getElementById('victoryGarageBtn'),
  victoryLevelsBtn: document.getElementById('victoryLevelsBtn'),
  victoryMenuBtn: document.getElementById('victoryMenuBtn'),
};

let currentDpr = 1;

function handleResize() {
  currentDpr = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.maxDpr);
  canvas.width = Math.round(GAME_CONFIG.width * currentDpr);
  canvas.height = Math.round(GAME_CONFIG.height * currentDpr);
  ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
}

// ============================================================================
// 3. Deterministic PRNG & Utility Helpers
// ============================================================================

function createRng(seed) {
  let s = seed >>> 0;
  return function nextRandom() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(rng, min, max) {
  return min + rng() * (max - min);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function formatTime(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function createOffscreenBuffer(width, height) {
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  return {
    canvas: offscreen,
    ctx: offscreen.getContext('2d'),
  };
}

// ============================================================================
// 4. Progress Persistence & Validation (localStorage)
// ============================================================================

function createDefaultProgress() {
  return {
    unlockedLevel: 1,
    completedLevels: { 1: false, 2: false, 3: false },
    bestScores: { 1: 0, 2: 0, 3: 0 },
    bestTimes: { 1: null, 2: null, 3: null },
    totalCrystals: 0,
    crystalBalance: 0,
    selectedSubmarine: 'explorer',
    ownedSubmarines: { explorer: true, runner: false, titan: false, phantom: false },
    upgrades: {
      engineAccel: 0,
      engineSpeed: 0,
      engineBoost: 0,
      engineRegen: 0,
      hullMax: 0,
      hullResist: 0,
      hullArmor: 0,
      oxygenMax: 0,
      oxygenEff: 0,
    },
    customization: {
      bodyColor: 'teal',
      headlightColor: 'cyan',
      propellerStyle: 'classic',
      glowEffect: 'subtle',
      exteriorDetail: 'stripe',
    },
    achievements: {
      FIRST_DIVE: false,
      ABYSS_WALKER: false,
      TRENCH_MASTER: false,
      CRYSTAL_HUNTER: false,
      SPEED_DEMON: false,
      IRON_HULL: false,
      SONAR_SCOUT: false,
      RELIC_ARCHIVIST: false,
      MASTER_EXPLORER: false,
    },
    discoveredRelics: {},
    totalScans: 0,
    settings: {
      audioEnabled: true,
    },
  };
}

function validateProgress(raw) {
  const def = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return def;

  const unlocked = Number(raw.unlockedLevel);
  def.unlockedLevel = Number.isInteger(unlocked) ? clamp(unlocked, 1, 3) : 1;

  for (let id = 1; id <= 3; id++) {
    if (raw.completedLevels && typeof raw.completedLevels[id] === 'boolean') {
      def.completedLevels[id] = raw.completedLevels[id];
    }
    const sc = raw.bestScores ? Number(raw.bestScores[id]) : 0;
    def.bestScores[id] = Number.isFinite(sc) && sc >= 0 ? Math.floor(sc) : 0;

    const tm = raw.bestTimes ? raw.bestTimes[id] : null;
    def.bestTimes[id] = typeof tm === 'number' && Number.isFinite(tm) && tm > 0 ? tm : null;
  }

  const crystals = Number(raw.totalCrystals);
  def.totalCrystals = Number.isFinite(crystals) && crystals >= 0 ? Math.floor(crystals) : 0;

  // Migrate smoothly from Phase 4 totalCredits if crystalBalance is absent
  const rawBalance =
    raw.crystalBalance !== undefined ? Number(raw.crystalBalance) : Number(raw.totalCredits);
  def.crystalBalance = Number.isFinite(rawBalance) && rawBalance >= 0 ? Math.floor(rawBalance) : 0;

  if (raw.ownedSubmarines && typeof raw.ownedSubmarines === 'object') {
    for (let i = 0; i < SUBMARINE_ORDER.length; i++) {
      const subId = SUBMARINE_ORDER[i];
      def.ownedSubmarines[subId] = subId === 'explorer' ? true : Boolean(raw.ownedSubmarines[subId]);
    }
  }
  def.ownedSubmarines.explorer = true;

  if (typeof raw.selectedSubmarine === 'string' && def.ownedSubmarines[raw.selectedSubmarine]) {
    def.selectedSubmarine = raw.selectedSubmarine;
  }

  if (raw.upgrades && typeof raw.upgrades === 'object') {
    for (const key of Object.keys(def.upgrades)) {
      const lvl = Number(raw.upgrades[key]);
      def.upgrades[key] = Number.isInteger(lvl) ? clamp(lvl, 0, 4) : 0;
    }
  }

  if (raw.customization && typeof raw.customization === 'object') {
    for (const key of Object.keys(def.customization)) {
      const val = raw.customization[key];
      if (typeof val === 'string' && CUSTOMIZATION_OPTIONS[key] && CUSTOMIZATION_OPTIONS[key][val]) {
        def.customization[key] = val;
      }
    }
  }

  if (raw.achievements && typeof raw.achievements === 'object') {
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const achId = ACHIEVEMENTS[i].id;
      def.achievements[achId] = Boolean(raw.achievements[achId]);
    }
  }

  if (raw.discoveredRelics && typeof raw.discoveredRelics === 'object') {
    const relicKeys = Object.keys(raw.discoveredRelics);
    for (let i = 0; i < relicKeys.length; i++) {
      const relicId = relicKeys[i];
      if (KNOWN_DISCOVERY_IDS.has(relicId) && raw.discoveredRelics[relicId]) {
        def.discoveredRelics[relicId] = true;
      }
    }
  }

  def.totalScans = Math.max(0, Math.floor(Number(raw.totalScans) || 0));

  if (raw.settings && typeof raw.settings === 'object') {
    def.settings.audioEnabled =
      typeof raw.settings.audioEnabled === 'boolean' ? raw.settings.audioEnabled : true;
  }

  return def;
}

/**
 * Compute effective submarine gameplay statistics from selected hull + upgrades.
 */
function computeSubmarineStats(modelId = progressData.selectedSubmarine) {
  const model = SUBMARINE_MODELS[modelId] || SUBMARINE_MODELS.explorer;
  const b = model.baseStats;
  const u = progressData.upgrades;

  return {
    model,
    cruiseVx: b.cruiseVx + u.engineSpeed * 12,
    maxVx: b.maxVx + u.engineSpeed * 22,
    accelRate: (3.2 + u.engineAccel * 0.4) * b.accelMult,
    boostBonus: b.boostBonus + u.engineBoost * 22,
    boostDrain: Math.max(14, b.boostDrain * Math.pow(0.92, u.engineBoost)),
    boostRegen: b.boostRegen + u.engineRegen * 2.4,
    maxHull: b.maxHull + u.hullMax * 20,
    damageMult: Math.max(0.45, b.damageMult * Math.pow(0.91, u.hullArmor)),
    invulnDuration: 0.95 + b.invulnBonus + u.hullResist * 0.16,
    knockbackResist: clamp(b.knockbackResist + u.hullResist * 0.16, 0, 0.72),
    maxOxygen: b.maxOxygen + u.oxygenMax * 20,
    oxygenDrainMult: Math.max(0.45, b.oxygenDrainMult * Math.pow(0.91, u.oxygenEff)),
    pitchAgility: b.pitchAgility,
  };
}

function loadProgress() {
  try {
    const serialized = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!serialized) return createDefaultProgress();
    return validateProgress(JSON.parse(serialized));
  } catch {
    return createDefaultProgress();
  }
}

function saveProgress(data) {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage unavailability
  }
}

let progressData = loadProgress();

function resetSavedProgress() {
  progressData = createDefaultProgress();
  saveProgress(progressData);
  state.selectedLevelId = 1;
  state.previewModelId = 'explorer';
  state.sub = createSubmarine();
  refreshMenuAndSettingsUI();
  renderLevelSelectionCards();
  renderGarageUI();
}

// ============================================================================
// 5. Procedural Web Audio Engine (Zero External Dependencies)
// ============================================================================

const audioEngine = {
  ctx: null,
  ambientGain: null,
  ambientSource: null,
  ambientRunning: false,

  ensureContext() {
    if (!progressData.settings.audioEnabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  },

  startAmbient() {
    if (!progressData.settings.audioEnabled) return;
    const ac = this.ensureContext();
    if (!ac || this.ambientRunning) return;

    try {
      const sampleRate = ac.sampleRate;
      const length = sampleRate * 2;
      const buffer = ac.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        data[i] = lastOut * 2.5;
      }

      const source = ac.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 240;

      const gain = ac.createGain();
      gain.gain.value = 0.055;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      source.start();

      this.ambientSource = source;
      this.ambientGain = gain;
      this.ambientRunning = true;
    } catch {
      // Ignore audio errors
    }
  },

  setAmbientActive(active) {
    if (!this.ctx || !this.ambientGain) return;
    try {
      const target = active && progressData.settings.audioEnabled ? 0.055 : 0.0001;
      this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    } catch {
      // Ignore
    }
  },

  stopAmbient() {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
        this.ambientSource.disconnect();
      } catch {
        // Ignore
      }
    }
    this.ambientSource = null;
    this.ambientGain = null;
    this.ambientRunning = false;
  },

  playTone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.08, delay = 0) {
    if (!progressData.settings.audioEnabled) return;
    const ac = this.ensureContext();
    if (!ac) return;
    try {
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore
    }
  },

  playClick() {
    this.playTone(540, 720, 0.06, 'triangle', 0.04);
  },

  playCrystal() {
    this.playTone(740, 1110, 0.12, 'sine', 0.075, 0);
    this.playTone(1110, 1480, 0.14, 'sine', 0.06, 0.05);
  },

  playCheckpoint() {
    this.playTone(523.25, 523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(783.99, 783.99, 0.22, 'triangle', 0.08, 0.09);
  },

  playCollision() {
    this.playTone(130, 42, 0.24, 'sawtooth', 0.11, 0);
  },

  playBoost() {
    this.playTone(180, 320, 0.18, 'sine', 0.045, 0);
  },

  playAchievement() {
    this.playTone(587.33, 587.33, 0.12, 'triangle', 0.07, 0);
    this.playTone(739.99, 739.99, 0.12, 'triangle', 0.07, 0.09);
    this.playTone(987.77, 987.77, 0.26, 'triangle', 0.08, 0.18);
  },

  playSonarPing() {
    this.playTone(1240, 880, 0.28, 'sine', 0.075, 0);
    this.playTone(2480, 1760, 0.22, 'sine', 0.035, 0.05);
  },

  playDiscovery() {
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.075, 0);
    this.playTone(987.77, 987.77, 0.14, 'triangle', 0.075, 0.08);
    this.playTone(1318.51, 1318.51, 0.26, 'sine', 0.08, 0.16);
  },

  playEventWarning(isVolcanic) {
    if (isVolcanic) {
      this.playTone(210, 145, 0.22, 'sawtooth', 0.06, 0);
      this.playTone(420, 310, 0.18, 'triangle', 0.055, 0.18);
    } else {
      this.playTone(620, 440, 0.14, 'triangle', 0.055, 0);
      this.playTone(620, 440, 0.14, 'triangle', 0.055, 0.16);
    }
  },

  playEventSurge(isVolcanic) {
    if (isVolcanic) {
      this.playTone(150, 82, 0.38, 'sawtooth', 0.07, 0);
    } else {
      this.playTone(260, 420, 0.34, 'sine', 0.06, 0);
    }
  },

  playSupplyPod() {
    this.playTone(587.33, 880, 0.12, 'triangle', 0.065, 0);
    this.playTone(880, 1174.66, 0.18, 'sine', 0.065, 0.07);
  },

  playProximityPing() {
    this.playTone(1760, 1520, 0.09, 'sine', 0.032, 0);
  },

  playVictory() {
    this.playTone(523.25, 523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 659.25, 0.14, 'triangle', 0.08, 0.1);
    this.playTone(783.99, 783.99, 0.16, 'triangle', 0.08, 0.2);
    this.playTone(1046.5, 1046.5, 0.34, 'triangle', 0.09, 0.32);
  },

  playGameOver() {
    this.playTone(320, 180, 0.22, 'sawtooth', 0.07, 0);
    this.playTone(180, 95, 0.35, 'sawtooth', 0.07, 0.18);
  },

  cleanup() {
    this.stopAmbient();
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // Ignore
      }
      this.ctx = null;
    }
  },
};

// ============================================================================
// 6. Biome Scenery Caching & Environment Rendering
// ============================================================================

const sceneryCache = new Map();

function samplePeriodicRidge(tileWidth, baseY, harmonics) {
  const heights = new Array(tileWidth + 1);
  for (let x = 0; x <= tileWidth; x++) {
    const theta = (x / tileWidth) * Math.PI * 2;
    let y = baseY;
    for (let i = 0; i < harmonics.length; i++) {
      const h = harmonics[i];
      y += Math.sin(theta * h.freq + h.phase) * h.amp;
    }
    heights[x] = y;
  }
  return heights;
}

function drawRidgeFromSamples(
  targetCtx,
  heights,
  tileWidth,
  canvasHeight,
  fillStyle,
  rimColor = null,
  rimWidth = 2
) {
  targetCtx.beginPath();
  targetCtx.moveTo(0, canvasHeight);
  for (let x = 0; x <= tileWidth; x += 4) {
    targetCtx.lineTo(x, heights[x]);
  }
  targetCtx.lineTo(tileWidth, heights[tileWidth]);
  targetCtx.lineTo(tileWidth, canvasHeight);
  targetCtx.closePath();
  targetCtx.fillStyle = fillStyle;
  targetCtx.fill();

  if (rimColor) {
    targetCtx.beginPath();
    targetCtx.moveTo(0, heights[0]);
    for (let x = 4; x <= tileWidth; x += 4) {
      targetCtx.lineTo(x, heights[x]);
    }
    targetCtx.lineTo(tileWidth, heights[tileWidth]);
    targetCtx.strokeStyle = rimColor;
    targetCtx.lineWidth = rimWidth;
    targetCtx.stroke();
  }
}

function drawStaghornCoral(targetCtx, x, y, angle, length, thickness, depth, color, tipColor) {
  if (depth <= 0 || length < 4) return;
  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;

  targetCtx.beginPath();
  targetCtx.moveTo(x, y);
  targetCtx.lineTo(endX, endY);
  targetCtx.strokeStyle = depth === 1 ? tipColor : color;
  targetCtx.lineWidth = thickness;
  targetCtx.lineCap = 'round';
  targetCtx.stroke();

  if (depth === 1) {
    targetCtx.beginPath();
    targetCtx.arc(endX, endY, thickness * 0.65, 0, Math.PI * 2);
    targetCtx.fillStyle = tipColor;
    targetCtx.fill();
    return;
  }

  const spread = 0.42;
  drawStaghornCoral(targetCtx, endX, endY, angle - spread, length * 0.72, thickness * 0.7, depth - 1, color, tipColor);
  drawStaghornCoral(targetCtx, endX, endY, angle + spread * 0.85, length * 0.68, thickness * 0.68, depth - 1, color, tipColor);
}

function drawBrainCoral(targetCtx, x, y, radiusX, radiusY, baseColor, grooveColor) {
  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.ellipse(x, y, radiusX, radiusY, 0, Math.PI, 0);
  targetCtx.closePath();

  const grad = targetCtx.createRadialGradient(
    x - radiusX * 0.25,
    y - radiusY * 0.55,
    radiusX * 0.1,
    x,
    y,
    radiusX
  );
  grad.addColorStop(0, grooveColor);
  grad.addColorStop(1, baseColor);
  targetCtx.fillStyle = grad;
  targetCtx.fill();

  targetCtx.clip();
  targetCtx.strokeStyle = baseColor;
  targetCtx.lineWidth = 2;
  targetCtx.globalAlpha = 0.55;
  for (let row = 0.25; row <= 0.85; row += 0.24) {
    const ry = y - radiusY * row;
    targetCtx.beginPath();
    for (let dx = -radiusX; dx <= radiusX; dx += 5) {
      const wave = Math.sin(dx * 0.28 + row * 10) * 3;
      if (dx === -radiusX) targetCtx.moveTo(x + dx, ry + wave);
      else targetCtx.lineTo(x + dx, ry + wave);
    }
    targetCtx.stroke();
  }
  targetCtx.restore();
}

function drawTubeSponges(targetCtx, rng, x, y, mainColor, rimColor) {
  const count = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < count; i++) {
    const offsetX = (i - (count - 1) / 2) * 9 + randRange(rng, -2, 2);
    const height = randRange(rng, 24, 50);
    const width = randRange(rng, 7, 11);
    const tilt = randRange(rng, -0.14, 0.14);

    targetCtx.save();
    targetCtx.translate(x + offsetX, y + 3);
    targetCtx.rotate(tilt);

    const grad = targetCtx.createLinearGradient(-width / 2, 0, width / 2, -height);
    grad.addColorStop(0, mainColor);
    grad.addColorStop(1, rimColor);

    targetCtx.beginPath();
    targetCtx.moveTo(-width * 0.45, 0);
    targetCtx.lineTo(-width * 0.55, -height);
    targetCtx.lineTo(width * 0.55, -height);
    targetCtx.lineTo(width * 0.45, 0);
    targetCtx.closePath();
    targetCtx.fillStyle = grad;
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.ellipse(0, -height, width * 0.52, 2.8, 0, 0, Math.PI * 2);
    targetCtx.fillStyle = '#072230';
    targetCtx.fill();
    targetCtx.strokeStyle = rimColor;
    targetCtx.lineWidth = 1.4;
    targetCtx.stroke();
    targetCtx.restore();
  }
}

function drawSeaFan(targetCtx, x, y, scale, color) {
  targetCtx.save();
  targetCtx.translate(x, y);
  targetCtx.scale(scale, scale);

  const branches = [-0.65, -0.35, -0.1, 0.15, 0.42, 0.68];
  targetCtx.strokeStyle = color;
  targetCtx.lineCap = 'round';

  for (let i = 0; i < branches.length; i++) {
    const angle = -Math.PI / 2 + branches[i];
    const len = 34 + (1 - Math.abs(branches[i])) * 15;
    const midX = Math.cos(angle) * (len * 0.55);
    const midY = Math.sin(angle) * (len * 0.55);
    const endX = Math.cos(angle + branches[i] * 0.18) * len;
    const endY = Math.sin(angle + branches[i] * 0.18) * len;

    targetCtx.lineWidth = 2.2;
    targetCtx.beginPath();
    targetCtx.moveTo(0, 0);
    targetCtx.quadraticCurveTo(midX, midY, endX, endY);
    targetCtx.stroke();

    targetCtx.lineWidth = 1.1;
    for (let t = 0.35; t <= 0.85; t += 0.25) {
      const bx = midX * t * 1.4;
      const by = midY * t * 1.4;
      targetCtx.beginPath();
      targetCtx.moveTo(bx, by);
      targetCtx.lineTo(bx - 7, by - 7);
      targetCtx.moveTo(bx, by);
      targetCtx.lineTo(bx + 7, by - 7);
      targetCtx.stroke();
    }
  }
  targetCtx.restore();
}

function drawReefRock(targetCtx, x, y, width, height, darkColor, lightColor, magmaGlow = false) {
  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.moveTo(x - width * 0.5, y + 6);
  targetCtx.lineTo(x - width * 0.38, y - height * 0.65);
  targetCtx.lineTo(x - width * 0.08, y - height);
  targetCtx.lineTo(x + width * 0.26, y - height * 0.82);
  targetCtx.lineTo(x + width * 0.5, y + 6);
  targetCtx.closePath();

  const grad = targetCtx.createLinearGradient(x, y - height, x, y + 6);
  grad.addColorStop(0, lightColor);
  grad.addColorStop(1, darkColor);
  targetCtx.fillStyle = grad;
  targetCtx.fill();

  if (magmaGlow) {
    targetCtx.strokeStyle = 'rgba(255, 108, 46, 0.45)';
    targetCtx.lineWidth = 1.6;
    targetCtx.beginPath();
    targetCtx.moveTo(x - width * 0.12, y - height * 0.72);
    targetCtx.lineTo(x, y - height * 0.35);
    targetCtx.lineTo(x - width * 0.08, y);
    targetCtx.stroke();
  }
  targetCtx.restore();
}

function getSceneryForLevel(levelCfg) {
  if (sceneryCache.has(levelCfg.id)) {
    return sceneryCache.get(levelCfg.id);
  }

  const rng = createRng(levelCfg.seed);
  const { height } = GAME_CONFIG;
  const pal = levelCfg.palette;
  const isVolcanic = levelCfg.id === 3;
  const isAbyss = levelCfg.id === 2;

  // --- Layer 1: Far Seamounts & Trench Monoliths ---
  const farTileWidth = 1280;
  const farBuffer = createOffscreenBuffer(farTileWidth, height);
  const farHeights = samplePeriodicRidge(farTileWidth, 348, [
    { amp: isVolcanic ? 58 : 44, freq: 1, phase: 0.4 + levelCfg.id },
    { amp: 24, freq: 2, phase: 1.7 },
    { amp: 12, freq: 5, phase: 0.9 },
  ]);

  const farGrad = farBuffer.ctx.createLinearGradient(0, 260, 0, height);
  farGrad.addColorStop(0, pal.farRidge[0]);
  farGrad.addColorStop(1, pal.farRidge[1]);

  farBuffer.ctx.fillStyle = isVolcanic ? 'rgba(42, 16, 16, 0.76)' : 'rgba(8, 46, 68, 0.72)';
  const farSpires = [170, 480, 760, 1080];
  for (let i = 0; i < farSpires.length; i++) {
    const sx = farSpires[i];
    const sw = randRange(rng, 28, 56);
    const sh = randRange(rng, 95, 160);
    const base = farHeights[Math.round(sx)] + 20;
    farBuffer.ctx.beginPath();
    farBuffer.ctx.moveTo(sx - sw * 0.6, base);
    farBuffer.ctx.lineTo(sx - sw * 0.25, base - sh);
    farBuffer.ctx.lineTo(sx + sw * 0.15, base - sh * 0.92);
    farBuffer.ctx.lineTo(sx + sw * 0.6, base);
    farBuffer.ctx.closePath();
    farBuffer.ctx.fill();
  }

  drawRidgeFromSamples(
    farBuffer.ctx,
    farHeights,
    farTileWidth,
    height,
    farGrad,
    pal.farRidge[2],
    1.5
  );

  // --- Layer 2: Mid-Depth Canyon ---
  const midTileWidth = 1280;
  const midBuffer = createOffscreenBuffer(midTileWidth, height);
  const midHeights = samplePeriodicRidge(midTileWidth, 412, [
    { amp: 26, freq: 2, phase: 2.1 + levelCfg.id * 0.6 },
    { amp: 15, freq: 4, phase: 0.5 },
    { amp: 6, freq: 7, phase: 1.3 },
  ]);

  const midGrad = midBuffer.ctx.createLinearGradient(0, 360, 0, height);
  midGrad.addColorStop(0, pal.midRidge[0]);
  midGrad.addColorStop(1, pal.midRidge[1]);

  if (!isVolcanic) {
    for (let x = 70; x < midTileWidth - 60; x += 115) {
      const y = midHeights[Math.round(x)] + 4;
      if (rng() > 0.45) {
        drawStaghornCoral(
          midBuffer.ctx,
          x,
          y,
          -Math.PI / 2 + randRange(rng, -0.15, 0.15),
          randRange(rng, 18, 26),
          4.5,
          3,
          isAbyss ? '#0b3552' : '#0c465e',
          isAbyss ? '#2a84b0' : '#14637a'
        );
      } else {
        drawBrainCoral(
          midBuffer.ctx,
          x,
          y + 4,
          24,
          15,
          isAbyss ? '#072a42' : '#09394f',
          isAbyss ? '#1b5f85' : '#12556e'
        );
      }
    }
  } else {
    // Volcanic jagged basalt cones on mid ridge
    for (let x = 80; x < midTileWidth - 70; x += 150) {
      const y = midHeights[Math.round(x)] + 6;
      drawReefRock(midBuffer.ctx, x, y, 64, randRange(rng, 34, 58), '#1c0a0b', '#4d1f16', true);
    }
  }

  drawRidgeFromSamples(
    midBuffer.ctx,
    midHeights,
    midTileWidth,
    height,
    midGrad,
    pal.midRidge[2],
    2
  );

  // --- Layer 3: Main Seabed, Coral Reefs or Volcanic Basalt ---
  const reefTileWidth = 1440;
  const reefBuffer = createOffscreenBuffer(reefTileWidth, height);
  const reefHeights = samplePeriodicRidge(reefTileWidth, 464, [
    { amp: 16, freq: 2, phase: 0.7 },
    { amp: 10, freq: 5, phase: 2.4 },
    { amp: 4, freq: 9, phase: 0.2 },
  ]);

  const coralPalettes = isVolcanic
    ? [
        { main: '#992d1e', tip: '#ff7b3b' },
        { main: '#7a2520', tip: '#ff5138' },
        { main: '#b34b24', tip: '#ffaa4c' },
      ]
    : isAbyss
      ? [
          { main: '#1e6c8a', tip: '#64f0ff' },
          { main: '#6943a8', tip: '#c48aff' },
          { main: '#1e8a7e', tip: '#59f5cf' },
        ]
      : [
          { main: '#e85d56', tip: '#ff9b85' },
          { main: '#d95b8c', tip: '#ff9ec4' },
          { main: '#2ea89c', tip: '#76ebd8' },
          { main: '#e09645', tip: '#ffd180' },
          { main: '#8e62c9', tip: '#c7a4ff' },
        ];

  const placeReefFeature = (x, drawFn) => {
    drawFn(x);
    if (x < 90) drawFn(x + reefTileWidth);
    if (x > reefTileWidth - 90) drawFn(x - reefTileWidth);
  };

  for (let x = 35; x < reefTileWidth; x += 118) {
    const rx = x + randRange(rng, -20, 20);
    const wrappedX = ((rx % reefTileWidth) + reefTileWidth) % reefTileWidth;
    const ry = reefHeights[Math.round(wrappedX)] + 4;
    const rw = randRange(rng, 48, 88);
    const rh = randRange(rng, 20, 44);
    placeReefFeature(wrappedX, (px) =>
      drawReefRock(
        reefBuffer.ctx,
        px,
        ry,
        rw,
        rh,
        isVolcanic ? '#1c090a' : '#092d3d',
        isVolcanic ? '#592319' : '#165269',
        isVolcanic
      )
    );
  }

  const reefGrad = reefBuffer.ctx.createLinearGradient(0, 435, 0, height);
  reefGrad.addColorStop(0, pal.reefRidge[0]);
  reefGrad.addColorStop(0.35, pal.reefRidge[1]);
  reefGrad.addColorStop(1, pal.reefRidge[2]);

  drawRidgeFromSamples(
    reefBuffer.ctx,
    reefHeights,
    reefTileWidth,
    height,
    reefGrad,
    pal.reefRidge[3],
    2.2
  );

  // Seabed details: magma cracks in Level 3, pebbles in Levels 1 & 2
  if (isVolcanic) {
    reefBuffer.ctx.strokeStyle = 'rgba(255, 112, 42, 0.65)';
    reefBuffer.ctx.lineWidth = 2;
    for (let x = 40; x < reefTileWidth - 40; x += 110) {
      const fy = reefHeights[Math.round(x)] + 12;
      reefBuffer.ctx.beginPath();
      reefBuffer.ctx.moveTo(x, fy);
      reefBuffer.ctx.lineTo(x + 22, fy + 16);
      reefBuffer.ctx.lineTo(x + 48, fy + 12);
      reefBuffer.ctx.stroke();
    }
  } else {
    for (let i = 0; i < 60; i++) {
      const px = randRange(rng, 10, reefTileWidth - 10);
      const floorY = reefHeights[Math.round(px)];
      const py = randRange(rng, floorY + 8, height - 8);
      reefBuffer.ctx.beginPath();
      reefBuffer.ctx.ellipse(px, py, randRange(rng, 3, 9), randRange(rng, 1.5, 4), 0, 0, Math.PI * 2);
      reefBuffer.ctx.fillStyle =
        rng() > 0.5 ? 'rgba(42, 130, 152, 0.25)' : 'rgba(4, 20, 32, 0.4)';
      reefBuffer.ctx.fill();
    }
  }

  // Corals / volcanic spires along seabed crest
  for (let x = 45; x < reefTileWidth; x += isVolcanic ? 120 : 82) {
    const cx = x + randRange(rng, -18, 18);
    const wrappedX = ((cx % reefTileWidth) + reefTileWidth) % reefTileWidth;
    const cy = reefHeights[Math.round(wrappedX)] + 3;
    const cpal = coralPalettes[Math.floor(rng() * coralPalettes.length)];
    const typeRoll = rng();

    if (isVolcanic) {
      placeReefFeature(wrappedX, (px) =>
        drawTubeSponges(reefBuffer.ctx, rng, px, cy, cpal.main, cpal.tip)
      );
    } else if (typeRoll < 0.34) {
      placeReefFeature(wrappedX, (px) =>
        drawStaghornCoral(
          reefBuffer.ctx,
          px,
          cy,
          -Math.PI / 2 + randRange(rng, -0.18, 0.18),
          randRange(rng, 20, 32),
          5.5,
          4,
          cpal.main,
          cpal.tip
        )
      );
    } else if (typeRoll < 0.6) {
      placeReefFeature(wrappedX, (px) =>
        drawBrainCoral(reefBuffer.ctx, px, cy + 4, randRange(rng, 18, 30), randRange(rng, 13, 20), cpal.main, cpal.tip)
      );
    } else if (typeRoll < 0.82) {
      placeReefFeature(wrappedX, (px) =>
        drawTubeSponges(reefBuffer.ctx, rng, px, cy, cpal.main, cpal.tip)
      );
    } else {
      placeReefFeature(wrappedX, (px) =>
        drawSeaFan(reefBuffer.ctx, px, cy + 2, randRange(rng, 0.8, 1.18), cpal.main)
      );
    }
  }

  // --- Layer 4: Foreground Framing Silhouette ---
  const fgTileWidth = 1600;
  const fgBuffer = createOffscreenBuffer(fgTileWidth, height);
  const fgHeights = samplePeriodicRidge(fgTileWidth, 518, [
    { amp: 10, freq: 3, phase: 1.1 },
    { amp: 6, freq: 6, phase: 2.6 },
  ]);
  drawRidgeFromSamples(fgBuffer.ctx, fgHeights, fgTileWidth, height, pal.fgColor, pal.fgRim, 1.5);

  // --- Dynamic Swaying Sea Plants ---
  const seaPlants = [];
  if (!isVolcanic) {
    for (let x = 50; x < midTileWidth; x += 150) {
      const px = x + randRange(rng, -25, 25);
      const wrappedX = ((px % midTileWidth) + midTileWidth) % midTileWidth;
      seaPlants.push({
        layer: 'mid',
        kind: 'kelp',
        tileWidth: midTileWidth,
        x: wrappedX,
        y: midHeights[Math.round(wrappedX)] + 6,
        height: randRange(rng, 68, 118),
        segments: 6,
        width: randRange(rng, 6, 8.5),
        phase: randRange(rng, 0, Math.PI * 2),
        swayAmp: randRange(rng, 8, 14),
        color: isAbyss ? '#0a3352' : '#0a4854',
        leafColor: isAbyss ? '#165a7d' : '#126470',
      });
    }
  }

  for (let x = 25; x < reefTileWidth; x += isVolcanic ? 150 : 78) {
    const px = x + randRange(rng, -15, 15);
    const wrappedX = ((px % reefTileWidth) + reefTileWidth) % reefTileWidth;
    const baseY = reefHeights[Math.round(wrappedX)] + 4;
    const roll = rng();

    if (!isVolcanic && roll < 0.45) {
      seaPlants.push({
        layer: 'reef',
        kind: 'kelp',
        tileWidth: reefTileWidth,
        x: wrappedX,
        y: baseY,
        height: randRange(rng, 62, 112),
        segments: 7,
        width: randRange(rng, 6.5, 9.5),
        phase: randRange(rng, 0, Math.PI * 2),
        swayAmp: randRange(rng, 10, 16),
        color: isAbyss ? '#0e4c66' : '#136e66',
        leafColor: isAbyss ? '#1d839e' : '#25a88d',
      });
    } else if (!isVolcanic && roll < 0.82) {
      seaPlants.push({
        layer: 'reef',
        kind: 'seagrass',
        tileWidth: reefTileWidth,
        x: wrappedX,
        y: baseY,
        blades: 4 + Math.floor(rng() * 3),
        height: randRange(rng, 26, 46),
        phase: randRange(rng, 0, Math.PI * 2),
        swayAmp: randRange(rng, 7, 12),
        color: isAbyss ? '#17758a' : '#20947d',
      });
    } else {
      seaPlants.push({
        layer: 'reef',
        kind: 'anemone',
        tileWidth: reefTileWidth,
        x: wrappedX,
        y: baseY + 2,
        tentacles: 6 + Math.floor(rng() * 3),
        height: randRange(rng, 20, 32),
        phase: randRange(rng, 0, Math.PI * 2),
        baseColor: isVolcanic ? '#82281e' : '#a8446c',
        tipColor: isVolcanic ? '#ff8b3d' : rng() > 0.5 ? '#66f2ff' : '#ffd166',
      });
    }
  }

  for (let x = 90; x < fgTileWidth; x += 260) {
    const px = x + randRange(rng, -35, 35);
    const wrappedX = ((px % fgTileWidth) + fgTileWidth) % fgTileWidth;
    seaPlants.push({
      layer: 'fg',
      kind: 'seagrass',
      tileWidth: fgTileWidth,
      x: wrappedX,
      y: fgHeights[Math.round(wrappedX)] + 4,
      blades: 5,
      height: randRange(rng, 36, 54),
      phase: randRange(rng, 0, Math.PI * 2),
      swayAmp: randRange(rng, 12, 18),
      color: isVolcanic ? '#1c090a' : '#052130',
    });
  }

  const built = {
    layers: {
      far: { buffer: farBuffer.canvas, tileWidth: farTileWidth, factor: 0.14 },
      mid: { buffer: midBuffer.canvas, tileWidth: midTileWidth, factor: 0.36 },
      reef: { buffer: reefBuffer.canvas, tileWidth: reefTileWidth, factor: 0.72 },
      fg: { buffer: fgBuffer.canvas, tileWidth: fgTileWidth, factor: 1.15 },
    },
    seaPlants,
  };

  sceneryCache.set(levelCfg.id, built);
  return built;
}

function drawDeepSeaBackground(levelCfg) {
  const { width, height } = GAME_CONFIG;
  const pal = levelCfg.palette;
  const stops = pal.skyStops;

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0.0, stops[0]);
  oceanGrad.addColorStop(0.2, stops[1]);
  oceanGrad.addColorStop(0.5, stops[2]);
  oceanGrad.addColorStop(0.82, stops[3]);
  oceanGrad.addColorStop(1.0, stops[4]);

  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Volcanic bottom magma ambient glow
  if (pal.emberMode) {
    const magmaGlow = ctx.createLinearGradient(0, height * 0.55, 0, height);
    magmaGlow.addColorStop(0, 'rgba(255, 80, 24, 0)');
    magmaGlow.addColorStop(1, 'rgba(255, 76, 20, 0.24)');
    ctx.fillStyle = magmaGlow;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);
  }

  // Surface caustic wave shimmer
  if (pal.rayStrength > 0.15) {
    ctx.save();
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      const baseY = 9 + band * 10;
      ctx.moveTo(0, 0);
      for (let x = 0; x <= width; x += 28) {
        const wave = Math.sin(x * 0.015 + state.elapsedTime * (1.2 + band * 0.35) + band) * 4.5;
        ctx.lineTo(x, baseY + wave);
      }
      ctx.lineTo(width, 0);
      ctx.closePath();
      ctx.fillStyle = `rgba(128, 240, 248, ${(0.06 - band * 0.015) * pal.rayStrength})`;
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawLightRays(levelCfg) {
  const strength = levelCfg.palette.rayStrength;
  if (strength <= 0.05) return;
  const { height } = GAME_CONFIG;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (let i = 0; i < ambient.lightRays.length; i++) {
    const ray = ambient.lightRays[i];
    const sway = Math.sin(state.elapsedTime * ray.speed + ray.phase) * 26;
    const pulse = 0.75 + 0.25 * Math.sin(state.elapsedTime * (ray.speed * 1.4) + ray.phase);
    const alpha = ray.alpha * pulse * strength;

    const topLeft = ray.x + sway * 0.4;
    const topRight = topLeft + ray.topWidth;
    const bottomLeft = ray.x + ray.tilt + sway;
    const bottomRight = bottomLeft + ray.bottomWidth;

    const grad = ctx.createLinearGradient(topLeft, 0, bottomLeft, height * 0.88);
    grad.addColorStop(0.0, `rgba(148, 245, 255, ${alpha})`);
    grad.addColorStop(0.45, `rgba(88, 208, 232, ${alpha * 0.45})`);
    grad.addColorStop(1.0, 'rgba(20, 100, 130, 0)');

    ctx.beginPath();
    ctx.moveTo(topLeft, 0);
    ctx.lineTo(topRight, 0);
    ctx.lineTo(bottomRight, height * 0.9);
    ctx.lineTo(bottomLeft, height * 0.9);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.restore();
}

function drawParallaxTileLayer(layer) {
  const offset = (state.bgScrollDistance * layer.factor) % layer.tileWidth;
  let drawX = -offset;
  while (drawX < GAME_CONFIG.width) {
    ctx.drawImage(layer.buffer, drawX, 0);
    drawX += layer.tileWidth;
  }
}

function drawSeaPlantsForLayer(scenery, layerName, parallaxFactor) {
  const time = state.elapsedTime;
  const { width } = GAME_CONFIG;

  for (let i = 0; i < scenery.seaPlants.length; i++) {
    const plant = scenery.seaPlants[i];
    if (plant.layer !== layerName) continue;

    const offset = (state.bgScrollDistance * parallaxFactor) % plant.tileWidth;
    for (let wrap = -1; wrap <= 1; wrap++) {
      const screenX = plant.x - offset + wrap * plant.tileWidth;
      if (screenX < -60 || screenX > width + 60) continue;

      if (plant.kind === 'kelp') drawSwayingKelp(plant, screenX, time);
      else if (plant.kind === 'seagrass') drawSwayingSeagrass(plant, screenX, time);
      else if (plant.kind === 'anemone') drawSwayingAnemone(plant, screenX, time);
    }
  }
}

function drawSwayingKelp(plant, x, time) {
  const segH = plant.height / plant.segments;
  let prevX = x;
  let prevY = plant.y;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = plant.color;

  for (let s = 1; s <= plant.segments; s++) {
    const ratio = s / plant.segments;
    const sway = Math.sin(time * 2.1 + plant.phase - ratio * 2.4) * plant.swayAmp * ratio;
    const nextX = x + sway;
    const nextY = plant.y - segH * s;

    ctx.lineWidth = Math.max(2, plant.width * (1 - ratio * 0.68));
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(nextX, nextY);
    ctx.stroke();

    if (s >= 2 && s < plant.segments) {
      const dir = s % 2 === 0 ? 1 : -1;
      const leafLen = 13 * (1 - ratio * 0.35);
      const leafTilt = Math.sin(time * 2.5 + plant.phase + s) * 3;
      ctx.beginPath();
      ctx.moveTo(nextX, nextY);
      ctx.quadraticCurveTo(
        nextX + dir * leafLen * 0.7,
        nextY - 5 + leafTilt,
        nextX + dir * leafLen,
        nextY + 4 + leafTilt
      );
      ctx.quadraticCurveTo(nextX + dir * leafLen * 0.5, nextY + 6, nextX, nextY + 2);
      ctx.fillStyle = plant.leafColor;
      ctx.fill();
    }
    prevX = nextX;
    prevY = nextY;
  }
  ctx.restore();
}

function drawSwayingSeagrass(plant, x, time) {
  ctx.save();
  ctx.strokeStyle = plant.color;
  ctx.lineCap = 'round';
  for (let b = 0; b < plant.blades; b++) {
    const offset = (b - (plant.blades - 1) / 2) * 5;
    const bladeH = plant.height * (0.78 + ((b * 17) % 5) * 0.08);
    const sway = Math.sin(time * 2.4 + plant.phase + b * 0.55) * plant.swayAmp;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + offset, plant.y);
    ctx.quadraticCurveTo(x + offset + sway * 0.35, plant.y - bladeH * 0.55, x + offset + sway, plant.y - bladeH);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSwayingAnemone(plant, x, time) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, plant.y, 13, 7, 0, Math.PI, 0);
  ctx.fillStyle = plant.baseColor;
  ctx.fill();

  for (let t = 0; t < plant.tentacles; t++) {
    const spread = (t / (plant.tentacles - 1) - 0.5) * 20;
    const sway = Math.sin(time * 2.8 + plant.phase + t * 0.7) * 5.5;
    const tipX = x + spread * 1.3 + sway;
    const tipY = plant.y - plant.height + Math.abs(spread) * 0.35;

    ctx.beginPath();
    ctx.moveTo(x + spread * 0.45, plant.y - 4);
    ctx.quadraticCurveTo(x + spread + sway * 0.4, plant.y - plant.height * 0.55, tipX, tipY);
    ctx.strokeStyle = plant.baseColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = plant.tipColor;
    ctx.fill();
  }
  ctx.restore();
}

function drawDepthHaze(topY, bottomY, alpha, isVolcanic) {
  const grad = ctx.createLinearGradient(0, topY, 0, bottomY);
  if (isVolcanic) {
    grad.addColorStop(0, 'rgba(38, 14, 12, 0)');
    grad.addColorStop(1, `rgba(38, 14, 12, ${alpha})`);
  } else {
    grad.addColorStop(0, 'rgba(6, 36, 54, 0)');
    grad.addColorStop(1, `rgba(6, 36, 54, ${alpha})`);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, GAME_CONFIG.width, bottomY - topY);
}

function drawReducedVisibilityOverlay(levelCfg, sub) {
  const darkness = levelCfg.palette.visibilityDarkness;
  if (darkness <= 0) return;

  const { width, height } = GAME_CONFIG;
  const focusX = sub.x + Math.cos(sub.pitch) * 145;
  const focusY = sub.y + Math.sin(sub.pitch) * 145;

  const shroud = ctx.createRadialGradient(focusX, focusY, 110, focusX, focusY, 470);
  shroud.addColorStop(0, 'rgba(0, 6, 14, 0)');
  shroud.addColorStop(0.55, `rgba(1, 8, 18, ${darkness * 0.65})`);
  shroud.addColorStop(1, `rgba(1, 6, 14, ${darkness * 1.15})`);
  ctx.fillStyle = shroud;
  ctx.fillRect(0, 0, width, height);
}

function drawUnderwaterVignette() {
  const { width, height } = GAME_CONFIG;
  const vignette = ctx.createRadialGradient(width / 2, height / 2, width * 0.28, width / 2, height / 2, width * 0.68);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(1, 10, 18, 0.48)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

// ============================================================================
// 7. Submarine Physics & Hybrid Controls
// ============================================================================

const keys = new Set();

function createSubmarine() {
  const stats = computeSubmarineStats();
  return {
    x: 205,
    y: 255,
    vx: stats.cruiseVx,
    vy: 0,
    pitch: 0,
    pitchVel: 0,
    propellerPhase: 0,
    exhaustTimer: 0,
    boosting: false,
    wasBoosting: false,
    maxHull: stats.maxHull,
    hull: stats.maxHull,
    maxOxygen: stats.maxOxygen,
    oxygen: stats.maxOxygen,
    boost: 100,
    invulnTimer: 0,
    stats,
  };
}

function updateSubmarinePhysics(dt, levelCfg) {
  const sub = state.sub;
  const stats = sub.stats || computeSubmarineStats();

  const upHeld = keys.has('ArrowUp') || keys.has('KeyW');
  const downHeld = keys.has('ArrowDown') || keys.has('KeyS');
  const pitchUpHeld = keys.has('ArrowLeft') || keys.has('KeyA');
  const pitchDownHeld = keys.has('ArrowRight') || keys.has('KeyD');
  const boostHeld = keys.has('Space');

  if (boostHeld && sub.boost > 2) {
    sub.boosting = true;
    if (!sub.wasBoosting) audioEngine.playBoost();
    sub.boost = Math.max(0, sub.boost - stats.boostDrain * dt);
  } else {
    sub.boosting = false;
    sub.boost = Math.min(100, sub.boost + stats.boostRegen * dt);
  }
  sub.wasBoosting = sub.boosting;

  let targetVx = stats.cruiseVx;
  if (upHeld) targetVx += 95;
  if (downHeld) targetVx -= 80;
  if (sub.boosting) targetVx += stats.boostBonus;
  targetVx = clamp(targetVx, 75, stats.maxVx);

  const accelRate = sub.boosting ? stats.accelRate * 1.55 : stats.accelRate;
  sub.vx += (targetVx - sub.vx) * Math.min(1, accelRate * dt);

  const pitchTorque = (pitchDownHeld ? 1 : 0) - (pitchUpHeld ? 1 : 0);
  if (pitchTorque !== 0) {
    sub.pitchVel += pitchTorque * 4.4 * stats.pitchAgility * dt;
  } else {
    sub.pitchVel += -sub.pitch * 3.8 * dt;
  }
  sub.pitchVel *= Math.exp(-5.5 * dt);
  sub.pitch = clamp(sub.pitch + sub.pitchVel * dt, -0.56, 0.56);

  const verticalInput = (downHeld ? 1 : 0) - (upHeld ? 1 : 0);
  const directThrustY = verticalInput * 430 * (0.85 + stats.pitchAgility * 0.15);
  const hydrodynamicLift = Math.sin(sub.pitch) * sub.vx * 1.15;
  const naturalBuoyancy = -14;

  // Check active underwater currents / volcanic vents acting on submarine
  let currentForceX = 0;
  let currentForceY = 0;
  const subWorldX = state.worldDistance + sub.x;
  for (let i = 0; i < state.track.currents.length; i++) {
    const cur = state.track.currents[i];
    if (
      subWorldX >= cur.x &&
      subWorldX <= cur.x + cur.w &&
      sub.y >= cur.y &&
      sub.y <= cur.y + cur.h
    ) {
      currentForceX += cur.forceX;
      currentForceY += cur.forceY;
    }
  }

  const volcanicSurgeActive =
    state.envEvent.phase === 'active' &&
    state.envEvent.activeProfile &&
    state.envEvent.activeProfile.kind === 'volcanic';

  for (let i = 0; i < state.track.vents.length; i++) {
    const v = state.track.vents[i];
    const effectiveTopY = volcanicSurgeActive ? Math.max(90, v.plumeTopY - 35) : v.plumeTopY;
    if (Math.abs(subWorldX - v.x) < v.width * 0.6 && v.eruptTimer > 0 && sub.y > effectiveTopY) {
      currentForceY -= volcanicSurgeActive ? 360 : 320;
    }
  }

  // Apply biome-wide timed environmental current or volcanic thermal surge
  if (state.envEvent.phase === 'active' && state.envEvent.activeProfile) {
    const prof = state.envEvent.activeProfile;
    const amp = state.envEvent.envelope;
    if (prof.kind === 'volcanic') {
      currentForceX += prof.forceX * amp;
      currentForceY += (prof.forceY + Math.sin(state.elapsedTime * 7.5) * 46) * amp;
      sub.pitchVel += prof.pitchTorque * Math.sin(state.elapsedTime * 5.2) * amp * dt;
    } else {
      currentForceX += prof.forceX * amp;
      currentForceY += prof.forceY * amp;
      sub.pitchVel += prof.pitchTorque * amp * dt;
    }
  }

  sub.vx = clamp(sub.vx + currentForceX * dt, 70, stats.maxVx + 25);
  sub.vy += (directThrustY + hydrodynamicLift + naturalBuoyancy + currentForceY) * dt;
  sub.vy *= Math.exp(-3.1 * dt);
  sub.y += sub.vy * dt;

  const minY = 56;
  const maxY = 446;
  if (sub.y < minY) {
    sub.y = minY;
    sub.vy = Math.max(0, sub.vy * -0.25);
    if (sub.pitch < 0) sub.pitch *= 0.85;
  } else if (sub.y > maxY) {
    sub.y = maxY;
    sub.vy = Math.min(0, sub.vy * -0.3);
    if (sub.pitch > 0) sub.pitch *= 0.85;
  }

  const desiredScreenX = 195 + ((sub.vx - 75) / Math.max(100, stats.maxVx - 75)) * 58;
  sub.x += (desiredScreenX - sub.x) * Math.min(1, 4.0 * dt);

  sub.propellerPhase += (8 + sub.vx * 0.085) * dt;
  sub.exhaustTimer += dt;
  const exhaustInterval = sub.boosting ? 0.025 : 0.06;
  if (sub.exhaustTimer >= exhaustInterval) {
    sub.exhaustTimer = 0;
    const cosP = Math.cos(sub.pitch);
    const sinP = Math.sin(sub.pitch);
    const sternX = sub.x - cosP * 40;
    const sternY = sub.y - sinP * 40;
    particlePool.spawn(
      sternX + (Math.random() - 0.5) * 4,
      sternY + (Math.random() - 0.5) * 4,
      -sub.vx * 0.45 - Math.random() * 45,
      -18 - Math.random() * 24,
      sub.boosting ? 3.2 + Math.random() * 2.8 : 2.0 + Math.random() * 2.2,
      sub.boosting ? 0.55 : 0.75,
      sub.boosting ? '110, 245, 255' : '185, 242, 255',
      sub.boosting ? 'plasma' : 'bubble'
    );
  }

  if (sub.invulnTimer > 0) {
    sub.invulnTimer = Math.max(0, sub.invulnTimer - dt);
  }

  const progress = state.worldDistance / levelCfg.trackLengthPx;
  const depthFactor = 1 + progress * 0.38 + (sub.y / GAME_CONFIG.height) * 0.25;
  const surfaceRecovery = sub.y < 82 ? 2.4 : 0;
  const o2Drain = levelCfg.oxygenDrainBase * depthFactor * stats.oxygenDrainMult - surfaceRecovery;
  sub.oxygen = clamp(sub.oxygen - o2Drain * dt, 0, sub.maxOxygen);
}

// ============================================================================
// 8. Track, Obstacles, Vents, Currents, Collectibles & Checkpoints
// ============================================================================

function generateRaceTrack(levelCfg) {
  const rng = createRng(levelCfg.seed + 777);
  const trackLen = levelCfg.trackLengthPx;
  const hp = levelCfg.hazardProfile;

  const obstacles = [];
  const crystals = [];
  const vents = [];
  const currents = [];
  const checkpoints = [
    { worldX: Math.round(trackLen * 0.25) + 220, index: 1, triggered: false },
    { worldX: Math.round(trackLen * 0.5) + 220, index: 2, triggered: false },
    { worldX: Math.round(trackLen * 0.75) + 220, index: 3, triggered: false },
  ];

  let cursorX = 760;
  while (cursorX < trackLen - 450) {
    const progress = cursorX / trackLen;

    let nearGate = false;
    for (let c = 0; c < checkpoints.length; c++) {
      if (Math.abs(cursorX - checkpoints[c].worldX) < 250) {
        nearGate = true;
        break;
      }
    }
    if (nearGate) {
      const cy = randRange(rng, 160, 320);
      crystals.push({ worldX: cursorX, y: cy, baseY: cy, radius: 13, phase: randRange(rng, 0, Math.PI * 2), collected: false });
      cursorX += 220;
      continue;
    }

    const roll = rng();

    if (roll < 0.36) {
      // Narrow Canyon Passage
      const gapHeight = lerp(hp.gapMax, hp.gapMin, progress);
      const gapCenterY = randRange(rng, 145, 345);
      const topH = clamp(gapCenterY - gapHeight / 2, 40, 265);
      const bottomTop = clamp(gapCenterY + gapHeight / 2, 215, 442);
      const width = randRange(rng, 58, 86);

      obstacles.push({ kind: 'rock', x: cursorX, y: 0, w: width, h: topH, fromTop: true, volcanic: levelCfg.id === 3 });
      obstacles.push({
        kind: 'rock',
        x: cursorX + randRange(rng, -16, 16),
        y: bottomTop,
        w: width,
        h: GAME_CONFIG.height - bottomTop,
        fromTop: false,
        volcanic: levelCfg.id === 3,
      });

      crystals.push({
        worldX: cursorX + width * 0.5,
        y: gapCenterY,
        baseY: gapCenterY,
        radius: 13,
        phase: randRange(rng, 0, Math.PI * 2),
        collected: false,
      });
    } else if (roll < 0.64) {
      // Single Rock Spire or Stalactite
      const fromTop = rng() > 0.5;
      const w = randRange(rng, 60, 96);
      const h = randRange(rng, 135, 220);
      obstacles.push({
        kind: 'rock',
        x: cursorX,
        y: fromTop ? 0 : GAME_CONFIG.height - h,
        w,
        h,
        fromTop,
        volcanic: levelCfg.id === 3,
      });

      const crystalY = fromTop ? randRange(rng, h + 55, 400) : randRange(rng, 100, GAME_CONFIG.height - h - 55);
      crystals.push({
        worldX: cursorX + w * 0.5,
        y: crystalY,
        baseY: crystalY,
        radius: 13,
        phase: randRange(rng, 0, Math.PI * 2),
        collected: false,
      });
    } else if (roll < 0.84) {
      // Energy Barrier
      const gapH = lerp(hp.gapMax, hp.gapMin, progress);
      const baseCenterY = randRange(rng, 155, 330);
      const oscAmp = hp.allowOscillatingBarriers ? randRange(rng, 24, 58) : 0;
      obstacles.push({
        kind: 'barrier',
        x: cursorX,
        w: 22,
        gapH,
        baseCenterY,
        centerY: baseCenterY,
        oscAmp,
        oscSpeed: randRange(rng, 1.3, 2.3),
        phase: randRange(rng, 0, Math.PI * 2),
      });

      crystals.push({
        worldX: cursorX + 115,
        y: baseCenterY,
        baseY: baseCenterY,
        radius: 13,
        phase: randRange(rng, 0, Math.PI * 2),
        collected: false,
      });
    } else if (hp.allowMines) {
      // Deep-sea Tethered Pressure Mine(s)
      const count = progress > 0.45 ? 2 : 1;
      for (let m = 0; m < count; m++) {
        const my = randRange(rng, 115, 385);
        obstacles.push({
          kind: 'mine',
          x: cursorX + m * 105,
          baseY: my,
          y: my,
          radius: 19,
          bobAmp: randRange(rng, 14, 28),
          bobSpeed: randRange(rng, 1.8, 2.8),
          phase: randRange(rng, 0, Math.PI * 2),
        });
      }
      const cy = randRange(rng, 120, 360);
      crystals.push({ worldX: cursorX + 52, y: cy, baseY: cy, radius: 13, phase: randRange(rng, 0, Math.PI * 2), collected: false });
    } else {
      // Level 1 friendly crystal arc
      const baseCy = randRange(rng, 150, 340);
      for (let k = 0; k < 2; k++) {
        const cy = clamp(baseCy + (k === 0 ? -24 : 24), 95, 405);
        crystals.push({
          worldX: cursorX + k * 68,
          y: cy,
          baseY: cy,
          radius: 13,
          phase: randRange(rng, 0, Math.PI * 2),
          collected: false,
        });
      }
    }

    // Level 3: Add Volcanic Vents & Dangerous Underwater Currents
    if (hp.allowVents && rng() < 0.36) {
      vents.push({
        x: cursorX + 140,
        y: 468,
        width: 48,
        plumeTopY: randRange(rng, 180, 260),
        cycleTimer: randRange(rng, 0, 4),
        eruptTimer: 0,
      });
    }

    if (hp.allowCurrents && rng() < 0.3) {
      const verticalDir = rng() > 0.5 ? -1 : 1;
      currents.push({
        x: cursorX + 85,
        y: randRange(rng, 95, 250),
        w: randRange(rng, 170, 240),
        h: randRange(rng, 110, 150),
        forceX: randRange(rng, -80, 95),
        forceY: verticalDir * randRange(rng, 190, 270),
        dirY: verticalDir,
      });
    }

    cursorX += lerp(hp.spacingMax, hp.spacingMin, progress) + randRange(rng, -20, 38);
  }

  // Helper to place exploration objects safely away from nearby hazards
  const findSafeTrackY = (worldX, preferredY) => {
    let targetY = clamp(preferredY, 96, GAME_CONFIG.height - 96);
    for (let j = 0; j < obstacles.length; j++) {
      const ob = obstacles[j];
      const obCenterX = ob.kind === 'mine' ? ob.x : ob.x + ob.w * 0.5;
      if (Math.abs(obCenterX - worldX) > 130) continue;
      if (ob.kind === 'barrier') {
        targetY = clamp(ob.centerY, 100, GAME_CONFIG.height - 100);
      } else if (ob.kind === 'rock') {
        targetY = ob.fromTop
          ? clamp(ob.h + 75, 110, GAME_CONFIG.height - 96)
          : clamp(ob.y - 75, 96, GAME_CONFIG.height - 110);
      } else if (ob.kind === 'mine' && Math.abs(ob.y - targetY) < ob.radius + 54) {
        targetY = ob.y > GAME_CONFIG.height * 0.5 ? ob.y - 84 : ob.y + 84;
      }
    }
    return clamp(targetY, 96, GAME_CONFIG.height - 96);
  };

  // Hidden Underwater Discoveries (3 unique relics per sector)
  const discoveryTemplates = DISCOVERY_CATALOG[levelCfg.id] || [];
  const discoveries = discoveryTemplates.map((tmpl, idx) => {
    const worldX = clamp(
      Math.round(trackLen * tmpl.progressRatio),
      650,
      trackLen - 350
    );
    const safeY = findSafeTrackY(worldX, tmpl.yBias);
    return {
      id: tmpl.id,
      name: tmpl.name,
      worldX,
      baseY: safeY,
      y: safeY,
      radius: 20,
      phase: idx * 1.9 + 0.7,
      revealed: false,
      proximityPinged: false,
      collected: false,
      glowTimer: 0,
      alreadyLoggedBefore: Boolean(progressData.discoveredRelics[tmpl.id]),
    };
  });

  // Emergency O2 & Hull Repair Supply Capsules (2 per sector)
  const supplyRatios = [
    { ratio: 0.34, yBias: 150 },
    { ratio: 0.68, yBias: 350 },
  ];
  const supplyPods = supplyRatios.map((cfg, idx) => {
    const worldX = clamp(Math.round(trackLen * cfg.ratio), 750, trackLen - 420);
    const safeY = findSafeTrackY(worldX, cfg.yBias);
    return {
      id: `L${levelCfg.id}_POD_${idx + 1}`,
      worldX,
      baseY: safeY,
      y: safeY,
      radius: 19,
      phase: idx * 2.4 + 0.4,
      collected: false,
      sonarRevealed: false,
      glowTimer: 0,
    };
  });

  return {
    obstacles,
    crystals,
    vents,
    currents,
    checkpoints,
    discoveries,
    supplyPods,
    finishLine: { worldX: trackLen + 220, triggered: false },
  };
}

function updateTrackEntities(dt, levelCfg) {
  const { track } = state;
  const subWorldX = state.worldDistance + state.sub.x;
  const time = state.elapsedTime;

  for (let i = 0; i < track.obstacles.length; i++) {
    const ob = track.obstacles[i];
    if (Math.abs(ob.x - subWorldX) > 1200) continue;
    if (ob.kind === 'barrier' && ob.oscAmp > 0) {
      ob.centerY = ob.baseCenterY + Math.sin(time * ob.oscSpeed + ob.phase) * ob.oscAmp;
    } else if (ob.kind === 'mine') {
      ob.y = ob.baseY + Math.sin(time * ob.bobSpeed + ob.phase) * ob.bobAmp;
    }
  }

  for (let i = 0; i < track.crystals.length; i++) {
    const c = track.crystals[i];
    if (c.collected || Math.abs(c.worldX - subWorldX) > 1100) continue;
    c.y = c.baseY + Math.sin(time * 3.1 + c.phase) * 7;
  }

  // Update volcanic vent eruption cycles, pre-eruption warnings & hot embers
  const volcanicSurgeActive =
    state.envEvent.phase === 'active' &&
    state.envEvent.activeProfile &&
    state.envEvent.activeProfile.kind === 'volcanic';

  for (let i = 0; i < track.vents.length; i++) {
    const v = track.vents[i];
    if (Math.abs(v.x - subWorldX) > 1100) continue;
    v.cycleTimer += dt;
    if (volcanicSurgeActive && v.eruptTimer <= 0.15) {
      v.eruptTimer = 0.65;
    }
    if (v.cycleTimer >= 3.6) {
      v.cycleTimer = 0;
      v.eruptTimer = 1.65;
    }
    const sx = v.x - state.worldDistance;
    if (v.eruptTimer <= 0 && v.cycleTimer >= 2.45 && Math.random() < 0.25) {
      particlePool.spawn(
        sx + (Math.random() - 0.5) * 16,
        v.y - 20,
        (Math.random() - 0.5) * 18,
        -75 - Math.random() * 55,
        2.2 + Math.random() * 1.6,
        0.55,
        '255, 196, 86',
        'bubble'
      );
    }
    if (v.eruptTimer > 0) {
      v.eruptTimer = Math.max(0, v.eruptTimer - dt);
      if (Math.random() < (volcanicSurgeActive ? 0.68 : 0.45)) {
        particlePool.spawn(
          sx + (Math.random() - 0.5) * 22,
          v.y - 14,
          (Math.random() - 0.5) * 38,
          (volcanicSurgeActive ? -235 : -190) - Math.random() * 130,
          3 + Math.random() * 3.2,
          0.95,
          Math.random() > 0.4 ? '255, 130, 52' : '255, 200, 110',
          'spark'
        );
      }
    }
  }

  // Checkpoints
  for (let i = 0; i < track.checkpoints.length; i++) {
    const cp = track.checkpoints[i];
    if (!cp.triggered && subWorldX >= cp.worldX) {
      cp.triggered = true;
      state.checkpointsReached += 1;
      state.score += Math.round(250 * levelCfg.scoreMult);
      state.sub.oxygen = Math.min(state.sub.maxOxygen, state.sub.oxygen + 18);
      state.sub.boost = Math.min(100, state.sub.boost + 20);
      audioEngine.playCheckpoint();
      showBanner(`CHECKPOINT ${cp.index}/3 · +${Math.round(250 * levelCfg.scoreMult)} PTS · +15% O2`, '#6cf3ff');
      floatingTextPool.spawn(state.sub.x, state.sub.y - 36, 'CHECKPOINT!', '#6cf3ff');
    }
  }

  // Finish Line
  if (!track.finishLine.triggered && subWorldX >= track.finishLine.worldX) {
    track.finishLine.triggered = true;
    handleLevelVictory(levelCfg);
  }
}

function drawTrackEntities(levelCfg) {
  const { track } = state;
  const viewLeft = state.worldDistance - 160;
  const viewRight = state.worldDistance + GAME_CONFIG.width + 160;
  const distMeters = Math.round(levelCfg.trackLengthPx / GAME_CONFIG.pixelsPerMeter);

  // Underwater Currents (behind obstacles)
  for (let i = 0; i < track.currents.length; i++) {
    const cur = track.currents[i];
    if (cur.x + cur.w < viewLeft || cur.x > viewRight) continue;
    drawCurrentZone(cur, cur.x - state.worldDistance);
  }

  // Volcanic Vents
  for (let i = 0; i < track.vents.length; i++) {
    const v = track.vents[i];
    if (v.x < viewLeft || v.x > viewRight) continue;
    drawVolcanicVent(v, v.x - state.worldDistance);
  }

  // Checkpoints
  for (let i = 0; i < track.checkpoints.length; i++) {
    const cp = track.checkpoints[i];
    if (cp.worldX < viewLeft || cp.worldX > viewRight) continue;
    drawGateArch(cp.worldX - state.worldDistance, `CP ${cp.index}`, cp.triggered, false);
  }

  // Finish Line
  if (track.finishLine.worldX >= viewLeft && track.finishLine.worldX <= viewRight) {
    drawGateArch(
      track.finishLine.worldX - state.worldDistance,
      `FINISH · ${distMeters}m`,
      track.finishLine.triggered,
      true
    );
  }

  // Obstacles
  for (let i = 0; i < track.obstacles.length; i++) {
    const ob = track.obstacles[i];
    if (ob.x < viewLeft || ob.x > viewRight) continue;
    const screenX = ob.x - state.worldDistance;

    if (ob.kind === 'rock') drawObstacleRock(ob, screenX);
    else if (ob.kind === 'barrier') drawEnergyBarrier(ob, screenX);
    else if (ob.kind === 'mine') drawSeaMine(ob, screenX);
  }

  // Emergency Supply Capsules
  if (track.supplyPods) {
    for (let i = 0; i < track.supplyPods.length; i++) {
      const pod = track.supplyPods[i];
      if (pod.collected || pod.worldX < viewLeft || pod.worldX > viewRight) continue;
      drawSupplyPod(pod, pod.worldX - state.worldDistance);
    }
  }

  // Hidden Underwater Discoveries
  if (track.discoveries) {
    for (let i = 0; i < track.discoveries.length; i++) {
      const d = track.discoveries[i];
      if (d.collected || d.worldX < viewLeft || d.worldX > viewRight) continue;
      drawDiscoveryRelic(d, d.worldX - state.worldDistance);
    }
  }

  // Crystals
  for (let i = 0; i < track.crystals.length; i++) {
    const c = track.crystals[i];
    if (c.collected || c.worldX < viewLeft || c.worldX > viewRight) continue;
    drawEnergyCrystal(c.worldX - state.worldDistance, c.y, c.phase);
  }
}

function triggerSonarPulse() {
  if (state.gameState !== GAME_STATES.PLAYING) return;
  if (state.sonar.cooldown > 0) return;

  state.sonar.cooldown = state.sonar.maxCooldown;
  state.sonar.pulseTimer = state.sonar.pulseDuration;
  state.sonar.originWorldX = state.worldDistance + state.sub.x + 14;
  state.sonar.originY = state.sub.y;
  state.sonar.currentRadius = 24;

  progressData.totalScans = (progressData.totalScans || 0) + 1;
  saveProgress(progressData);

  audioEngine.playSonarPing();
  floatingTextPool.spawn(state.sub.x + 16, state.sub.y - 34, 'SONAR PING', '#5ce6ff');
}

function collectDiscoveryRelic(d, levelCfg) {
  if (d.collected) return;
  d.collected = true;
  d.revealed = true;
  state.discoveriesFoundRun += 1;

  const bonusPts = Math.round(220 * levelCfg.scoreMult);
  state.score += bonusPts;
  state.crystalsCollected += 5;
  progressData.crystalBalance += 5;
  progressData.totalCrystals += 5;
  state.sub.oxygen = Math.min(state.sub.maxOxygen, state.sub.oxygen + 10);

  progressData.discoveredRelics[d.id] = true;
  unlockAchievement('SONAR_SCOUT');
  const loggedRelicCount = Object.keys(progressData.discoveredRelics).length;
  if (loggedRelicCount >= 3) {
    unlockAchievement('RELIC_ARCHIVIST');
  }
  if (loggedRelicCount >= KNOWN_DISCOVERY_IDS.size) {
    unlockAchievement('MASTER_EXPLORER');
  }
  if (progressData.totalCrystals >= 25) {
    unlockAchievement('CRYSTAL_HUNTER');
  }
  saveProgress(progressData);

  audioEngine.playDiscovery();
  showBanner(`DISCOVERY: ${d.name.toUpperCase()} · +5 CRYSTALS · +${bonusPts} PTS`, '#ffd166');
  const sx = clamp(d.worldX - state.worldDistance, 70, GAME_CONFIG.width - 70);
  floatingTextPool.spawn(sx, d.y - 26, '+RELIC +5 ◆', '#ffd166');

  for (let p = 0; p < 14; p++) {
    const ang = (p / 14) * Math.PI * 2;
    const spd = 70 + Math.random() * 110;
    particlePool.spawn(
      sx,
      d.y,
      Math.cos(ang) * spd,
      Math.sin(ang) * spd,
      3.4,
      0.7,
      '255, 215, 112',
      'spark'
    );
  }
}

function updateSonarAndDiscoveries(dt, levelCfg) {
  const { sonar, track, sub } = state;
  if (!track) return;

  if (sonar.cooldown > 0) {
    sonar.cooldown = Math.max(0, sonar.cooldown - dt);
  }

  const subWorldX = state.worldDistance + sub.x;
  const subRadius = sub.radius || 20;

  if (sonar.pulseTimer > 0) {
    sonar.pulseTimer = Math.max(0, sonar.pulseTimer - dt);
    const progress = 1 - sonar.pulseTimer / sonar.pulseDuration;
    sonar.currentRadius = lerp(24, sonar.maxRadius, progress);

    // Highlight obstacles swept by the active sonar wave
    for (let i = 0; i < track.obstacles.length; i++) {
      const ob = track.obstacles[i];
      const cx = ob.kind === 'mine' ? ob.x : ob.x + ob.w * 0.5;
      if (Math.abs(cx - sonar.originWorldX) > sonar.maxRadius + 140) continue;
      const cy =
        ob.kind === 'mine'
          ? ob.y
          : ob.kind === 'barrier'
            ? ob.centerY
            : ob.fromTop
              ? ob.h * 0.5
              : ob.y + ob.h * 0.5;
      const dist = Math.hypot(cx - sonar.originWorldX, cy - sonar.originY);
      if (dist <= sonar.currentRadius + 48) {
        ob.sonarGlowTimer = Math.max(ob.sonarGlowTimer || 0, 3.0);
      }
    }

    // Reveal or close-scan hidden discoveries swept by the sonar pulse
    if (track.discoveries) {
      for (let i = 0; i < track.discoveries.length; i++) {
        const d = track.discoveries[i];
        if (d.collected) continue;
        const dist = Math.hypot(d.worldX - sonar.originWorldX, d.y - sonar.originY);
        if (dist <= sonar.currentRadius + 36) {
          if (!d.revealed) {
            d.revealed = true;
            d.glowTimer = 6.0;
            if (unlockAchievement('SONAR_SCOUT')) {
              saveProgress(progressData);
            }
            const sx = clamp(d.worldX - state.worldDistance, 70, GAME_CONFIG.width - 70);
            floatingTextPool.spawn(sx, d.y - 24, `SONAR LOCK: ${d.name}`, '#7cf6ff');
            audioEngine.playTone(1480, 1760, 0.14, 'sine', 0.055, 0);
          } else {
            d.glowTimer = Math.max(d.glowTimer, 4.5);
          }
          if (dist <= 165) {
            collectDiscoveryRelic(d, levelCfg);
          }
        }
      }
    }

    // Reveal or remotely pop Supply Capsules swept by sonar wave
    if (track.supplyPods) {
      for (let i = 0; i < track.supplyPods.length; i++) {
        const pod = track.supplyPods[i];
        if (pod.collected) continue;
        const dist = Math.hypot(pod.worldX - sonar.originWorldX, pod.y - sonar.originY);
        if (dist <= sonar.currentRadius + 36) {
          pod.sonarRevealed = true;
          pod.glowTimer = Math.max(pod.glowTimer, 5.0);
          if (dist <= 240) {
            collectSupplyPod(pod, levelCfg);
          }
        }
      }
    }
  }

  // Decay obstacle sonar echoes
  for (let i = 0; i < track.obstacles.length; i++) {
    const ob = track.obstacles[i];
    if (ob.sonarGlowTimer > 0) {
      ob.sonarGlowTimer = Math.max(0, ob.sonarGlowTimer - dt);
    }
  }

  // Bobbing, proximity glint/reveal, and close-range collection of discoveries
  if (track.discoveries) {
    for (let i = 0; i < track.discoveries.length; i++) {
      const d = track.discoveries[i];
      if (d.collected) continue;
      d.y = d.baseY + Math.sin(state.elapsedTime * 2.4 + d.phase) * 6;
      if (d.glowTimer > 0) {
        d.glowTimer = Math.max(0, d.glowTimer - dt);
      }
      const distToSub = Math.hypot(d.worldX - subWorldX, d.y - sub.y);
      if (!d.revealed && !d.proximityPinged && distToSub <= 175) {
        d.proximityPinged = true;
        audioEngine.playProximityPing();
        const sx = clamp(d.worldX - state.worldDistance, 70, GAME_CONFIG.width - 70);
        floatingTextPool.spawn(sx, d.y - 20, 'PROXIMITY GLINT', '#8cf7ff');
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2;
          particlePool.spawn(sx, d.y, Math.cos(ang) * 40, Math.sin(ang) * 40, 2.2, 0.45, '140, 248, 255', 'spark');
        }
      }
      if (!d.revealed && distToSub <= 130) {
        d.revealed = true;
        d.glowTimer = Math.max(d.glowTimer, 3.0);
      }
      if (distToSub <= d.radius + subRadius + 14) {
        collectDiscoveryRelic(d, levelCfg);
      }
    }
  }

  // Bobbing and physical pickup of Emergency Supply Capsules
  if (track.supplyPods) {
    for (let i = 0; i < track.supplyPods.length; i++) {
      const pod = track.supplyPods[i];
      if (pod.collected) continue;
      pod.y = pod.baseY + Math.sin(state.elapsedTime * 2.1 + pod.phase) * 5;
      if (pod.glowTimer > 0) {
        pod.glowTimer = Math.max(0, pod.glowTimer - dt);
      }
      const distToSub = Math.hypot(pod.worldX - subWorldX, pod.y - sub.y);
      if (distToSub <= pod.radius + subRadius + 14) {
        collectSupplyPod(pod, levelCfg);
      }
    }
  }
}

function collectSupplyPod(pod, levelCfg) {
  if (pod.collected) return;
  pod.collected = true;
  pod.sonarRevealed = true;

  const sub = state.sub;
  const oxyGain = Math.min(22, Math.max(0, Math.round(sub.maxOxygen - sub.oxygen)));
  const hullGain = Math.min(10, Math.max(0, Math.round(sub.maxHull - sub.hull)));
  sub.oxygen = Math.min(sub.maxOxygen, sub.oxygen + 22);
  sub.hull = Math.min(sub.maxHull, sub.hull + 10);
  sub.boost = Math.min(100, sub.boost + 25);

  const bonusScore = Math.round(120 * (levelCfg ? levelCfg.scoreMult : 1));
  state.score += bonusScore;

  audioEngine.playSupplyPod();
  showBanner(`SUPPLY CAPSULE · +${oxyGain} O2 · +${hullGain} HULL · +25 BOOST`, '#6cf5c8');
  const sx = clamp(pod.worldX - state.worldDistance, 70, GAME_CONFIG.width - 70);
  floatingTextPool.spawn(sx, pod.y - 24, '+O2 +HULL +BOOST', '#6cf5c8');

  for (let p = 0; p < 12; p++) {
    const ang = (p / 12) * Math.PI * 2;
    const spd = 65 + Math.random() * 90;
    particlePool.spawn(
      sx,
      pod.y,
      Math.cos(ang) * spd,
      Math.sin(ang) * spd,
      3.0,
      0.6,
      '108, 245, 200',
      'spark'
    );
  }
}

function drawSupplyPod(pod, screenX) {
  const pulse = 0.7 + 0.3 * Math.sin(state.elapsedTime * 4 + pod.phase);
  ctx.save();
  ctx.translate(screenX, pod.y);

  const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
  aura.addColorStop(0, `rgba(108, 245, 200, ${0.42 * pulse})`);
  aura.addColorStop(1, 'rgba(108, 245, 200, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fill();

  // Metallic supply canister body
  ctx.fillStyle = '#174e5e';
  ctx.strokeStyle = '#7bf7d0';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-13, -10, 26, 20, 6);
  ctx.fill();
  ctx.stroke();

  // Emergency cross emblem
  ctx.fillStyle = '#a8ffe4';
  ctx.fillRect(-5, -1.8, 10, 3.6);
  ctx.fillRect(-1.8, -5, 3.6, 10);

  ctx.restore();
}

function drawDiscoveryRelic(d, screenX) {
  const pulse = 0.72 + 0.28 * Math.sin(state.elapsedTime * 4.5 + d.phase);
  const revealed = d.revealed || d.glowTimer > 0;

  ctx.save();
  ctx.translate(screenX, d.y);

  if (!revealed) {
    // Camouflaged silhouette before sonar reveal
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#1b475c';
    ctx.strokeStyle = 'rgba(116, 224, 240, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(130, 232, 248, 0.55)';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 0.5);
    ctx.restore();
    return;
  }

  const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 32);
  aura.addColorStop(0, `rgba(255, 214, 102, ${0.55 * pulse})`);
  aura.addColorStop(0.6, `rgba(92, 230, 255, ${0.24 * pulse})`);
  aura.addColorStop(1, 'rgba(92, 230, 255, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing sonar beacon ring
  ctx.strokeStyle = `rgba(255, 214, 102, ${0.75 * pulse})`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 17 + Math.sin(state.elapsedTime * 5 + d.phase) * 3, 0, Math.PI * 2);
  ctx.stroke();

  // Relic octagon medallion
  ctx.rotate(Math.sin(state.elapsedTime * 1.8 + d.phase) * 0.16);
  ctx.fillStyle = d.alreadyLoggedBefore ? '#5ce6ff' : '#ffd166';
  ctx.strokeStyle = '#fff5cf';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 - Math.PI / 6;
    const px = Math.cos(a) * 11;
    const py = Math.sin(a) * 11;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#092434';
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSonarOverlay() {
  const { sonar, track } = state;
  if (!track) return;

  const viewLeft = state.worldDistance - 120;
  const viewRight = state.worldDistance + GAME_CONFIG.width + 120;

  // Draw bright sonar echo outlines over scanned obstacles (visible even in darkness)
  for (let i = 0; i < track.obstacles.length; i++) {
    const ob = track.obstacles[i];
    if (!ob.sonarGlowTimer || ob.sonarGlowTimer <= 0) continue;
    if (ob.x < viewLeft || ob.x > viewRight) continue;
    const alpha = Math.min(0.88, ob.sonarGlowTimer / 1.4);
    const sx = ob.x - state.worldDistance;

    ctx.save();
    ctx.strokeStyle = `rgba(92, 244, 255, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    if (ob.kind === 'mine') {
      ctx.beginPath();
      ctx.arc(sx, ob.y, ob.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ob.kind === 'rock') {
      ctx.strokeRect(sx + 2, ob.fromTop ? 2 : ob.y, ob.w - 4, ob.h);
    } else if (ob.kind === 'barrier') {
      const topEnd = ob.centerY - ob.gapH / 2;
      const bottomStart = ob.centerY + ob.gapH / 2;
      if (topEnd > 4) ctx.strokeRect(sx, 0, ob.w, topEnd);
      if (bottomStart < GAME_CONFIG.height - 4) {
        ctx.strokeRect(sx, bottomStart, ob.w, GAME_CONFIG.height - bottomStart);
      }
      ctx.strokeStyle = `rgba(120, 242, 194, ${alpha * 0.75})`;
      ctx.beginPath();
      ctx.moveTo(sx + ob.w * 0.5, topEnd + 4);
      ctx.lineTo(sx + ob.w * 0.5, bottomStart - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Highlight revealed uncollected discoveries above the darkness overlay too
  if (track.discoveries) {
    for (let i = 0; i < track.discoveries.length; i++) {
      const d = track.discoveries[i];
      if (d.collected || (!d.revealed && d.glowTimer <= 0)) continue;
      if (d.worldX < viewLeft || d.worldX > viewRight) continue;
      const sx = d.worldX - state.worldDistance;
      const pulse = 0.65 + 0.35 * Math.sin(state.elapsedTime * 6 + d.phase);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 214, 102, ${0.82 * pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, d.y, 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(4, 24, 38, 0.86)';
      ctx.beginPath();
      ctx.roundRect(sx - 66, d.y - 42, 132, 18, 5);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.name.toUpperCase(), sx, d.y - 33);
      ctx.restore();
    }
  }

  // Highlight sonar-spotted Supply Capsules above darkness overlay
  if (track.supplyPods) {
    for (let i = 0; i < track.supplyPods.length; i++) {
      const pod = track.supplyPods[i];
      if (pod.collected || (!pod.sonarRevealed && pod.glowTimer <= 0)) continue;
      if (pod.worldX < viewLeft || pod.worldX > viewRight) continue;
      const sx = pod.worldX - state.worldDistance;
      ctx.save();
      ctx.strokeStyle = 'rgba(108, 245, 200, 0.8)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sx, pod.y, 22, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(4, 24, 38, 0.86)';
      ctx.beginPath();
      ctx.roundRect(sx - 54, pod.y - 40, 108, 17, 5);
      ctx.fill();
      ctx.fillStyle = '#7bf7d0';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SUPPLY CAPSULE', sx, pod.y - 31.5);
      ctx.restore();
    }
  }

  // Expanding active sonar ring
  if (sonar.pulseTimer > 0) {
    const progress = 1 - sonar.pulseTimer / sonar.pulseDuration;
    const alpha = Math.max(0, 1 - progress);
    const originScreenX = sonar.originWorldX - state.worldDistance;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = `rgba(92, 242, 255, ${alpha * 0.85})`;
    ctx.lineWidth = 3.2 - progress * 1.4;
    ctx.beginPath();
    ctx.arc(originScreenX, sonar.originY, sonar.currentRadius, 0, Math.PI * 2);
    ctx.stroke();

    if (sonar.currentRadius > 45) {
      ctx.strokeStyle = `rgba(128, 250, 214, ${alpha * 0.42})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(originScreenX, sonar.originY, sonar.currentRadius * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function updateEnvironmentalEvents(dt, levelCfg) {
  const tierCfg = BIOME_EVENT_PROFILES[levelCfg.id] || BIOME_EVENT_PROFILES[1];
  const env = state.envEvent;
  if (!tierCfg || !tierCfg.events.length) return;

  if (env.phase === 'cooldown') {
    env.cooldown -= dt;
    if (env.cooldown <= 0) {
      const idx = env.eventIndex % tierCfg.events.length;
      env.eventIndex += 1;
      const profile = tierCfg.events[idx];
      env.activeProfile = profile;
      env.phase = 'warning';
      env.duration = tierCfg.warningDuration;
      env.timer = tierCfg.warningDuration;
      env.envelope = 0;

      const isVolcanic = profile.kind === 'volcanic';
      audioEngine.playEventWarning(isVolcanic);
      showBanner(`! WARNING: ${profile.label} (${profile.dirHint})`, isVolcanic ? '#ff9466' : '#ffd166');

      if (isVolcanic && state.track && state.track.vents) {
        const subWorldX = state.worldDistance + state.sub.x;
        for (let i = 0; i < state.track.vents.length; i++) {
          const v = state.track.vents[i];
          if (Math.abs(v.x - subWorldX) <= 1100) {
            v.cycleTimer = Math.max(v.cycleTimer, 2.5);
          }
        }
      }
    }
  } else if (env.phase === 'warning') {
    env.timer -= dt;
    if (env.timer <= 0) {
      const profile = env.activeProfile;
      const isVolcanic = profile && profile.kind === 'volcanic';
      env.phase = 'active';
      env.duration = tierCfg.activeDuration;
      env.timer = tierCfg.activeDuration;
      env.envelope = 0;

      audioEngine.playEventSurge(isVolcanic);
      if (profile) {
        showBanner(`SURGE ACTIVE: ${profile.label} · ${profile.dirHint}`, profile.color);
      }

      if (isVolcanic && state.track && state.track.vents) {
        const subWorldX = state.worldDistance + state.sub.x;
        for (let i = 0; i < state.track.vents.length; i++) {
          const v = state.track.vents[i];
          if (Math.abs(v.x - subWorldX) <= 1100) {
            v.eruptTimer = Math.max(v.eruptTimer, 2.2);
          }
        }
      }
    }
  } else if (env.phase === 'active') {
    env.timer -= dt;
    const elapsed = env.duration - Math.max(0, env.timer);
    const rampIn = clamp(elapsed / 0.45, 0, 1);
    const rampOut = clamp(env.timer / 0.45, 0, 1);
    env.envelope = Math.min(rampIn, rampOut);

    const profile = env.activeProfile;
    if (profile && env.envelope > 0.15 && Math.random() < 0.35) {
      if (profile.kind === 'volcanic') {
        particlePool.spawn(
          Math.random() * GAME_CONFIG.width,
          GAME_CONFIG.height - 22,
          (Math.random() - 0.5) * 35,
          -140 - Math.random() * 110,
          2.6 + Math.random() * 2.2,
          0.9,
          '255, 138, 62',
          'spark'
        );
      } else {
        const spawnX = profile.forceX >= 0 ? -10 : GAME_CONFIG.width + 10;
        particlePool.spawn(
          spawnX,
          70 + Math.random() * 380,
          profile.forceX * 2.4 + (profile.forceX >= 0 ? 110 : -110),
          profile.forceY * 0.75,
          2.0 + Math.random() * 1.6,
          0.85,
          levelCfg.id === 3 ? '255, 185, 110' : '125, 240, 255',
          'bubble'
        );
      }
    }

    if (env.timer <= 0) {
      env.phase = 'cooldown';
      env.activeProfile = null;
      env.timer = 0;
      env.duration = 0;
      env.envelope = 0;
      const frac = ((env.eventIndex * 0.37) % 1);
      env.cooldown = lerp(tierCfg.intervalMin, tierCfg.intervalMax, frac);
    }
  }
}

function drawEnvironmentalEventEffects() {
  const env = state.envEvent;
  const prof = env.activeProfile;
  if (!prof || (env.phase !== 'warning' && env.phase !== 'active')) return;

  ctx.save();
  if (env.phase === 'warning') {
    const pulse = 0.28 + 0.25 * Math.sin(state.elapsedTime * 11);
    ctx.strokeStyle = prof.kind === 'volcanic'
      ? `rgba(255, 110, 62, ${pulse})`
      : `rgba(96, 232, 255, ${pulse})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, GAME_CONFIG.width - 8, GAME_CONFIG.height - 8);
    ctx.restore();
    return;
  }

  const amp = env.envelope;
  if (prof.kind === 'volcanic') {
    const heatGrad = ctx.createLinearGradient(0, GAME_CONFIG.height - 170, 0, GAME_CONFIG.height);
    heatGrad.addColorStop(0, 'rgba(255, 92, 36, 0)');
    heatGrad.addColorStop(1, `rgba(255, 96, 38, ${0.26 * amp})`);
    ctx.fillStyle = heatGrad;
    ctx.fillRect(0, GAME_CONFIG.height - 170, GAME_CONFIG.width, 170);
  } else {
    ctx.strokeStyle = `rgba(130, 242, 255, ${0.28 * amp})`;
    ctx.lineWidth = 1.6;
    const vx = prof.forceX >= 0 ? 1 : -1;
    const vy = clamp(prof.forceY / 160, -0.7, 0.7);
    const scroll = (state.elapsedTime * 220 * vx) % 140;
    for (let row = 0; row < 5; row++) {
      const baseY = 95 + row * 82;
      for (let col = -1; col < 8; col++) {
        const sx = col * 140 + scroll + (row % 2) * 55;
        const len = 36;
        ctx.beginPath();
        ctx.moveTo(sx, baseY);
        ctx.lineTo(sx + vx * len, baseY + vy * len);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawCurrentZone(cur, screenX) {
  ctx.save();
  ctx.fillStyle = cur.dirY < 0 ? 'rgba(255, 138, 66, 0.10)' : 'rgba(82, 224, 245, 0.10)';
  ctx.strokeStyle = cur.dirY < 0 ? 'rgba(255, 152, 82, 0.32)' : 'rgba(102, 232, 250, 0.30)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(screenX, cur.y, cur.w, cur.h, 12);
  ctx.fill();
  ctx.stroke();

  // Animated flow chevrons indicating push direction
  ctx.strokeStyle = cur.dirY < 0 ? 'rgba(255, 180, 110, 0.45)' : 'rgba(130, 245, 255, 0.45)';
  ctx.lineWidth = 2;
  const phase = (state.elapsedTime * 55) % 34;
  for (let cx = screenX + 26; cx < screenX + cur.w - 20; cx += 48) {
    const cy = cur.dirY < 0 ? cur.y + cur.h - 18 - phase : cur.y + 18 + phase;
    if (cy < cur.y + 12 || cy > cur.y + cur.h - 12) continue;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - cur.dirY * 6);
    ctx.lineTo(cx, cy + cur.dirY * 4);
    ctx.lineTo(cx + 8, cy - cur.dirY * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVolcanicVent(v, screenX) {
  ctx.save();
  const volcanicSurgeActive =
    state.envEvent.phase === 'active' &&
    state.envEvent.activeProfile &&
    state.envEvent.activeProfile.kind === 'volcanic';
  const erupting = v.eruptTimer > 0;
  const priming = !erupting && v.cycleTimer >= 2.45;
  const effectiveTopY = volcanicSurgeActive ? Math.max(90, v.plumeTopY - 35) : v.plumeTopY;

  // Vent cone
  ctx.fillStyle = '#2d110d';
  ctx.strokeStyle = priming ? '#ff9d47' : '#c44d2b';
  ctx.lineWidth = priming ? 2.4 : 2;
  ctx.beginPath();
  ctx.moveTo(screenX - v.width * 0.55, v.y + 20);
  ctx.lineTo(screenX - 16, v.y - 22);
  ctx.lineTo(screenX + 16, v.y - 22);
  ctx.lineTo(screenX + v.width * 0.55, v.y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing magma mouth
  const warnPulse = 0.55 + 0.45 * Math.sin(state.elapsedTime * 16);
  ctx.fillStyle = erupting ? '#ffae42' : priming ? `rgba(255, 194, 72, ${warnPulse})` : '#d64522';
  ctx.beginPath();
  ctx.ellipse(screenX, v.y - 22, priming ? 16 : 14, priming ? 5.5 : 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (priming) {
    // Pre-eruption warning column preview
    ctx.strokeStyle = `rgba(255, 174, 76, ${0.42 * warnPulse})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(screenX - 14, v.y - 24);
    ctx.lineTo(screenX - 14, effectiveTopY);
    ctx.moveTo(screenX + 14, v.y - 24);
    ctx.lineTo(screenX + 14, effectiveTopY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = `rgba(255, 206, 102, ${0.7 + 0.3 * warnPulse})`;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▲', screenX, v.y - 38);
  }

  if (erupting) {
    const plumeGrad = ctx.createLinearGradient(screenX, v.y - 22, screenX, effectiveTopY);
    plumeGrad.addColorStop(0, volcanicSurgeActive ? 'rgba(255, 148, 56, 0.62)' : 'rgba(255, 128, 42, 0.45)');
    plumeGrad.addColorStop(1, 'rgba(255, 92, 32, 0)');
    ctx.fillStyle = plumeGrad;
    ctx.fillRect(screenX - (volcanicSurgeActive ? 22 : 18), effectiveTopY, volcanicSurgeActive ? 44 : 36, v.y - 22 - effectiveTopY);
  }
  ctx.restore();
}

function drawGateArch(screenX, label, active, isFinish) {
  const { height } = GAME_CONFIG;
  const color = isFinish ? '#ffd166' : active ? '#5ff5b0' : '#4ee2f5';
  const pulse = 0.65 + 0.35 * Math.sin(state.elapsedTime * 5);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beamGrad = ctx.createLinearGradient(screenX - 18, 0, screenX + 18, 0);
  beamGrad.addColorStop(0, 'rgba(0,0,0,0)');
  beamGrad.addColorStop(0.5, isFinish ? `rgba(255, 209, 102, ${0.35 * pulse})` : `rgba(82, 232, 250, ${0.28 * pulse})`);
  beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(screenX - 18, 36, 36, height - 86);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = isFinish ? 3.5 : 2.5;
  ctx.setLineDash(isFinish ? [10, 6] : [6, 8]);
  ctx.beginPath();
  ctx.moveTo(screenX, 42);
  ctx.lineTo(screenX, height - 54);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(6, 30, 46, 0.88)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(screenX - 58, 24, 116, 24, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, screenX, 36);
  ctx.restore();
}

function drawObstacleRock(ob, screenX) {
  ctx.save();
  const x = screenX;
  const y = ob.y;
  const w = ob.w;
  const h = ob.h;

  ctx.beginPath();
  if (ob.fromTop) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w * 0.88, h * 0.65);
    ctx.lineTo(x + w * 0.56, h);
    ctx.lineTo(x + w * 0.25, h * 0.86);
    ctx.lineTo(x + w * 0.08, h * 0.48);
  } else {
    ctx.moveTo(x, GAME_CONFIG.height);
    ctx.lineTo(x + w, GAME_CONFIG.height);
    ctx.lineTo(x + w * 0.9, y + h * 0.35);
    ctx.lineTo(x + w * 0.54, y);
    ctx.lineTo(x + w * 0.22, y + h * 0.16);
    ctx.lineTo(x + w * 0.07, y + h * 0.52);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  if (ob.volcanic) {
    grad.addColorStop(0, '#4f2018');
    grad.addColorStop(0.6, '#2b100e');
    grad.addColorStop(1, '#140606');
  } else {
    grad.addColorStop(0, '#184b61');
    grad.addColorStop(0.6, '#0d2e40');
    grad.addColorStop(1, '#061a26');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = ob.volcanic ? '#c4532d' : '#388aa3';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ob.fromTop ? x + w * 0.56 : x + w * 0.54, ob.fromTop ? h - 8 : y + 8, 3, 0, Math.PI * 2);
  ctx.fillStyle = ob.volcanic ? 'rgba(255, 130, 62, 0.78)' : 'rgba(110, 232, 245, 0.65)';
  ctx.fill();
  ctx.restore();
}

function drawEnergyBarrier(ob, screenX) {
  const topEnd = ob.centerY - ob.gapH / 2;
  const bottomStart = ob.centerY + ob.gapH / 2;
  const pulse = 0.7 + 0.3 * Math.sin(state.elapsedTime * 7 + ob.phase);

  ctx.save();
  const drawSegment = (y1, y2) => {
    if (y2 <= y1) return;
    ctx.fillStyle = '#14384a';
    ctx.fillRect(screenX, y1, ob.w, y2 - y1);
    ctx.fillStyle = `rgba(255, 92, 92, ${0.75 * pulse})`;
    ctx.fillRect(screenX + ob.w * 0.32, y1, ob.w * 0.36, y2 - y1);
    ctx.strokeStyle = '#ff8a80';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(screenX, y1, ob.w, y2 - y1);
  };
  drawSegment(0, topEnd);
  drawSegment(bottomStart, GAME_CONFIG.height);

  ctx.fillStyle = '#ff6b6b';
  ctx.beginPath();
  ctx.arc(screenX + ob.w / 2, topEnd, 5, 0, Math.PI * 2);
  ctx.arc(screenX + ob.w / 2, bottomStart, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeaMine(ob, screenX) {
  const pulse = 0.6 + 0.4 * Math.sin(state.elapsedTime * 5.5 + ob.phase);
  ctx.save();
  ctx.strokeStyle = 'rgba(92, 165, 186, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(screenX, ob.y + ob.radius);
  ctx.lineTo(screenX, GAME_CONFIG.height);
  ctx.stroke();

  ctx.strokeStyle = '#608899';
  ctx.lineWidth = 2.6;
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2 + state.elapsedTime * 0.4;
    ctx.beginPath();
    ctx.moveTo(screenX + Math.cos(ang) * (ob.radius - 3), ob.y + Math.sin(ang) * (ob.radius - 3));
    ctx.lineTo(screenX + Math.cos(ang) * (ob.radius + 7), ob.y + Math.sin(ang) * (ob.radius + 7));
    ctx.stroke();
  }

  const grad = ctx.createRadialGradient(screenX - 5, ob.y - 5, 2, screenX, ob.y, ob.radius);
  grad.addColorStop(0, '#446878');
  grad.addColorStop(1, '#132733');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(screenX, ob.y, ob.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255, 86, 86, ${pulse})`;
  ctx.beginPath();
  ctx.arc(screenX, ob.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnergyCrystal(screenX, y, phase) {
  const pulse = 0.8 + 0.2 * Math.sin(state.elapsedTime * 4 + phase);

  ctx.save();
  ctx.translate(screenX, y);
  ctx.rotate(Math.sin(state.elapsedTime * 2 + phase) * 0.14);

  const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
  aura.addColorStop(0, `rgba(104, 248, 255, ${0.42 * pulse})`);
  aura.addColorStop(1, 'rgba(104, 248, 255, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(9, 0);
  ctx.lineTo(0, 14);
  ctx.lineTo(-9, 0);
  ctx.closePath();

  const shardGrad = ctx.createLinearGradient(-8, -12, 8, 12);
  shardGrad.addColorStop(0, '#b5fcff');
  shardGrad.addColorStop(0.5, '#3be2f2');
  shardGrad.addColorStop(1, '#1298b5');
  ctx.fillStyle = shardGrad;
  ctx.fill();

  ctx.strokeStyle = '#e6feff';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// 9. Collision Detection
// ============================================================================

function circleIntersectsRect(cx, cy, radius, rx, ry, rw, rh) {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}

function circleIntersectsCircle(x1, y1, r1, x2, y2, r2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const sumR = r1 + r2;
  return dx * dx + dy * dy <= sumR * sumR;
}

function checkCollisions(levelCfg) {
  const sub = state.sub;
  const cosP = Math.cos(sub.pitch);
  const sinP = Math.sin(sub.pitch);

  const hitCircles = [
    { x: sub.x + cosP * 24, y: sub.y + sinP * 24, r: 9.5 },
    { x: sub.x, y: sub.y, r: 13.5 },
    { x: sub.x - cosP * 22, y: sub.y - sinP * 22, r: 9.5 },
  ];

  // Crystal pickups
  for (let i = 0; i < state.track.crystals.length; i++) {
    const c = state.track.crystals[i];
    if (c.collected) continue;
    const screenX = c.worldX - state.worldDistance;
    if (screenX < 100 || screenX > 360) continue;

    for (let h = 0; h < hitCircles.length; h++) {
      const hc = hitCircles[h];
      if (circleIntersectsCircle(hc.x, hc.y, hc.r + 5, screenX, c.y, c.radius)) {
        c.collected = true;
        state.crystalsCollected += 1;
        const pts = Math.round(100 * levelCfg.scoreMult);
        state.score += pts;
        sub.boost = Math.min(100, sub.boost + 18);
        sub.oxygen = Math.min(sub.maxOxygen, sub.oxygen + 10);
        audioEngine.playCrystal();
        floatingTextPool.spawn(screenX, c.y - 16, `+${pts} CRYSTAL`, '#7af7ff');

        // Persist cumulative crystal count & unified crystal balance
        progressData.totalCrystals += 1;
        progressData.crystalBalance += 1;
        if (progressData.totalCrystals >= 25) {
          unlockAchievement('CRYSTAL_HUNTER');
        }
        saveProgress(progressData);

        for (let p = 0; p < 10; p++) {
          const ang = (p / 10) * Math.PI * 2;
          particlePool.spawn(
            screenX,
            c.y,
            Math.cos(ang) * (50 + Math.random() * 60),
            Math.sin(ang) * (50 + Math.random() * 60),
            2.6,
            0.45,
            '115, 250, 255',
            'spark'
          );
        }
        break;
      }
    }
  }

  if (sub.invulnTimer > 0) return;

  for (let i = 0; i < state.track.obstacles.length; i++) {
    const ob = state.track.obstacles[i];
    const screenX = ob.x - state.worldDistance;
    if (screenX < 80 || screenX > 360) continue;

    let hit = false;
    if (ob.kind === 'rock') {
      const padX = ob.w * 0.14;
      const padH = 10;
      const rx = screenX + padX;
      const rw = ob.w - padX * 2;
      const ry = ob.fromTop ? 0 : ob.y + padH;
      const rh = Math.max(10, ob.h - padH);

      for (let h = 0; h < hitCircles.length; h++) {
        if (circleIntersectsRect(hitCircles[h].x, hitCircles[h].y, hitCircles[h].r, rx, ry, rw, rh)) {
          hit = true;
          break;
        }
      }
    } else if (ob.kind === 'barrier') {
      const topEnd = ob.centerY - ob.gapH / 2;
      const bottomStart = ob.centerY + ob.gapH / 2;
      for (let h = 0; h < hitCircles.length; h++) {
        const hc = hitCircles[h];
        if (
          circleIntersectsRect(hc.x, hc.y, hc.r, screenX, 0, ob.w, topEnd) ||
          circleIntersectsRect(hc.x, hc.y, hc.r, screenX, bottomStart, ob.w, GAME_CONFIG.height - bottomStart)
        ) {
          hit = true;
          break;
        }
      }
    } else if (ob.kind === 'mine') {
      for (let h = 0; h < hitCircles.length; h++) {
        if (circleIntersectsCircle(hitCircles[h].x, hitCircles[h].y, hitCircles[h].r, screenX, ob.y, ob.radius)) {
          hit = true;
          break;
        }
      }
    }

    if (hit) {
      applyCollisionDamage(ob);
      break;
    }
  }
}

function applyCollisionDamage(ob) {
  const sub = state.sub;
  const stats = sub.stats || computeSubmarineStats();
  const speedRatio = clamp(sub.vx / 350, 0.5, 1.2);
  const rawDamage = ob.kind === 'mine' ? 28 : 16 + 8 * speedRatio;
  const damage = Math.max(4, Math.round(rawDamage * stats.damageMult));

  sub.hull = Math.max(0, sub.hull - damage);
  sub.invulnTimer = stats.invulnDuration;
  const slowFactor = lerp(0.55, 0.85, stats.knockbackResist);
  sub.vx = Math.max(85, sub.vx * slowFactor);

  const kbScale = 1 - stats.knockbackResist * 0.6;
  if (ob.kind === 'rock') sub.vy = (ob.fromTop ? 150 : -150) * kbScale;
  else if (ob.kind === 'barrier') sub.vy = (sub.y < ob.centerY ? 140 : -140) * kbScale;
  else sub.vy = (sub.y < ob.y ? -150 : 150) * kbScale;

  state.shakeTimer = 0.32 * kbScale;
  state.flashAlpha = 0.35;
  audioEngine.playCollision();
  floatingTextPool.spawn(sub.x, sub.y - 28, `HULL -${damage}`, '#ff8a80');

  for (let p = 0; p < 14; p++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 60 + Math.random() * 110;
    particlePool.spawn(
      sub.x + 10,
      sub.y,
      Math.cos(ang) * spd,
      Math.sin(ang) * spd,
      2.8,
      0.5,
      p % 2 === 0 ? '255, 130, 100' : '255, 220, 120',
      'spark'
    );
  }
}

// ============================================================================
// 10. Pooled Particles, Ambient Effects & Creatures
// ============================================================================

function createParticlePool(capacity) {
  const items = new Array(capacity);
  for (let i = 0; i < capacity; i++) {
    items[i] = { active: false, x: 0, y: 0, vx: 0, vy: 0, radius: 2, life: 0, maxLife: 1, color: '255,255,255', kind: 'bubble' };
  }
  return {
    spawn(x, y, vx, vy, radius, maxLife, color, kind) {
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        if (!p.active) {
          p.active = true;
          p.x = x;
          p.y = y;
          p.vx = vx;
          p.vy = vy;
          p.radius = radius;
          p.life = maxLife;
          p.maxLife = maxLife;
          p.color = color;
          p.kind = kind;
          return;
        }
      }
    },
    update(dt) {
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    },
    draw() {
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        if (!p.active) continue;
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        if (p.kind === 'bubble') {
          ctx.strokeStyle = `rgba(${p.color}, ${alpha * 0.75})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${p.color}, ${alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    clear() {
      for (let i = 0; i < items.length; i++) items[i].active = false;
    },
  };
}

function createFloatingTextPool(capacity) {
  const items = new Array(capacity);
  for (let i = 0; i < capacity; i++) {
    items[i] = { active: false, x: 0, y: 0, text: '', color: '#fff', life: 0, maxLife: 1 };
  }
  return {
    spawn(x, y, text, color) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item.active) {
          item.active = true;
          item.x = x;
          item.y = y;
          item.text = text;
          item.color = color;
          item.life = 1.15;
          item.maxLife = 1.15;
          return;
        }
      }
    },
    update(dt) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item.active) continue;
        item.life -= dt;
        item.y -= 28 * dt;
        if (item.life <= 0) item.active = false;
      }
    },
    draw() {
      ctx.save();
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item.active) continue;
        ctx.globalAlpha = clamp(item.life / item.maxLife, 0, 1);
        ctx.fillStyle = item.color;
        ctx.fillText(item.text, item.x, item.y);
      }
      ctx.restore();
    },
    clear() {
      for (let i = 0; i < items.length; i++) items[i].active = false;
    },
  };
}

function createAmbientEffects() {
  const rng = createRng(56202);
  const { width, height } = GAME_CONFIG;

  const bubbles = [];
  for (let i = 0; i < 42; i++) {
    const radius = randRange(rng, 2.2, 9.5);
    bubbles.push({
      x: randRange(rng, 0, width),
      y: randRange(rng, 0, height),
      radius,
      speedY: randRange(rng, 22, 50) + radius * 1.5,
      driftFactor: randRange(rng, 0.25, 0.55),
      wobbleAmp: randRange(rng, 5, 16),
      wobbleFreq: randRange(rng, 1.4, 2.9),
      phase: randRange(rng, 0, Math.PI * 2),
      alpha: randRange(rng, 0.24, 0.62),
    });
  }

  const particles = [];
  for (let i = 0; i < 64; i++) {
    const isBio = i < 20;
    particles.push({
      x: randRange(rng, 0, width),
      y: randRange(rng, 20, height - 30),
      radius: isBio ? randRange(rng, 1.8, 3.4) : randRange(rng, 0.8, 2.0),
      speedFactor: randRange(rng, 0.2, 0.65),
      speedY: randRange(rng, -12, 6),
      phase: randRange(rng, 0, Math.PI * 2),
      pulseSpeed: randRange(rng, 1.5, 3.4),
      alpha: isBio ? randRange(rng, 0.42, 0.85) : randRange(rng, 0.14, 0.38),
      glow: isBio,
    });
  }

  const lightRays = [
    { x: 110, topWidth: 55, bottomWidth: 150, tilt: 95, alpha: 0.11, speed: 0.55, phase: 0.2 },
    { x: 270, topWidth: 85, bottomWidth: 210, tilt: 120, alpha: 0.14, speed: 0.42, phase: 1.5 },
    { x: 470, topWidth: 65, bottomWidth: 175, tilt: 105, alpha: 0.09, speed: 0.62, phase: 2.9 },
    { x: 640, topWidth: 95, bottomWidth: 230, tilt: 130, alpha: 0.13, speed: 0.48, phase: 4.1 },
    { x: 830, topWidth: 60, bottomWidth: 165, tilt: 110, alpha: 0.1, speed: 0.58, phase: 5.3 },
  ];

  const jellyfish = [];
  const jellyPalettes = [
    { bell: '120, 240, 255', core: '215, 255, 255' },
    { bell: '220, 130, 255', core: '255, 215, 255' },
    { bell: '110, 245, 200', core: '210, 255, 235' },
  ];
  for (let i = 0; i < 7; i++) {
    const pal = jellyPalettes[i % jellyPalettes.length];
    jellyfish.push({
      x: randRange(rng, 60, width + 220),
      y: randRange(rng, 85, 370),
      scale: randRange(rng, 0.55, 1.05),
      phase: randRange(rng, 0, Math.PI * 2),
      speedFactor: randRange(rng, 0.26, 0.45),
      pal,
    });
  }

  const fishSchools = [
    { x: 340, y: 155, count: 6, speed: 52, phase: 0.4, bodyColor: '#ff965a', stripeColor: '#ffd97d' },
    { x: 740, y: 295, count: 5, speed: 44, phase: 2.3, bodyColor: '#45d9e8', stripeColor: '#ffe078' },
  ];

  return { bubbles, particles, lightRays, jellyfish, fishSchools };
}

function updateAmbientEffects(dt, scrollSpeed, levelCfg) {
  const { width, height } = GAME_CONFIG;
  const emberMode = levelCfg.palette.emberMode;

  for (let i = 0; i < ambient.bubbles.length; i++) {
    const b = ambient.bubbles[i];
    b.y -= b.speedY * dt;
    b.x -= scrollSpeed * b.driftFactor * dt;
    if (b.y < -b.radius * 2) {
      b.y = height + b.radius * 2;
      b.x = (b.x + width * 0.65) % width;
    }
    if (b.x < -b.radius * 3) b.x += width + b.radius * 4;
  }

  for (let i = 0; i < ambient.particles.length; i++) {
    const p = ambient.particles[i];
    p.x -= scrollSpeed * p.speedFactor * dt;
    const verticalDrift = emberMode ? -24 : p.speedY;
    p.y += (verticalDrift + Math.sin(state.elapsedTime * 1.4 + p.phase) * 7) * dt;
    if (p.x < -10) p.x += width + 20;
    if (p.y < 15) p.y = height - 35;
    if (p.y > height - 25) p.y = 20;
  }

  const jellyCount = levelCfg.palette.jellyfishCount;
  for (let i = 0; i < jellyCount; i++) {
    const j = ambient.jellyfish[i];
    j.x -= scrollSpeed * j.speedFactor * dt;
    j.y += Math.sin(state.elapsedTime * 1.6 + j.phase) * 14 * dt;
    if (j.x < -70) {
      j.x = width + 70;
      j.y = 95 + ((j.y + 130) % 260);
    }
  }

  for (let i = 0; i < ambient.fishSchools.length; i++) {
    const school = ambient.fishSchools[i];
    school.x -= (scrollSpeed * 0.42 + school.speed) * dt;
    if (school.x < -140) school.x = width + 140;
  }
}

function drawCreatures(levelCfg) {
  const time = state.elapsedTime;
  const pal = levelCfg.palette;

  // Tropical reef fish (prominent in Level 1)
  if (pal.tropicalFish) {
    for (let s = 0; s < ambient.fishSchools.length; s++) {
      const school = ambient.fishSchools[s];
      for (let f = 0; f < school.count; f++) {
        const fx = school.x + f * 18 + Math.sin(time * 2 + f) * 4;
        const fy = school.y + Math.sin(time * 2.5 + school.phase + f * 0.8) * 10 + (f % 3) * 8;
        ctx.fillStyle = school.bodyColor;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 7, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = school.stripeColor;
        ctx.beginPath();
        ctx.moveTo(fx + 6, fy);
        ctx.lineTo(fx + 11, fy - 3.5);
        ctx.lineTo(fx + 11, fy + 3.5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Bioluminescent Jellyfish
  for (let i = 0; i < pal.jellyfishCount; i++) {
    const j = ambient.jellyfish[i];
    const pulse = Math.sin(time * 2.6 + j.phase);
    const bellW = (18 + pulse * 2.4) * j.scale;
    const bellH = (14 - pulse * 1.8) * j.scale;
    const glowAlpha = clamp(0.32 * pal.bioGlow, 0.25, 0.72);

    ctx.save();
    ctx.translate(j.x, j.y);

    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, bellW * 2.1);
    aura.addColorStop(0, `rgba(${j.pal.bell}, ${glowAlpha * 0.45})`);
    aura.addColorStop(1, `rgba(${j.pal.bell}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, bellW * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${j.pal.bell}, ${glowAlpha * 0.75})`;
    ctx.lineWidth = 1.4 * j.scale;
    for (let t = -2; t <= 2; t++) {
      const tx = t * 4.5 * j.scale;
      const wave = Math.sin(time * 3.2 + j.phase + t) * 5 * j.scale;
      ctx.beginPath();
      ctx.moveTo(tx, 2);
      ctx.quadraticCurveTo(tx + wave, 14 * j.scale, tx - wave * 0.6, 26 * j.scale);
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(${j.pal.bell}, ${glowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, bellW, bellH, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(${j.pal.core}, ${glowAlpha * 0.9})`;
    ctx.beginPath();
    ctx.ellipse(0, -bellH * 0.35, bellW * 0.42, bellH * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBubbles(levelCfg) {
  const isVolcanic = levelCfg.palette.emberMode;
  for (let i = 0; i < ambient.bubbles.length; i++) {
    const b = ambient.bubbles[i];
    const bx = b.x + Math.sin(state.elapsedTime * b.wobbleFreq + b.phase) * b.wobbleAmp;
    const by = b.y;

    ctx.beginPath();
    ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
    ctx.fillStyle = isVolcanic
      ? `rgba(255, 195, 150, ${b.alpha * 0.14})`
      : `rgba(145, 232, 248, ${b.alpha * 0.16})`;
    ctx.fill();
    ctx.lineWidth = b.radius > 6 ? 1.2 : 1;
    ctx.strokeStyle = isVolcanic
      ? `rgba(255, 210, 175, ${b.alpha * 0.62})`
      : `rgba(185, 245, 255, ${b.alpha * 0.7})`;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx - b.radius * 0.32, by - b.radius * 0.32, Math.max(1, b.radius * 0.24), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 248, 240, ${b.alpha * 0.85})`;
    ctx.fill();
  }
}

function drawAmbientParticles(levelCfg) {
  const pal = levelCfg.palette;
  for (let i = 0; i < ambient.particles.length; i++) {
    const p = ambient.particles[i];
    const pulse = p.glow ? 0.55 + 0.45 * Math.sin(state.elapsedTime * p.pulseSpeed + p.phase) : 1;
    const alpha = clamp(p.alpha * pulse * (p.glow ? pal.bioGlow : 1), 0, 0.95);

    let colorRgb;
    if (pal.emberMode) {
      colorRgb = p.glow ? (i % 2 === 0 ? '255, 125, 48' : '255, 78, 52') : '255, 188, 130';
    } else {
      colorRgb = p.glow ? (i % 3 === 0 ? '255, 214, 112' : '102, 245, 255') : '175, 230, 245';
    }

    if (p.glow) {
      const glowRadius = p.radius * 4;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
      grad.addColorStop(0, `rgba(${colorRgb}, ${alpha})`);
      grad.addColorStop(0.35, `rgba(${colorRgb}, ${alpha * 0.45})`);
      grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(${colorRgb}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================================
// 11. Submarine & HUD Rendering
// ============================================================================

function drawSubmarineHeadlights(targetCtx, sub, levelCfg, custom = progressData.customization) {
  const headOpt =
    CUSTOMIZATION_OPTIONS.headlightColor[custom.headlightColor] ||
    CUSTOMIZATION_OPTIONS.headlightColor.cyan;

  targetCtx.save();
  targetCtx.translate(sub.x, sub.y);
  targetCtx.rotate(sub.pitch);
  targetCtx.globalCompositeOperation = 'screen';

  const coneLen = sub.boosting ? 285 : levelCfg && levelCfg.id === 2 ? 270 : 215;
  const strength = levelCfg && levelCfg.id === 2 ? 0.52 : 0.36;
  const grad = targetCtx.createLinearGradient(28, 0, 28 + coneLen, 0);
  grad.addColorStop(0, `rgba(${headOpt.rgb}, ${strength})`);
  grad.addColorStop(0.45, `rgba(${headOpt.rgb}, ${strength * 0.38})`);
  grad.addColorStop(1, `rgba(${headOpt.rgb}, 0)`);

  targetCtx.beginPath();
  targetCtx.moveTo(28, -4);
  targetCtx.lineTo(28 + coneLen, -68);
  targetCtx.lineTo(28 + coneLen, 72);
  targetCtx.lineTo(28, 6);
  targetCtx.closePath();
  targetCtx.fillStyle = grad;
  targetCtx.fill();
  targetCtx.restore();
}

function drawSubmarine(
  targetCtx,
  sub,
  modelId = progressData.selectedSubmarine,
  custom = progressData.customization
) {
  const isInvulnBlink = sub.invulnTimer > 0 && Math.floor(sub.invulnTimer * 18) % 2 === 0;

  const bodyPal = CUSTOMIZATION_OPTIONS.bodyColor[custom.bodyColor] || CUSTOMIZATION_OPTIONS.bodyColor.teal;
  const headPal = CUSTOMIZATION_OPTIONS.headlightColor[custom.headlightColor] || CUSTOMIZATION_OPTIONS.headlightColor.cyan;
  const glowPal = CUSTOMIZATION_OPTIONS.glowEffect[custom.glowEffect] || CUSTOMIZATION_OPTIONS.glowEffect.subtle;
  const propStyle = custom.propellerStyle || 'classic';
  const detailStyle = custom.exteriorDetail || 'stripe';

  targetCtx.save();
  if (isInvulnBlink) {
    targetCtx.globalAlpha = 0.42;
  }
  targetCtx.translate(sub.x, sub.y);
  targetCtx.rotate(sub.pitch);

  // Optional exterior glow aura
  if (glowPal.rgb) {
    const pulse = 0.72 + 0.28 * Math.sin(state.elapsedTime * 4);
    const aura = targetCtx.createRadialGradient(0, 0, 12, 0, 0, 56);
    aura.addColorStop(0, `rgba(${glowPal.rgb}, ${0.32 * pulse})`);
    aura.addColorStop(1, `rgba(${glowPal.rgb}, 0)`);
    targetCtx.fillStyle = aura;
    targetCtx.beginPath();
    targetCtx.ellipse(0, 0, 56, 32, 0, 0, Math.PI * 2);
    targetCtx.fill();
  }

  // Boost plasma thruster plume
  if (sub.boosting) {
    const flameLen = 22 + Math.sin(state.elapsedTime * 45) * 6;
    const plumeGrad = targetCtx.createLinearGradient(-38, 0, -38 - flameLen, 0);
    plumeGrad.addColorStop(0, 'rgba(160, 255, 255, 0.95)');
    plumeGrad.addColorStop(0.5, 'rgba(46, 212, 240, 0.65)');
    plumeGrad.addColorStop(1, 'rgba(20, 140, 200, 0)');
    targetCtx.fillStyle = plumeGrad;
    targetCtx.beginPath();
    targetCtx.moveTo(-36, -6);
    targetCtx.lineTo(-36 - flameLen, 0);
    targetCtx.lineTo(-36, 6);
    targetCtx.closePath();
    targetCtx.fill();
  }

  // Propeller appearance (3 customizable styles)
  const propX = modelId === 'runner' ? -43 : modelId === 'titan' ? -41 : -40;
  const bladeSpan = Math.sin(sub.propellerPhase) * 11;
  if (propStyle === 'turbine') {
    targetCtx.strokeStyle = '#7ef7ff';
    targetCtx.lineWidth = 2.6;
    targetCtx.lineCap = 'round';
    for (let b = -1; b <= 1; b++) {
      const triSpan = Math.sin(sub.propellerPhase + b * 2.094) * 10;
      targetCtx.beginPath();
      targetCtx.moveTo(propX, b * 3);
      targetCtx.lineTo(propX - 5, b * 3 + triSpan);
      targetCtx.stroke();
    }
  } else if (propStyle === 'shroud') {
    targetCtx.strokeStyle = bodyPal.stroke;
    targetCtx.lineWidth = 2;
    targetCtx.beginPath();
    targetCtx.ellipse(propX + 2, 0, 4.5, 11, 0, 0, Math.PI * 2);
    targetCtx.stroke();
    targetCtx.strokeStyle = '#ffd166';
    targetCtx.lineWidth = 2.5;
    targetCtx.beginPath();
    targetCtx.moveTo(propX + 2, -bladeSpan * 0.75);
    targetCtx.lineTo(propX + 2, bladeSpan * 0.75);
    targetCtx.stroke();
  } else {
    targetCtx.strokeStyle = '#ffd166';
    targetCtx.lineWidth = 3;
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    targetCtx.moveTo(propX, -bladeSpan);
    targetCtx.lineTo(propX, bladeSpan);
    targetCtx.stroke();
  }

  // Rear stabilizer fins (varied by model)
  targetCtx.fillStyle = bodyPal.bot;
  if (modelId === 'runner') {
    targetCtx.beginPath();
    targetCtx.moveTo(-20, -6);
    targetCtx.lineTo(-42, -22);
    targetCtx.lineTo(-34, -3);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.moveTo(-20, 6);
    targetCtx.lineTo(-42, 22);
    targetCtx.lineTo(-34, 3);
    targetCtx.closePath();
    targetCtx.fill();
  } else {
    targetCtx.beginPath();
    targetCtx.moveTo(-26, -8);
    targetCtx.lineTo(-38, -18);
    targetCtx.lineTo(-34, -4);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.moveTo(-26, 8);
    targetCtx.lineTo(-38, 18);
    targetCtx.lineTo(-34, 4);
    targetCtx.closePath();
    targetCtx.fill();
  }

  // Dorsal conning tower / model-specific top silhouette
  targetCtx.fillStyle = bodyPal.mid;
  targetCtx.strokeStyle = bodyPal.stroke;
  targetCtx.lineWidth = 1.4;
  targetCtx.beginPath();
  if (modelId === 'titan') {
    targetCtx.moveTo(-16, -14);
    targetCtx.lineTo(-12, -25);
    targetCtx.lineTo(14, -25);
    targetCtx.lineTo(18, -14);
  } else if (modelId === 'runner') {
    targetCtx.moveTo(-14, -10);
    targetCtx.lineTo(-20, -21);
    targetCtx.lineTo(4, -12);
  } else if (modelId === 'phantom') {
    targetCtx.moveTo(-12, -12);
    targetCtx.lineTo(0, -24);
    targetCtx.lineTo(14, -19);
    targetCtx.lineTo(16, -11);
  } else {
    targetCtx.moveTo(-10, -13);
    targetCtx.lineTo(-4, -24);
    targetCtx.lineTo(10, -24);
    targetCtx.lineTo(14, -12);
  }
  targetCtx.closePath();
  targetCtx.fill();
  targetCtx.stroke();

  // Beacon tip
  targetCtx.fillStyle = sub.boosting ? '#79f7ff' : '#ffd166';
  targetCtx.beginPath();
  targetCtx.arc(modelId === 'runner' ? -15 : 5, modelId === 'runner' ? -22 : -26, 2.6, 0, Math.PI * 2);
  targetCtx.fill();

  // Main hull body (4 distinct silhouettes)
  const hullGrad = targetCtx.createLinearGradient(0, -18, 0, 18);
  hullGrad.addColorStop(0, bodyPal.top);
  hullGrad.addColorStop(0.45, bodyPal.mid);
  hullGrad.addColorStop(1, bodyPal.bot);
  targetCtx.fillStyle = hullGrad;
  targetCtx.strokeStyle = glowPal.rgb ? `rgb(${glowPal.rgb})` : bodyPal.stroke;
  targetCtx.lineWidth = glowPal.rgb ? 2 : 1.5;

  targetCtx.beginPath();
  if (modelId === 'runner') {
    targetCtx.moveTo(41, 1);
    targetCtx.quadraticCurveTo(18, -13, -36, -9);
    targetCtx.lineTo(-39, 0);
    targetCtx.lineTo(-36, 9);
    targetCtx.quadraticCurveTo(18, 13, 41, 1);
  } else if (modelId === 'titan') {
    targetCtx.roundRect(-36, -16, 72, 32, 13);
  } else if (modelId === 'phantom') {
    targetCtx.moveTo(39, 0);
    targetCtx.bezierCurveTo(22, -16, -14, -15, -36, -7);
    targetCtx.lineTo(-33, 0);
    targetCtx.lineTo(-36, 7);
    targetCtx.bezierCurveTo(-14, 15, 22, 16, 39, 0);
  } else {
    targetCtx.ellipse(0, 0, 35, 14.5, 0, 0, Math.PI * 2);
  }
  targetCtx.closePath();
  targetCtx.fill();
  targetCtx.stroke();

  // Titan roll-cage bumper or Phantom sensor prongs
  if (modelId === 'titan') {
    targetCtx.strokeStyle = '#ffd166';
    targetCtx.lineWidth = 2;
    targetCtx.beginPath();
    targetCtx.arc(28, 0, 12, -0.9, 0.9);
    targetCtx.stroke();
  } else if (modelId === 'phantom') {
    targetCtx.strokeStyle = headPal.lens;
    targetCtx.lineWidth = 1.6;
    targetCtx.beginPath();
    targetCtx.moveTo(32, -5);
    targetCtx.lineTo(43, -8);
    targetCtx.moveTo(32, 5);
    targetCtx.lineTo(43, 8);
    targetCtx.stroke();
  }

  // Exterior Visual Details (4 selectable styles)
  if (detailStyle === 'chevrons') {
    targetCtx.strokeStyle = '#ffd166';
    targetCtx.lineWidth = 2;
    for (let c = -16; c <= 4; c += 10) {
      targetCtx.beginPath();
      targetCtx.moveTo(c - 4, -5);
      targetCtx.lineTo(c + 2, 0);
      targetCtx.lineTo(c - 4, 5);
      targetCtx.stroke();
    }
  } else if (detailStyle === 'plates') {
    targetCtx.strokeStyle = 'rgba(220, 245, 255, 0.45)';
    targetCtx.lineWidth = 1.2;
    targetCtx.strokeRect(-22, -7, 16, 14);
    targetCtx.strokeRect(-2, -7, 14, 14);
  } else if (detailStyle === 'runes') {
    targetCtx.fillStyle = headPal.lens;
    for (let r = -20; r <= 6; r += 8) {
      targetCtx.beginPath();
      targetCtx.arc(r, 4, 1.8, 0, Math.PI * 2);
      targetCtx.fill();
    }
  } else {
    targetCtx.strokeStyle = '#f2b84b';
    targetCtx.lineWidth = 2.2;
    targetCtx.beginPath();
    targetCtx.moveTo(-26, 2);
    targetCtx.lineTo(18, 2);
    targetCtx.stroke();
  }

  // Illuminated glass cockpit canopy
  const glassGrad = targetCtx.createRadialGradient(17, -4, 1, 16, -2, 13);
  glassGrad.addColorStop(0, '#e6ffff');
  glassGrad.addColorStop(0.5, '#59e5f5');
  glassGrad.addColorStop(1, '#0d546e');

  targetCtx.fillStyle = glassGrad;
  targetCtx.beginPath();
  targetCtx.ellipse(modelId === 'runner' ? 18 : 16, -2, modelId === 'runner' ? 11 : 12, 7.2, 0.14, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#b8fbff';
  targetCtx.lineWidth = 1.2;
  targetCtx.stroke();

  // Forward headlight emitter lens
  targetCtx.fillStyle = headPal.lens;
  targetCtx.beginPath();
  targetCtx.arc(modelId === 'runner' ? 37 : 33, 2, 3.3, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.restore();
}

function drawHUD(levelCfg) {
  const sub = state.sub;
  const progress = clamp(state.worldDistance / levelCfg.trackLengthPx, 0, 1);
  const totalMeters = Math.round(levelCfg.trackLengthPx / GAME_CONFIG.pixelsPerMeter);
  const metersCovered = Math.min(totalMeters, Math.round(state.worldDistance / GAME_CONFIG.pixelsPerMeter));

  ctx.save();

  // --- Top-Left Status Pod: Hull, Oxygen, Boost ---
  ctx.fillStyle = 'rgba(4, 22, 36, 0.74)';
  ctx.strokeStyle = 'rgba(84, 210, 232, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(14, 12, 226, 78, 10);
  ctx.fill();
  ctx.stroke();

  const hullPct = (sub.hull / sub.maxHull) * 100;
  const oxyPct = (sub.oxygen / sub.maxOxygen) * 100;

  drawMeterBar(26, 24, 150, 10, hullPct, 'HULL', hullPct < 30 ? '#ff6b6b' : '#49e6a8');
  drawMeterBar(
    26,
    46,
    150,
    10,
    oxyPct,
    'O2',
    oxyPct < 25 ? (Math.sin(state.elapsedTime * 10) > 0 ? '#ff6b6b' : '#ffd166') : '#59e3ff'
  );
  drawMeterBar(26, 68, 150, 10, sub.boost, 'BOOST', '#ffd166');

  // --- Top-Left Mission Objectives Compact Card ---
  ctx.fillStyle = 'rgba(4, 22, 36, 0.72)';
  ctx.strokeStyle = 'rgba(84, 210, 232, 0.28)';
  ctx.beginPath();
  ctx.roundRect(14, 96, 226, 62, 9);
  ctx.fill();
  ctx.stroke();

  const crystalMet = state.crystalsCollected >= levelCfg.targetCrystals;
  const cpMet = state.checkpointsReached >= 3;
  const timeMet = state.raceTime <= levelCfg.timeLimitSec;
  const hullMet = hullPct >= levelCfg.minHullPct;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillStyle = '#79effc';
  ctx.fillText(`LVL ${levelCfg.id} MISSION OBJECTIVES`, 24, 110);

  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = crystalMet ? '#7ef7c5' : '#ccecf5';
  ctx.fillText(`${crystalMet ? '✓' : '•'} Crystals: ${state.crystalsCollected}/${levelCfg.targetCrystals}`, 24, 128);

  ctx.fillStyle = cpMet ? '#7ef7c5' : '#ccecf5';
  ctx.fillText(`${cpMet ? '✓' : '•'} Gates: ${state.checkpointsReached}/3`, 144, 128);

  ctx.fillStyle = timeMet ? '#ccecf5' : '#ff9c94';
  ctx.fillText(`• Par: ${formatTime(levelCfg.timeLimitSec)}`, 24, 145);

  ctx.fillStyle = hullMet ? '#7ef7c5' : '#ff9c94';
  ctx.fillText(`${hullMet ? '✓' : '!'} Hull ≥${levelCfg.minHullPct}%`, 144, 145);

  // --- Top-Center Progress Bar & Biome Label ---
  const progX = 275;
  const progW = 410;
  ctx.fillStyle = 'rgba(4, 22, 36, 0.74)';
  ctx.strokeStyle = 'rgba(84, 210, 232, 0.35)';
  ctx.beginPath();
  ctx.roundRect(progX, 12, progW, 52, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8eeeff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`LEVEL ${levelCfg.id} · ${levelCfg.name}`, progX + progW / 2, 25);

  const trackY = 44;
  const lineLeft = progX + 22;
  const lineW = progW - 44;
  ctx.strokeStyle = 'rgba(110, 195, 220, 0.3)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lineLeft, trackY);
  ctx.lineTo(lineLeft + lineW, trackY);
  ctx.stroke();

  ctx.strokeStyle = levelCfg.id === 3 ? '#ff8b4a' : '#4be3f7';
  ctx.beginPath();
  ctx.moveTo(lineLeft, trackY);
  ctx.lineTo(lineLeft + lineW * progress, trackY);
  ctx.stroke();

  for (let c = 1; c <= 3; c++) {
    const cx = lineLeft + lineW * (c * 0.25);
    const cleared = state.track.checkpoints[c - 1].triggered;
    ctx.fillStyle = cleared ? '#5ff5b0' : '#4a8599';
    ctx.beginPath();
    ctx.arc(cx, trackY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(lineLeft + lineW, trackY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(lineLeft + lineW * progress, trackY, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // --- Top-Right Pod: Timer & Score ---
  ctx.fillStyle = 'rgba(4, 22, 36, 0.74)';
  ctx.strokeStyle = 'rgba(84, 210, 232, 0.35)';
  ctx.beginPath();
  ctx.roundRect(GAME_CONFIG.width - 216, 12, 202, 58, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7ec4d8';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('TIME', GAME_CONFIG.width - 202, 27);
  ctx.fillText('SCORE', GAME_CONFIG.width - 106, 27);

  ctx.fillStyle = timeMet ? '#effcff' : '#ffb0a8';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(formatTime(state.raceTime), GAME_CONFIG.width - 202, 48);
  ctx.fillStyle = '#ffd57e';
  ctx.fillText(String(Math.floor(state.score)).padStart(5, '0'), GAME_CONFIG.width - 106, 48);

  // --- Bottom-Left Instrument Cluster ---
  ctx.fillStyle = 'rgba(4, 22, 36, 0.76)';
  ctx.strokeStyle = 'rgba(84, 210, 232, 0.38)';
  ctx.beginPath();
  ctx.roundRect(14, GAME_CONFIG.height - 96, 294, 82, 12);
  ctx.fill();
  ctx.stroke();

  const knots = Math.round(sub.vx * 0.16);
  const maxVx = sub.stats ? sub.stats.maxVx : 415;
  const speedRatio = clamp((sub.vx - 75) / Math.max(100, maxVx - 75), 0, 1);
  drawArcGauge(58, GAME_CONFIG.height - 52, 26, speedRatio, `${knots}`, 'KTS', '#5ce6ff');
  drawInclinometerDial(154, GAME_CONFIG.height - 52, 27, sub.pitch);

  const currentDepth =
    levelCfg.baseDepthMeters +
    Math.round((sub.y / GAME_CONFIG.height) * levelCfg.maxExtraDepthMeters);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7ec4d8';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('DEPTH', 206, GAME_CONFIG.height - 74);
  ctx.fillStyle = '#eefcff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`${currentDepth}m`, 206, GAME_CONFIG.height - 56);

  ctx.fillStyle = '#7ec4d8';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('DIST', 206, GAME_CONFIG.height - 38);
  ctx.fillStyle = '#78f2c2';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`${metersCovered}/${totalMeters}m`, 206, GAME_CONFIG.height - 22);

  // --- Sonar & Discovery Mini-Pod (above Bottom-Left Cluster) ---
  const sonarY = GAME_CONFIG.height - 130;
  const sonarReady = state.sonar.cooldown <= 0;
  const chargeRatio = sonarReady
    ? 1
    : clamp(1 - state.sonar.cooldown / state.sonar.maxCooldown, 0, 1);

  ctx.fillStyle = 'rgba(4, 22, 36, 0.78)';
  ctx.strokeStyle = sonarReady ? 'rgba(92, 242, 255, 0.55)' : 'rgba(84, 210, 232, 0.30)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(14, sonarY, 294, 26, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = sonarReady ? '#5ce6ff' : '#8ab8c9';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText(
    sonarReady ? '[E] SONAR: READY' : `[E] SONAR: ${state.sonar.cooldown.toFixed(1)}s`,
    24,
    sonarY + 13
  );

  // Mini charge bar
  ctx.fillStyle = 'rgba(18, 56, 78, 0.9)';
  ctx.beginPath();
  ctx.roundRect(142, sonarY + 9, 64, 8, 4);
  ctx.fill();
  if (chargeRatio > 0) {
    ctx.fillStyle = sonarReady ? '#5ce6ff' : '#3fb5d1';
    ctx.beginPath();
    ctx.roundRect(142, sonarY + 9, 64 * chargeRatio, 8, 4);
    ctx.fill();
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = state.discoveriesFoundRun >= 3 ? '#ffd166' : '#f2d98a';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText(`RELICS ${state.discoveriesFoundRun}/3`, 298, sonarY + 13);

  // --- Bottom-Right Environmental Hazard Monitor Pod ---
  const env = state.envEvent;
  const prof = env.activeProfile;
  const envBoxX = GAME_CONFIG.width - 332;
  const envBoxY = GAME_CONFIG.height - 56;
  const envBoxW = 318;
  const envBoxH = 42;

  if (prof && (env.phase === 'warning' || env.phase === 'active')) {
    const isWarn = env.phase === 'warning';
    const isVolcanic = prof.kind === 'volcanic';
    const accent = isWarn ? (isVolcanic ? '#ff9466' : '#ffd166') : prof.color;
    const pulse = isWarn ? 0.65 + 0.35 * Math.sin(state.elapsedTime * 12) : 0.9;
    const ratio = env.duration > 0 ? clamp(env.timer / env.duration, 0, 1) : 0;

    ctx.fillStyle = isVolcanic ? 'rgba(42, 14, 10, 0.86)' : 'rgba(6, 26, 42, 0.86)';
    ctx.strokeStyle = accent;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(envBoxX, envBoxY, envBoxW, envBoxH, 9);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText(
      isWarn
        ? `! INBOUND (${Math.max(0, env.timer).toFixed(1)}s) · ${prof.label}`
        : `● SURGE (${Math.max(0, env.timer).toFixed(1)}s) · ${prof.label}`,
      envBoxX + 11,
      envBoxY + 14
    );

    ctx.fillStyle = '#dff7ff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText(prof.dirHint, envBoxX + 11, envBoxY + 30);

    // Remaining time gauge on right side of pod
    const barX = envBoxX + 206;
    const barY = envBoxY + 26;
    const barW = 100;
    ctx.fillStyle = 'rgba(16, 46, 66, 0.88)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 7, 4);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * ratio, 7, 4);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(4, 22, 36, 0.68)';
    ctx.strokeStyle = 'rgba(84, 210, 232, 0.24)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(envBoxX + 78, envBoxY + 14, envBoxW - 78, 28, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7eb6c9';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText('HYDRO MONITOR: NOMINAL', GAME_CONFIG.width - 26, envBoxY + 28);
  }

  // Event & Achievement Toast Banners (auto-sized for long Phase 6 labels)
  if (state.bannerTimer > 0) {
    ctx.globalAlpha = Math.min(1, state.bannerTimer * 2);
    ctx.font = 'bold 12px system-ui, sans-serif';
    const bannerW = clamp(ctx.measureText(state.bannerText).width + 36, 360, GAME_CONFIG.width - 40);
    ctx.fillStyle = 'rgba(5, 28, 44, 0.88)';
    ctx.strokeStyle = state.bannerColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(GAME_CONFIG.width / 2 - bannerW / 2, 74, bannerW, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.bannerColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.bannerText, GAME_CONFIG.width / 2, 89);
  }

  if (state.achievementTimer > 0) {
    const achLabel = `★ ACHIEVEMENT UNLOCKED: ${state.achievementText}`;
    ctx.globalAlpha = Math.min(1, state.achievementTimer * 2);
    ctx.font = 'bold 12px system-ui, sans-serif';
    const achW = clamp(ctx.measureText(achLabel).width + 36, 360, GAME_CONFIG.width - 40);
    ctx.fillStyle = 'rgba(22, 42, 24, 0.92)';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(GAME_CONFIG.width / 2 - achW / 2, 112, achW, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(achLabel, GAME_CONFIG.width / 2, 129);
  }

  ctx.restore();
}

function drawMeterBar(x, y, width, height, value, label, color) {
  const pct = clamp(value, 0, 100);
  ctx.fillStyle = '#9cd8ea';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + height / 2);

  const barX = x + 44;
  ctx.fillStyle = 'rgba(12, 46, 66, 0.9)';
  ctx.beginPath();
  ctx.roundRect(barX, y, width - 44, height, 4);
  ctx.fill();

  const fillW = ((width - 44) * pct) / 100;
  if (fillW > 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(barX, y, fillW, height, 4);
    ctx.fill();
  }

  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(pct)}%`, x + width + 36, y + height / 2);
}

function drawArcGauge(cx, cy, radius, ratio, valueText, unitText, color) {
  const startAng = Math.PI * 0.78;
  const endAng = Math.PI * 2.22;

  ctx.strokeStyle = 'rgba(110, 195, 220, 0.22)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAng, endAng);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAng, lerp(startAng, endAng, ratio));
  ctx.stroke();

  ctx.fillStyle = '#effcff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(valueText, cx, cy - 2);

  ctx.fillStyle = '#7ec4d8';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.fillText(unitText, cx, cy + 12);
}

function drawInclinometerDial(cx, cy, radius, pitchRad) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 30, 46, 0.9)';
  ctx.strokeStyle = 'rgba(108, 232, 248, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(pitchRad);

  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-radius + 6, 0);
  ctx.lineTo(radius - 6, 0);
  ctx.stroke();

  ctx.fillStyle = '#6cf3ff';
  ctx.beginPath();
  ctx.moveTo(radius - 4, 0);
  ctx.lineTo(radius - 11, -4);
  ctx.lineTo(radius - 11, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const deg = Math.round((-pitchRad * 180) / Math.PI);
  const sign = deg > 0 ? '+' : '';
  ctx.fillStyle = '#dffaff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${sign}${deg}°`, cx, cy + radius + 11);
  ctx.restore();
}

// ============================================================================
// 12. Level Selection Previews, Rewards, Achievements & Game State Management
// ============================================================================

const ambient = createAmbientEffects();
const particlePool = createParticlePool(84);
const floatingTextPool = createFloatingTextPool(8);

const state = {
  gameState: GAME_STATES.MENU,
  selectedLevelId: progressData.unlockedLevel,
  previewModelId: progressData.selectedSubmarine,
  garageReturnState: GAME_STATES.MENU,
  garageTab: 'upgrades',
  settingsTab: 'achievements',
  pauseCleanPreview: false,
  elapsedTime: 0,
  bgScrollDistance: 0,
  worldDistance: 0,
  raceTime: 0,
  score: 0,
  crystalsCollected: 0,
  checkpointsReached: 0,
  discoveriesFoundRun: 0,
  sonar: {
    cooldown: 0,
    maxCooldown: 5.5,
    pulseTimer: 0,
    pulseDuration: 1.35,
    originWorldX: 0,
    originY: 0,
    maxRadius: 520,
    currentRadius: 0,
  },
  envEvent: {
    phase: 'cooldown',
    cooldown: 7.5,
    timer: 0,
    duration: 0,
    eventIndex: 0,
    activeProfile: null,
    envelope: 0,
  },
  sub: createSubmarine(),
  track: null,
  shakeTimer: 0,
  flashAlpha: 0,
  transitionAlpha: 0,
  bannerText: '',
  bannerColor: '#6cf3ff',
  bannerTimer: 0,
  achievementText: '',
  achievementTimer: 0,
  lastTimestamp: 0,
  rafId: 0,
};

function getCurrentLevelConfig() {
  return LEVEL_CONFIGS[clamp(state.selectedLevelId - 1, 0, LEVEL_CONFIGS.length - 1)];
}

function showBanner(text, color) {
  state.bannerText = text;
  state.bannerColor = color;
  state.bannerTimer = 2.5;
}

function unlockAchievement(achId) {
  if (progressData.achievements[achId]) return false;
  progressData.achievements[achId] = true;
  const ach = ACHIEVEMENTS.find((a) => a.id === achId);
  if (ach) {
    state.achievementText = ach.title;
    state.achievementTimer = 3.2;
    audioEngine.playAchievement();
  }
  return true;
}

function handleLevelVictory(levelCfg) {
  const hullPct = (state.sub.hull / state.sub.maxHull) * 100;
  const crystalMet = state.crystalsCollected >= levelCfg.targetCrystals;
  const timeMet = state.raceTime <= levelCfg.timeLimitSec;
  const hullMet = hullPct >= levelCfg.minHullPct;
  const checkpointsMet = state.checkpointsReached >= 3;
  const relicsMet = state.discoveriesFoundRun >= 3;

  const crystalBonus = state.crystalsCollected * Math.round(45 * levelCfg.scoreMult);
  const timeBonus = timeMet ? Math.round((levelCfg.timeLimitSec - state.raceTime) * 20) : 0;
  const hullBonus = hullMet ? Math.round(hullPct * 6) : 0;
  const missionBonus = (crystalMet ? 300 : 0) + (checkpointsMet ? 200 : 0) + (relicsMet ? 350 : 0);

  const totalRunScore = Math.floor(
    state.score + levelCfg.completionBonus + crystalBonus + timeBonus + hullBonus + missionBonus
  );
  state.score = totalRunScore;

  const crystalsEarned =
    20 +
    state.crystalsCollected * 2 +
    (timeMet ? 15 : 0) +
    (hullMet ? 10 : 0) +
    (crystalMet ? 10 : 0) +
    (relicsMet ? 10 : 0);

  progressData.completedLevels[levelCfg.id] = true;
  progressData.crystalBalance += crystalsEarned;

  let unlockedNext = false;
  if (levelCfg.id < 3 && progressData.unlockedLevel < levelCfg.id + 1) {
    progressData.unlockedLevel = levelCfg.id + 1;
    unlockedNext = true;
  }

  const prevBest = progressData.bestScores[levelCfg.id] || 0;
  const isNewBest = totalRunScore > prevBest;
  progressData.bestScores[levelCfg.id] = Math.max(prevBest, totalRunScore);

  const prevTime = progressData.bestTimes[levelCfg.id];
  progressData.bestTimes[levelCfg.id] =
    prevTime === null ? state.raceTime : Math.min(prevTime, state.raceTime);

  // Check achievements
  if (levelCfg.id === 1) unlockAchievement('FIRST_DIVE');
  if (levelCfg.id === 2) unlockAchievement('ABYSS_WALKER');
  if (levelCfg.id === 3) unlockAchievement('TRENCH_MASTER');
  if (timeMet) unlockAchievement('SPEED_DEMON');
  if (hullPct >= 90) unlockAchievement('IRON_HULL');

  saveProgress(progressData);
  audioEngine.playVictory();

  // Populate Victory screen UI
  dom.victoryBadge.textContent = isNewBest ? 'NEW PERSONAL BEST · SECTOR CLEARED' : 'SECTOR CLEARED';
  dom.victoryTitle.textContent = `Level ${levelCfg.id}: ${levelCfg.name}`;
  dom.victoryUnlockNote.textContent = unlockedNext
    ? `Level ${levelCfg.id + 1} (${LEVEL_CONFIGS[levelCfg.id].name}) unlocked! Earned +${crystalsEarned} Crystals.`
    : `Earned +${crystalsEarned} Crystals · Balance: ${progressData.crystalBalance} Crystals.`;

  const totalMeters = Math.round(levelCfg.trackLengthPx / GAME_CONFIG.pixelsPerMeter);
  const statRows = [
    { label: 'Total Score', value: String(totalRunScore) },
    { label: 'Finish Time', value: formatTime(state.raceTime) },
    { label: 'Distance', value: `${totalMeters}m` },
    { label: 'Crystals Earned', value: `+${crystalsEarned}` },
  ];
  dom.victoryStats.innerHTML = statRows
    .map((r) => `<div class="stat-box"><span class="stat-label">${r.label}</span><span class="stat-value">${r.value}</span></div>`)
    .join('');

  const objectives = [
    { label: 'Reach Finish Gate', met: true, detail: `${totalMeters}m` },
    { label: `Collect ${levelCfg.targetCrystals} Crystals`, met: crystalMet, detail: `${state.crystalsCollected}/${levelCfg.targetCrystals}` },
    { label: `Beat ${formatTime(levelCfg.timeLimitSec)} Par Time`, met: timeMet, detail: timeMet ? `+${timeBonus} pts` : 'Missed' },
    { label: `Hull ≥ ${levelCfg.minHullPct}%`, met: hullMet, detail: `${Math.round(hullPct)}%` },
    { label: 'Pass 3 Checkpoints', met: checkpointsMet, detail: `${state.checkpointsReached}/3` },
    { label: 'Bonus: Find 3 Sector Relics', met: relicsMet, detail: relicsMet ? '3/3 (+10 ◆)' : `${state.discoveriesFoundRun}/3` },
  ];
  dom.victoryObjectives.innerHTML =
    `<div class="section-title">Mission Objectives</div>` +
    objectives
      .map(
        (o) =>
          `<div class="obj-row ${o.met ? 'obj-row--met' : ''}"><span>${o.met ? '✓' : '✗'} ${o.label}</span><span>${o.detail}</span></div>`
      )
      .join('');

  dom.nextLevelBtn.style.display = levelCfg.id < 3 ? 'inline-block' : 'none';
  setGameState(GAME_STATES.VICTORY);
}

function drawLevelPreviewThumbnail(previewCanvas, levelCfg) {
  const pctx = previewCanvas.getContext('2d');
  const w = previewCanvas.width;
  const h = previewCanvas.height;
  const pal = levelCfg.palette;

  const grad = pctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.skyStops[0]);
  grad.addColorStop(0.55, pal.skyStops[2]);
  grad.addColorStop(1, pal.skyStops[4]);
  pctx.fillStyle = grad;
  pctx.fillRect(0, 0, w, h);

  // Far & near silhouette ridges
  pctx.fillStyle = pal.farRidge[0];
  pctx.beginPath();
  pctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 12) {
    pctx.lineTo(x, h * 0.56 + Math.sin(x * 0.04 + levelCfg.id) * 10);
  }
  pctx.lineTo(w, h);
  pctx.closePath();
  pctx.fill();

  pctx.fillStyle = pal.reefRidge[0];
  pctx.beginPath();
  pctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 10) {
    pctx.lineTo(x, h * 0.78 + Math.cos(x * 0.05 + levelCfg.id) * 6);
  }
  pctx.lineTo(w, h);
  pctx.closePath();
  pctx.fill();

  // Biome signature accents
  if (levelCfg.id === 1) {
    pctx.fillStyle = '#ff7b61';
    pctx.beginPath();
    pctx.arc(46, h * 0.78, 8, Math.PI, 0);
    pctx.fill();
    pctx.fillStyle = '#36d6bf';
    pctx.beginPath();
    pctx.arc(178, h * 0.76, 10, Math.PI, 0);
    pctx.fill();
  } else if (levelCfg.id === 2) {
    pctx.fillStyle = 'rgba(116, 240, 255, 0.65)';
    pctx.beginPath();
    pctx.arc(72, 34, 9, Math.PI, 0);
    pctx.arc(172, 42, 7, Math.PI, 0);
    pctx.fill();
  } else {
    pctx.fillStyle = 'rgba(255, 118, 44, 0.78)';
    pctx.beginPath();
    pctx.arc(64, h * 0.74, 5, 0, Math.PI * 2);
    pctx.arc(165, h * 0.72, 6, 0, Math.PI * 2);
    pctx.fill();
  }
}

function renderLevelSelectionCards() {
  dom.levelGrid.innerHTML = '';

  for (let i = 0; i < LEVEL_CONFIGS.length; i++) {
    const cfg = LEVEL_CONFIGS[i];
    const unlocked = cfg.id <= progressData.unlockedLevel;
    const completed = Boolean(progressData.completedLevels[cfg.id]);
    const bestScore = progressData.bestScores[cfg.id] || 0;
    const bestTime = progressData.bestTimes[cfg.id];
    const distMeters = Math.round(cfg.trackLengthPx / GAME_CONFIG.pixelsPerMeter);

    const card = document.createElement('div');
    card.className = `level-card${unlocked ? '' : ' level-card--locked'}`;

    const statusClass = completed
      ? 'level-status-pill--done'
      : unlocked
        ? ''
        : 'level-status-pill--locked';
    const statusText = completed ? 'Completed' : unlocked ? 'Unlocked' : 'Locked';

    card.innerHTML = `
      <div class="level-preview-wrap">
        <canvas class="level-preview-canvas" width="240" height="90"></canvas>
        <span class="level-status-pill ${statusClass}">${statusText}</span>
      </div>
      <div class="level-card-top">
        <span class="level-title">${cfg.id}. ${cfg.name}</span>
        <span class="diff-tag ${cfg.diffClass}">${cfg.difficulty}</span>
      </div>
      <p class="level-desc">${cfg.description}</p>
      <div class="level-meta">
        <span>Distance: <strong>${distMeters}m</strong></span>
        <span>Par Time: <strong>${formatTime(cfg.timeLimitSec)}</strong></span>
        <span>Crystals: <strong>${cfg.targetCrystals}+</strong></span>
        <span>Best: <strong>${bestScore > 0 ? bestScore : '—'}${bestTime ? ` · ${formatTime(bestTime)}` : ''}</strong></span>
      </div>
      <button class="btn ${unlocked ? 'btn-primary' : 'btn-ghost'} btn-sm" type="button" ${unlocked ? '' : 'disabled'}>
        ${unlocked ? `Launch Level ${cfg.id}` : `Complete Level ${cfg.id - 1}`}
      </button>
    `;

    const previewCanvas = card.querySelector('.level-preview-canvas');
    drawLevelPreviewThumbnail(previewCanvas, cfg);

    if (unlocked) {
      const btn = card.querySelector('button');
      btn.addEventListener('click', () => {
        audioEngine.playClick();
        startLevel(cfg.id);
      });
    }

    dom.levelGrid.appendChild(card);
  }
}

function setGarageFeedback(message, isWarn = false) {
  dom.garageFeedback.textContent = message;
  dom.garageFeedback.classList.toggle('garage-feedback--warn', isWarn);
}

function setGarageTab(tabName) {
  state.garageTab = tabName;
  const isUpgrades = tabName === 'upgrades';
  dom.tabUpgradesBtn.classList.toggle('is-active', isUpgrades);
  dom.tabCustomizeBtn.classList.toggle('is-active', !isUpgrades);
  dom.garageUpgradesPane.classList.toggle('is-hidden', !isUpgrades);
  dom.garageCustomizePane.classList.toggle('is-hidden', isUpgrades);
}

function renderGarageUI() {
  dom.garageCrystalBalance.textContent = `Crystals: ${progressData.crystalBalance}`;
  const previewModel = SUBMARINE_MODELS[state.previewModelId] || SUBMARINE_MODELS.explorer;
  const isPreviewOwned = Boolean(progressData.ownedSubmarines[previewModel.id]);
  dom.garagePreviewName.textContent = `${previewModel.name} · ${previewModel.role}${
    progressData.selectedSubmarine === previewModel.id
      ? ' (Equipped)'
      : isPreviewOwned
        ? ' (Owned)'
        : ' (Preview — Locked)'
  }`;

  // Computed Stat Bars for currently previewed submarine + current upgrades
  const stats = computeSubmarineStats(previewModel.id);
  const barDefs = [
    { label: 'Top Speed', value: `${Math.round(stats.maxVx * 0.16)} kts`, pct: clamp(((stats.maxVx - 350) / 220) * 100, 15, 100) },
    { label: 'Durability', value: `${stats.maxHull} HP`, pct: clamp((stats.maxHull / 225) * 100, 15, 100) },
    { label: 'O2 Reserve', value: `${stats.maxOxygen} L`, pct: clamp((stats.maxOxygen / 215) * 100, 15, 100) },
    { label: 'Agility', value: `${Math.round(stats.pitchAgility * 100)}%`, pct: clamp((stats.pitchAgility / 1.3) * 100, 15, 100) },
  ];
  dom.garageStatsBars.innerHTML = barDefs
    .map(
      (b) => `
      <div class="gstat-row">
        <div class="gstat-head"><span>${b.label}</span><span>${b.value}</span></div>
        <div class="gstat-track"><div class="gstat-fill" style="width: ${Math.round(b.pct)}%"></div></div>
      </div>`
    )
    .join('');

  // 4 Submarine Model Cards
  dom.subModelGrid.innerHTML = '';
  for (let i = 0; i < SUBMARINE_ORDER.length; i++) {
    const model = SUBMARINE_MODELS[SUBMARINE_ORDER[i]];
    const owned = Boolean(progressData.ownedSubmarines[model.id]);
    const equipped = progressData.selectedSubmarine === model.id;
    const isPreviewing = state.previewModelId === model.id;
    const levelMet = progressData.unlockedLevel >= model.unlockReqLevel;

    const card = document.createElement('div');
    card.className = `sub-card${isPreviewing ? ' sub-card--selected' : ''}${owned ? '' : ' sub-card--locked'}`;

    const tagText = equipped ? 'EQUIPPED' : owned ? 'OWNED' : 'LOCKED';
    const actionText = equipped
      ? 'Active Vessel'
      : owned
        ? 'Click to Equip'
        : !levelMet
          ? `Unlock Level ${model.unlockReqLevel} & ${model.cost} Crystals`
          : `Unlock for ${model.cost} Crystals`;

    card.innerHTML = `
      <div class="sub-card-top">
        <span class="sub-card-name">${model.name}</span>
        <span class="sub-card-tag${owned ? '' : ' sub-card-tag--locked'}">${tagText}</span>
      </div>
      <div class="sub-card-desc">${model.desc}</div>
      <div class="sub-card-action">${actionText}</div>
    `;

    card.addEventListener('click', () => handleSubmarineCardClick(model.id));
    dom.subModelGrid.appendChild(card);
  }

  // Upgrade Categories Pane (ENGINE / HULL / OXYGEN)
  const prevUpgradesScroll = dom.garageUpgradesPane.scrollTop;
  dom.garageUpgradesPane.innerHTML = '';
  for (let c = 0; c < UPGRADE_CATEGORIES.length; c++) {
    const group = UPGRADE_CATEGORIES[c];
    const groupEl = document.createElement('div');
    groupEl.className = 'upgrade-group';
    groupEl.innerHTML = `<div class="upgrade-group-title">${group.category}</div>`;

    for (let j = 0; j < group.items.length; j++) {
      const item = group.items[j];
      const lvl = progressData.upgrades[item.key] || 0;
      const isMax = lvl >= item.maxLevel;
      const cost = isMax ? 0 : item.costs[lvl];
      const canAfford = !isMax && progressData.crystalBalance >= cost;

      const pipsHtml = Array.from({ length: item.maxLevel }, (_, idx) =>
        `<span class="pip${idx < lvl ? ' is-filled' : ''}"></span>`
      ).join('');

      const row = document.createElement('div');
      row.className = 'upgrade-row';
      row.innerHTML = `
        <div class="upgrade-info">
          <div class="upgrade-name">${item.name} (Lv ${lvl}/${item.maxLevel})</div>
          <div class="upgrade-effect">${item.effect}</div>
          <div class="upgrade-pips">${pipsHtml}</div>
        </div>
        <button class="btn ${isMax ? 'btn-ghost' : canAfford ? 'btn-primary' : 'btn-secondary'} btn-sm" type="button" ${isMax ? 'disabled' : ''}>
          ${isMax ? 'MAXED' : `Upgrade · ${cost}`}
        </button>
      `;

      const btn = row.querySelector('button');
      if (!isMax) {
        btn.addEventListener('click', () => handleUpgradePurchase(item));
      }
      groupEl.appendChild(row);
    }
    dom.garageUpgradesPane.appendChild(groupEl);
  }
  dom.garageUpgradesPane.scrollTop = prevUpgradesScroll;

  // Visual Customization Pane
  const prevCustomScroll = dom.garageCustomizePane.scrollTop;
  const customSections = [
    { key: 'bodyColor', title: 'SUBMARINE BODY COLOUR' },
    { key: 'headlightColor', title: 'HEADLIGHT COLOUR' },
    { key: 'propellerStyle', title: 'PROPELLER APPEARANCE' },
    { key: 'glowEffect', title: 'GLOW EFFECT' },
    { key: 'exteriorDetail', title: 'EXTERIOR DETAIL' },
  ];
  dom.garageCustomizePane.innerHTML = '';

  for (let s = 0; s < customSections.length; s++) {
    const sec = customSections[s];
    const opts = CUSTOMIZATION_OPTIONS[sec.key];
    const groupEl = document.createElement('div');
    groupEl.className = 'custom-group';
    groupEl.innerHTML = `<div class="upgrade-group-title">${sec.title}</div><div class="custom-options"></div>`;
    const row = groupEl.querySelector('.custom-options');

    for (const optKey of Object.keys(opts)) {
      const opt = opts[optKey];
      const active = progressData.customization[sec.key] === optKey;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `swatch-btn${active ? ' is-active' : ''}`;
      btn.innerHTML = `${opt.swatch ? `<span class="swatch-dot" style="background:${opt.swatch}"></span>` : ''}<span>${opt.label}</span>`;
      btn.addEventListener('click', () => handleCustomizationSelect(sec.key, optKey, opt.label));
      row.appendChild(btn);
    }
    dom.garageCustomizePane.appendChild(groupEl);
  }
  dom.garageCustomizePane.scrollTop = prevCustomScroll;
}

function handleSubmarineCardClick(modelId) {
  const model = SUBMARINE_MODELS[modelId];
  if (!model) return;
  state.previewModelId = modelId;

  if (progressData.ownedSubmarines[modelId]) {
    progressData.selectedSubmarine = modelId;
    saveProgress(progressData);
    state.sub = createSubmarine();
    audioEngine.playClick();
    setGarageFeedback(`${model.name} equipped and ready for deployment.`);
    renderGarageUI();
    return;
  }

  if (progressData.unlockedLevel < model.unlockReqLevel) {
    audioEngine.playClick();
    setGarageFeedback(
      `${model.name} locked — complete Level ${model.unlockReqLevel - 1} to unlock sector clearance.`,
      true
    );
    renderGarageUI();
    return;
  }

  if (progressData.crystalBalance < model.cost) {
    audioEngine.playClick();
    setGarageFeedback(
      `Insufficient Crystals for ${model.name}. Need ${model.cost} (have ${progressData.crystalBalance}).`,
      true
    );
    renderGarageUI();
    return;
  }

  progressData.crystalBalance -= model.cost;
  progressData.ownedSubmarines[modelId] = true;
  progressData.selectedSubmarine = modelId;
  saveProgress(progressData);
  state.sub = createSubmarine();
  audioEngine.playAchievement();
  setGarageFeedback(`Purchased and equipped ${model.name}! (-${model.cost} Crystals)`);
  refreshMenuAndSettingsUI();
  renderGarageUI();
}

function handleUpgradePurchase(item) {
  const lvl = progressData.upgrades[item.key] || 0;
  if (lvl >= item.maxLevel) return;
  const cost = item.costs[lvl];

  if (progressData.crystalBalance < cost) {
    audioEngine.playClick();
    setGarageFeedback(
      `Insufficient Crystals for ${item.name} Lv ${lvl + 1}. Need ${cost} (have ${progressData.crystalBalance}).`,
      true
    );
    return;
  }

  progressData.crystalBalance -= cost;
  progressData.upgrades[item.key] = lvl + 1;
  saveProgress(progressData);
  state.sub = createSubmarine();
  audioEngine.playCheckpoint();
  setGarageFeedback(`Upgraded ${item.name} to Lv ${lvl + 1}/${item.maxLevel}! (-${cost} Crystals)`);
  refreshMenuAndSettingsUI();
  renderGarageUI();
}

function handleCustomizationSelect(categoryKey, optionKey, label) {
  progressData.customization[categoryKey] = optionKey;
  saveProgress(progressData);
  audioEngine.playClick();
  setGarageFeedback(`Applied visual customization: ${label}.`);
  renderGarageUI();
}

function renderGaragePreview() {
  const pCanvas = dom.garagePreviewCanvas;
  if (!pCanvas) return;
  const pctx = pCanvas.getContext('2d');
  const w = pCanvas.width;
  const h = pCanvas.height;

  // Hangar backdrop gradient
  const grad = pctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#09344f');
  grad.addColorStop(0.55, '#051f33');
  grad.addColorStop(1, '#020f1c');
  pctx.fillStyle = grad;
  pctx.fillRect(0, 0, w, h);

  // Subtle hangar sonar grid & turntable spotlight
  pctx.strokeStyle = 'rgba(82, 210, 232, 0.08)';
  pctx.lineWidth = 1;
  for (let gx = 20; gx < w; gx += 32) {
    pctx.beginPath();
    pctx.moveTo(gx, 0);
    pctx.lineTo(gx, h);
    pctx.stroke();
  }
  for (let gy = 20; gy < h; gy += 32) {
    pctx.beginPath();
    pctx.moveTo(0, gy);
    pctx.lineTo(w, gy);
    pctx.stroke();
  }

  // Turntable ellipse beneath submarine
  const spin = state.elapsedTime * 1.1;
  pctx.strokeStyle = 'rgba(104, 240, 255, 0.35)';
  pctx.lineWidth = 1.6;
  pctx.beginPath();
  pctx.ellipse(w * 0.44, h * 0.78, 92, 14, 0, 0, Math.PI * 2);
  pctx.stroke();

  pctx.fillStyle = 'rgba(116, 244, 255, 0.7)';
  pctx.beginPath();
  pctx.arc(w * 0.44 + Math.cos(spin) * 92, h * 0.78 + Math.sin(spin) * 14, 3, 0, Math.PI * 2);
  pctx.fill();

  // Floating ambient hangar bubbles
  pctx.strokeStyle = 'rgba(170, 242, 255, 0.38)';
  pctx.lineWidth = 1;
  for (let b = 0; b < 8; b++) {
    const bx = ((b * 53 + state.elapsedTime * 12) % (w - 40)) + 20;
    const by = h - ((state.elapsedTime * (22 + b * 4) + b * 29) % h);
    pctx.beginPath();
    pctx.arc(bx, by, 2 + (b % 3), 0, Math.PI * 2);
    pctx.stroke();
  }

  // Animated presentation submarine scaled up cleanly for inspection
  const previewSub = {
    x: 0,
    y: 0,
    pitch: Math.sin(state.elapsedTime * 1.45) * 0.14,
    propellerPhase: state.elapsedTime * 14,
    boosting: Math.sin(state.elapsedTime * 1.2) > 0.72,
    invulnTimer: 0,
  };

  pctx.save();
  pctx.translate(w * 0.43, h * 0.48 + Math.sin(state.elapsedTime * 2.1) * 6);
  pctx.scale(1.65, 1.65);
  drawSubmarineHeadlights(pctx, previewSub, null, progressData.customization);
  drawSubmarine(pctx, previewSub, state.previewModelId, progressData.customization);
  pctx.restore();
}

function openGarageFrom(returnState) {
  state.garageReturnState = returnState;
  state.previewModelId = progressData.selectedSubmarine;
  setGarageFeedback('Select a vessel, upgrade subsystem, or visual paint preset.');
  setGameState(GAME_STATES.GARAGE);
}

function setSettingsTab(tab) {
  state.settingsTab = tab === 'codex' ? 'codex' : 'achievements';
  const showCodex = state.settingsTab === 'codex';
  dom.tabAchievementsBtn.classList.toggle('is-active', !showCodex);
  dom.tabCodexBtn.classList.toggle('is-active', showCodex);
  dom.achievementsList.classList.toggle('is-hidden', showCodex);
  dom.relicCodexList.classList.toggle('is-hidden', !showCodex);
}

function refreshMenuAndSettingsUI() {
  const completedCount = [1, 2, 3].filter((id) => progressData.completedLevels[id]).length;
  const loggedRelicCount = Object.keys(progressData.discoveredRelics).length;
  const activeSub = SUBMARINE_MODELS[progressData.selectedSubmarine] || SUBMARINE_MODELS.explorer;
  dom.menuCareerSummary.textContent = `Vessel: ${activeSub.name} · Unlocked: Lvl ${progressData.unlockedLevel}/3 · Crystals: ${progressData.crystalBalance}`;
  dom.quickLaunchBtn.textContent = `Quick Launch (Lvl ${progressData.unlockedLevel})`;

  dom.toggleAudioBtn.textContent = progressData.settings.audioEnabled ? 'Audio: ON' : 'Audio: OFF';

  const stats = [
    { label: 'Unlocked Sectors', value: `${progressData.unlockedLevel} / 3` },
    { label: 'Crystal Balance', value: String(progressData.crystalBalance) },
    { label: 'Total Collected', value: String(progressData.totalCrystals) },
    { label: 'Missions Done', value: `${completedCount} / 3` },
    { label: 'Relics Logged', value: `${loggedRelicCount} / ${KNOWN_DISCOVERY_IDS.size}` },
    { label: 'Sonar Pings', value: String(progressData.totalScans || 0) },
  ];
  dom.careerStatsBox.innerHTML = stats
    .map((s) => `<div class="stat-box"><span class="stat-label">${s.label}</span><span class="stat-value">${s.value}</span></div>`)
    .join('');

  dom.achievementsList.innerHTML = ACHIEVEMENTS.map((ach) => {
    const unlocked = Boolean(progressData.achievements[ach.id]);
    return `
      <div class="ach-item ${unlocked ? 'ach-item--unlocked' : ''}">
        <div>
          <div class="ach-title">${ach.title}</div>
          <div class="ach-desc">${ach.desc}</div>
        </div>
        <span class="ach-badge ${unlocked ? '' : 'ach-badge--locked'}">${unlocked ? '★ UNLOCKED' : 'LOCKED'}</span>
      </div>
    `;
  }).join('');

  const codexRows = [];
  for (let lvl = 1; lvl <= 3; lvl++) {
    const sectorName = LEVEL_CONFIGS[lvl - 1] ? LEVEL_CONFIGS[lvl - 1].name : `SECTOR ${lvl}`;
    const list = DISCOVERY_CATALOG[lvl] || [];
    for (let r = 0; r < list.length; r++) {
      const entry = list[r];
      const found = Boolean(progressData.discoveredRelics[entry.id]);
      codexRows.push(`
        <div class="ach-item ${found ? 'ach-item--unlocked' : ''}">
          <div>
            <div class="ach-title">${found ? entry.name : `Uncharted Sector ${lvl} Relic`}</div>
            <div class="ach-desc">Sector ${lvl}: ${sectorName}${found ? ' · Recovered' : ' · Scan with [E] Sonar'}</div>
          </div>
          <span class="ach-badge ${found ? '' : 'ach-badge--locked'}">${found ? '★ CATALOGED' : 'LOCKED'}</span>
        </div>
      `);
    }
  }
  dom.relicCodexList.innerHTML = codexRows.join('');
}

function setPauseCleanPreview(clean) {
  state.pauseCleanPreview = Boolean(clean);
  dom.pauseScreen.classList.toggle('is-clean-preview', state.pauseCleanPreview);
  dom.restorePauseMenuBtn.classList.toggle('is-hidden', !state.pauseCleanPreview);
}

function exportCanvasScreenshot() {
  render();
  try {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `nautilus-inclinometer-lvl${state.selectedLevelId}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch {
    // Ignore export restriction errors
  }
}

function setGameState(nextState, reasonText = '') {
  state.gameState = nextState;
  if (nextState !== GAME_STATES.PAUSED) {
    setPauseCleanPreview(false);
  }

  dom.menuScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.MENU);
  dom.levelSelectScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.LEVEL_SELECT);
  dom.garageScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.GARAGE);
  dom.tutorialScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.TUTORIAL);
  dom.settingsScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.SETTINGS);
  dom.pauseScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.PAUSED);
  dom.gameOverScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.GAMEOVER);
  dom.victoryScreen.classList.toggle('is-hidden', nextState !== GAME_STATES.VICTORY);

  if (nextState === GAME_STATES.MENU) {
    refreshMenuAndSettingsUI();
    audioEngine.setAmbientActive(false);
  } else if (nextState === GAME_STATES.LEVEL_SELECT) {
    renderLevelSelectionCards();
    audioEngine.setAmbientActive(false);
  } else if (nextState === GAME_STATES.GARAGE) {
    setGarageTab(state.garageTab);
    renderGarageUI();
    audioEngine.setAmbientActive(false);
  } else if (nextState === GAME_STATES.SETTINGS) {
    dom.resetConfirmBox.classList.add('is-hidden');
    setSettingsTab(state.settingsTab);
    refreshMenuAndSettingsUI();
  } else if (nextState === GAME_STATES.PLAYING) {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    audioEngine.startAmbient();
    audioEngine.setAmbientActive(true);
  } else if (nextState === GAME_STATES.PAUSED) {
    keys.clear();
    audioEngine.setAmbientActive(false);
    const cfg = getCurrentLevelConfig();
    const dist = Math.round(state.worldDistance / GAME_CONFIG.pixelsPerMeter);
    const total = Math.round(cfg.trackLengthPx / GAME_CONFIG.pixelsPerMeter);
    dom.pauseLevelTitle.textContent = `Level ${cfg.id}: ${cfg.name}`;
    dom.pauseStats.textContent = `Progress: ${dist}m / ${total}m · Crystals: ${state.crystalsCollected}/${cfg.targetCrystals} · Score: ${Math.floor(state.score)}`;
  } else if (nextState === GAME_STATES.GAMEOVER) {
    keys.clear();
    audioEngine.setAmbientActive(false);
    audioEngine.playGameOver();
    dom.gameOverReason.textContent = reasonText || 'Submarine lost in the trench.';
    const cfg = getCurrentLevelConfig();
    const dist = Math.round(state.worldDistance / GAME_CONFIG.pixelsPerMeter);
    const total = Math.round(cfg.trackLengthPx / GAME_CONFIG.pixelsPerMeter);
    dom.gameOverStats.innerHTML = [
      { label: 'Sector', value: `Level ${cfg.id}` },
      { label: 'Score', value: String(Math.floor(state.score)) },
      { label: 'Distance', value: `${dist}/${total}m` },
      { label: 'Crystals', value: `${state.crystalsCollected}/${cfg.targetCrystals}` },
    ]
      .map((r) => `<div class="stat-box"><span class="stat-label">${r.label}</span><span class="stat-value">${r.value}</span></div>`)
      .join('');
  } else if (nextState === GAME_STATES.VICTORY) {
    keys.clear();
    audioEngine.setAmbientActive(false);
  }
}

function startLevel(levelId) {
  const safeId = clamp(levelId, 1, progressData.unlockedLevel);
  state.selectedLevelId = safeId;
  const levelCfg = getCurrentLevelConfig();

  // Ensure biome scenery is cached before starting loop
  getSceneryForLevel(levelCfg);

  keys.clear();
  state.worldDistance = 0;
  state.raceTime = 0;
  state.score = 0;
  state.crystalsCollected = 0;
  state.checkpointsReached = 0;
  state.discoveriesFoundRun = 0;
  state.sonar.cooldown = 0;
  state.sonar.pulseTimer = 0;
  state.sonar.originWorldX = 0;
  state.sonar.originY = 0;
  state.sonar.currentRadius = 0;
  state.envEvent.phase = 'cooldown';
  state.envEvent.cooldown = 7.5;
  state.envEvent.timer = 0;
  state.envEvent.duration = 0;
  state.envEvent.eventIndex = 0;
  state.envEvent.activeProfile = null;
  state.envEvent.envelope = 0;
  state.sub = createSubmarine();
  state.track = generateRaceTrack(levelCfg);
  state.shakeTimer = 0;
  state.flashAlpha = 0;
  state.transitionAlpha = 0.75;
  state.bannerTimer = 0;
  particlePool.clear();
  floatingTextPool.clear();

  setGameState(GAME_STATES.PLAYING);
  showBanner(`LEVEL ${levelCfg.id}: ${levelCfg.name} · GO!`, '#6cf3ff');
}

// --- Input & Lifecycle Handlers ---

const CONTROL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyE',
]);

function handleKeyDown(e) {
  if (CONTROL_KEYS.has(e.code)) e.preventDefault();

  if (e.code === 'Escape' && !e.repeat) {
    if (state.gameState === GAME_STATES.PLAYING) {
      setGameState(GAME_STATES.PAUSED);
    } else if (state.gameState === GAME_STATES.PAUSED) {
      setGameState(GAME_STATES.PLAYING);
    } else if (state.gameState === GAME_STATES.GARAGE) {
      setGameState(state.garageReturnState || GAME_STATES.MENU);
    } else if (
      state.gameState === GAME_STATES.LEVEL_SELECT ||
      state.gameState === GAME_STATES.TUTORIAL ||
      state.gameState === GAME_STATES.SETTINGS
    ) {
      setGameState(GAME_STATES.MENU);
    }
    return;
  }

  if (e.code === 'KeyR' && !e.repeat) {
    if (
      state.gameState === GAME_STATES.PAUSED ||
      state.gameState === GAME_STATES.GAMEOVER ||
      state.gameState === GAME_STATES.VICTORY
    ) {
      startLevel(state.selectedLevelId);
      return;
    }
  }

  if (e.code === 'Enter' && !e.repeat) {
    if (state.gameState === GAME_STATES.GAMEOVER || state.gameState === GAME_STATES.VICTORY) {
      startLevel(state.selectedLevelId);
      return;
    }
    if (state.gameState === GAME_STATES.MENU) {
      setGameState(GAME_STATES.LEVEL_SELECT);
      return;
    }
  }

  if (e.code === 'KeyE' && !e.repeat && state.gameState === GAME_STATES.PLAYING) {
    triggerSonarPulse();
    return;
  }

  if (e.code === 'KeyH' && !e.repeat && state.gameState === GAME_STATES.PAUSED) {
    setPauseCleanPreview(!state.pauseCleanPreview);
    return;
  }

  keys.add(e.code);
}

function handleKeyUp(e) {
  keys.delete(e.code);
}

function handleWindowBlur() {
  keys.clear();
}

function handleVisibilityChange() {
  if (document.hidden) {
    keys.clear();
    if (state.gameState === GAME_STATES.PLAYING) {
      setGameState(GAME_STATES.PAUSED);
    }
    audioEngine.setAmbientActive(false);
  } else if (state.gameState === GAME_STATES.PLAYING) {
    audioEngine.setAmbientActive(true);
  }
}

function bindEvents() {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleWindowBlur);
  window.addEventListener('resize', handleResize);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  dom.openLevelsBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.LEVEL_SELECT);
  });
  dom.quickLaunchBtn.addEventListener('click', () => {
    audioEngine.playClick();
    startLevel(progressData.unlockedLevel);
  });
  dom.openGarageBtn.addEventListener('click', () => {
    audioEngine.playClick();
    openGarageFrom(GAME_STATES.MENU);
  });
  dom.howToPlayBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.TUTORIAL);
  });
  dom.openSettingsBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.SETTINGS);
  });
  dom.levelsGarageBtn.addEventListener('click', () => {
    audioEngine.playClick();
    openGarageFrom(GAME_STATES.LEVEL_SELECT);
  });
  dom.levelsBackBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.MENU);
  });
  dom.garageDeployBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.LEVEL_SELECT);
  });
  dom.garageBackBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(state.garageReturnState || GAME_STATES.MENU);
  });
  dom.tabUpgradesBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGarageTab('upgrades');
  });
  dom.tabCustomizeBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGarageTab('customize');
  });
  dom.tutorialLevelsBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.LEVEL_SELECT);
  });
  dom.tutorialBackBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.MENU);
  });
  dom.settingsBackBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.MENU);
  });
  dom.tabAchievementsBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setSettingsTab('achievements');
  });
  dom.tabCodexBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setSettingsTab('codex');
  });

  dom.toggleAudioBtn.addEventListener('click', () => {
    progressData.settings.audioEnabled = !progressData.settings.audioEnabled;
    saveProgress(progressData);
    if (!progressData.settings.audioEnabled) {
      audioEngine.stopAmbient();
    } else {
      audioEngine.playClick();
    }
    refreshMenuAndSettingsUI();
  });

  dom.resetProgressBtn.addEventListener('click', () => {
    dom.resetConfirmBox.classList.remove('is-hidden');
  });
  dom.cancelResetBtn.addEventListener('click', () => {
    dom.resetConfirmBox.classList.add('is-hidden');
  });
  dom.confirmResetBtn.addEventListener('click', () => {
    resetSavedProgress();
    dom.resetConfirmBox.classList.add('is-hidden');
  });

  dom.resumeBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.PLAYING);
  });
  dom.pauseRestartBtn.addEventListener('click', () => {
    audioEngine.playClick();
    startLevel(state.selectedLevelId);
  });
  dom.pauseLevelsBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.LEVEL_SELECT);
  });
  dom.pauseMenuBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.MENU);
  });
  dom.cleanPreviewBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setPauseCleanPreview(true);
  });
  dom.restorePauseMenuBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setPauseCleanPreview(false);
  });
  dom.saveScreenshotBtn.addEventListener('click', () => {
    audioEngine.playClick();
    exportCanvasScreenshot();
  });

  dom.retryBtn.addEventListener('click', () => {
    audioEngine.playClick();
    startLevel(state.selectedLevelId);
  });
  dom.gameOverLevelsBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.LEVEL_SELECT);
  });
  dom.gameOverMenuBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.MENU);
  });

  dom.nextLevelBtn.addEventListener('click', () => {
    audioEngine.playClick();
    startLevel(Math.min(3, state.selectedLevelId + 1));
  });
  dom.playAgainBtn.addEventListener('click', () => {
    audioEngine.playClick();
    startLevel(state.selectedLevelId);
  });
  dom.victoryGarageBtn.addEventListener('click', () => {
    audioEngine.playClick();
    openGarageFrom(GAME_STATES.VICTORY);
  });
  dom.victoryLevelsBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.LEVEL_SELECT);
  });
  dom.victoryMenuBtn.addEventListener('click', () => {
    audioEngine.playClick();
    setGameState(GAME_STATES.MENU);
  });
}

function cleanup() {
  if (state.rafId) window.cancelAnimationFrame(state.rafId);
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('keyup', handleKeyUp);
  window.removeEventListener('blur', handleWindowBlur);
  window.removeEventListener('resize', handleResize);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  window.removeEventListener('beforeunload', cleanup);
  audioEngine.cleanup();
}

// --- Main Update & Render Loop ---

function update(dt) {
  if (state.gameState === GAME_STATES.PAUSED) return;

  state.elapsedTime += dt;
  if (state.transitionAlpha > 0) {
    state.transitionAlpha = Math.max(0, state.transitionAlpha - dt * 1.8);
  }
  if (state.achievementTimer > 0) {
    state.achievementTimer = Math.max(0, state.achievementTimer - dt);
  }

  const levelCfg = getCurrentLevelConfig();
  const isPlaying = state.gameState === GAME_STATES.PLAYING;
  const activeSpeed = isPlaying ? state.sub.vx : GAME_CONFIG.menuCruiseSpeed;

  state.bgScrollDistance += activeSpeed * dt;
  updateAmbientEffects(dt, activeSpeed, levelCfg);
  particlePool.update(dt);
  floatingTextPool.update(dt);

  if (!isPlaying) {
    state.sub.propellerPhase += 12 * dt;
    state.sub.y = 248 + Math.sin(state.elapsedTime * 1.8) * 10;
    state.sub.pitch = Math.sin(state.elapsedTime * 1.4) * 0.05;
    return;
  }

  state.raceTime += dt;
  updateEnvironmentalEvents(dt, levelCfg);
  updateSubmarinePhysics(dt, levelCfg);
  state.worldDistance += state.sub.vx * dt;
  state.score += state.sub.vx * dt * 0.08 * levelCfg.scoreMult;

  updateTrackEntities(dt, levelCfg);
  checkCollisions(levelCfg);
  updateSonarAndDiscoveries(dt, levelCfg);

  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.4);
  if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);

  if (state.sub.hull <= 0) {
    setGameState(GAME_STATES.GAMEOVER, 'Hull integrity breached by trench hazards.');
  } else if (state.sub.oxygen <= 0) {
    setGameState(GAME_STATES.GAMEOVER, 'Life-support oxygen reserves depleted.');
  }
}

function render() {
  const levelCfg = getCurrentLevelConfig();
  const scenery = getSceneryForLevel(levelCfg);

  ctx.save();

  if (state.shakeTimer > 0 && state.gameState === GAME_STATES.PLAYING) {
    const mag = (state.shakeTimer / 0.32) * 6;
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  // 1. Biome Backdrop & Light Rays
  drawDeepSeaBackground(levelCfg);
  drawLightRays(levelCfg);

  // 2. Far Seamounts & Haze
  drawParallaxTileLayer(scenery.layers.far);
  drawDepthHaze(260, 440, 0.24, levelCfg.palette.emberMode);

  // 3. Mid-Depth Ridge, Kelp & Creatures
  drawCreatures(levelCfg);
  drawSeaPlantsForLayer(scenery, 'mid', scenery.layers.mid.factor);
  drawParallaxTileLayer(scenery.layers.mid);
  drawDepthHaze(360, 500, 0.16, levelCfg.palette.emberMode);

  // 4. Environment Particles
  drawAmbientParticles(levelCfg);

  // 5. Reef / Volcanic Seabed & Sea Plants
  drawSeaPlantsForLayer(scenery, 'reef', scenery.layers.reef.factor);
  drawParallaxTileLayer(scenery.layers.reef);

  // 6. Track Obstacles, Crystals, Vents, Currents & Submarine
  if (
    state.track &&
    (state.gameState === GAME_STATES.PLAYING ||
      state.gameState === GAME_STATES.PAUSED ||
      state.gameState === GAME_STATES.GAMEOVER ||
      state.gameState === GAME_STATES.VICTORY)
  ) {
    drawTrackEntities(levelCfg);
    drawEnvironmentalEventEffects();
  }

  drawSubmarineHeadlights(ctx, state.sub, levelCfg);
  particlePool.draw();
  drawSubmarine(ctx, state.sub);

  if (state.gameState === GAME_STATES.GARAGE) {
    renderGaragePreview();
  }

  // 7. Bubbles & Foreground Silhouette
  drawBubbles(levelCfg);
  drawSeaPlantsForLayer(scenery, 'fg', scenery.layers.fg.factor);
  drawParallaxTileLayer(scenery.layers.fg);

  // 8. Reduced Visibility Spotlight & Vignette
  if (state.gameState === GAME_STATES.PLAYING || state.gameState === GAME_STATES.PAUSED) {
    drawReducedVisibilityOverlay(levelCfg, state.sub);
    drawSonarOverlay();
  }
  drawUnderwaterVignette();

  if (state.flashAlpha > 0) {
    ctx.fillStyle = `rgba(255, 70, 70, ${state.flashAlpha})`;
    ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  }

  if (state.transitionAlpha > 0) {
    ctx.fillStyle = `rgba(2, 12, 22, ${state.transitionAlpha})`;
    ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  }

  // 9. Popups & HUD
  if (state.gameState === GAME_STATES.PLAYING || state.gameState === GAME_STATES.PAUSED) {
    floatingTextPool.draw();
    drawHUD(levelCfg);
  }

  ctx.restore();
}

function gameLoop(timestamp) {
  const rawDt = state.lastTimestamp ? (timestamp - state.lastTimestamp) / 1000 : 0;
  const dt = Math.min(rawDt, 0.05);
  state.lastTimestamp = timestamp;

  update(dt);
  render();

  state.rafId = window.requestAnimationFrame(gameLoop);
}

function initGame() {
  handleResize();
  // Pre-warm Level 1 scenery for instant menu backdrop
  getSceneryForLevel(LEVEL_CONFIGS[0]);
  state.track = generateRaceTrack(LEVEL_CONFIGS[0]);
  refreshMenuAndSettingsUI();
  bindEvents();
  window.addEventListener('beforeunload', cleanup);
  setGameState(GAME_STATES.MENU);
  state.rafId = window.requestAnimationFrame(gameLoop);
}

initGame();
