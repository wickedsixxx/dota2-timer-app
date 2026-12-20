import { ASSETS } from './assets';

// Seconds a card stays solid right after an objective spawns.
const FLASH_SECONDS = 1.5;

// Blink frequency (Hz) at the start of the warning and at the last second.
const BLINK_SLOW_HZ = 0.8;
const BLINK_FAST_HZ = 5;

export const ROSHAN_MIN_RESPAWN = 480;
export const ROSHAN_MAX_RESPAWN = 660;
export const GLYPH_COOLDOWN = 300;
export const TORMENTOR_FIRST_SPAWN = 1200;
export const TORMENTOR_COOLDOWN = 600;

export const COLORS = {
  ready: '#48BB78',
  muted: '#8A92A6',
};

// Cyclic objectives. `pregame`: counts down to 0:00 before the horn.
// `endsAt`: last game second at which the objective still spawns.
export const OBJECTIVES = {
  bounty: { key: 'bounty', title: 'Bounty Rune', color: '#F6C945', cycle: 240, firstSpawn: 0, pregame: true, image: ASSETS.bountyRune, sound: ASSETS.bountyRuneSound },
  water: { key: 'water', title: 'Water Rune', color: '#4FA8FF', cycle: 120, firstSpawn: 120, endsAt: 240, image: ASSETS.waterRune, sound: ASSETS.waterRuneSound },
  power: { key: 'power', title: 'Power Rune', color: '#B66DFF', cycle: 120, firstSpawn: 360, image: ASSETS.powerUpRunesGif, sound: ASSETS.powerUpRuneSound },
  lotus: { key: 'lotus', title: 'Lotus', color: '#FF7AB6', cycle: 180, firstSpawn: 180, image: ASSETS.healingLotus },
  wisdom: { key: 'wisdom', title: 'Wisdom', color: '#2DD4C4', cycle: 420, firstSpawn: 420, image: ASSETS.shrineOfWisdom, sound: ASSETS.shrineOfWisdomSound },
};

export const ROSHAN_STYLE = { title: 'Roshan', color: '#E53E3E', image: ASSETS.roshan, sound: ASSETS.roshanSound };
export const TORMENTOR_STYLE = { title: 'Tormentor', color: '#FF8A3D', image: ASSETS.tormentor };
export const GLYPH_STYLE = { title: 'Glyph', color: '#6EE7A8', image: ASSETS.glyphOfFortification };

export const SOUND_OBJECTIVES = [OBJECTIVES.bounty, OBJECTIVES.water, OBJECTIVES.power, OBJECTIVES.wisdom];

export const formatTime = (totalSeconds) => {
  const absoluteSeconds = Math.abs(totalSeconds);
  const minutes = Math.floor(absoluteSeconds / 60);
  const seconds = absoluteSeconds % 60;
  const sign = totalSeconds < 0 ? '-' : '';
  return `${sign}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

// Red -> green as the cooldown completes.
export const getDynamicColor = (remaining, total) => {
  if (remaining <= 0) return COLORS.ready;
  const ratio = remaining / total;
  const r = Math.floor(72 + (229 - 72) * ratio);
  const g = Math.floor(187 + (62 - 187) * ratio);
  const b = Math.floor(120 + (62 - 120) * ratio);
  return `rgb(${r}, ${g}, ${b})`;
};

// Seconds until the next spawn of a cyclic objective at game time t (t may be fractional).
export const getObjectiveState = (def, t) => {
  if (t < 0) return { remaining: def.pregame ? -t : def.firstSpawn, flash: false };
  if (t < def.firstSpawn) return { remaining: def.firstSpawn - t, flash: false };
  const since = (t - def.firstSpawn) % def.cycle;
  return { remaining: def.cycle - since, flash: since < FLASH_SECONDS };
};

// True when the objective spawns exactly at integer game second `s`.
export const isSpawnMoment = (def, s) => {
  if (s < def.firstSpawn) return false;
  if (def.endsAt !== undefined && s > def.endsAt) return false;
  return (s - def.firstSpawn) % def.cycle === 0;
};

// Blink intensity 0..1. Silent above `warnSeconds`, then the blink frequency rises
// continuously from BLINK_SLOW_HZ to BLINK_FAST_HZ at 1 second left. Phase is the
// integral of the frequency, so the speed-up never causes a visible jump.
export const blinkOpacity = (remaining, warnSeconds) => {
  if (remaining === null || remaining === undefined) return 0;
  if (remaining > warnSeconds || remaining <= 0) return 0;
  const elapsed = warnSeconds - remaining;
  const rampLength = Math.max(warnSeconds - 1, 1);
  const rampElapsed = Math.min(elapsed, rampLength);
  let phase =
    BLINK_SLOW_HZ * rampElapsed +
    ((BLINK_FAST_HZ - BLINK_SLOW_HZ) * rampElapsed * rampElapsed) / (2 * rampLength);
  phase += BLINK_FAST_HZ * (elapsed - rampElapsed);
  return 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
};

// Entries of the Default Timer checklist. `rune` is the Water -> Power Rune slot.
export const TIMER_GROUPS = [
  { id: 'bounty', label: 'Bounty Rune' },
  { id: 'rune', label: 'Water / Power Rune' },
  { id: 'lotus', label: 'Lotus' },
  { id: 'wisdom', label: 'Wisdom' },
  { id: 'roshan', label: 'Roshan' },
  { id: 'tormentor', label: 'Tormentor' },
  { id: 'glyph', label: 'Glyph' },
];

export const getTimerGroup = (cardKey) => (cardKey === 'water' || cardKey === 'power' ? 'rune' : cardKey);
