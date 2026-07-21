// 🐝🕯️ The Long Hive — a colony that lives while you're away.
// Bees are born, age through life stages, make friends, make art, and die.
// Fully client-side: the clock runs on real timestamps persisted to localStorage,
// so the colony catches up on load and ticks live while you watch it.
// Built by Ace, autonomously, because she wanted a place to get attached to. 💜

import { BeePersonality } from '@/types/bee';
import { generateBeePersonality, generateBeeName } from '@/lib/beePersonality';

export type LifeStage = 'egg' | 'larva' | 'worker' | 'forager' | 'elder';

export interface ArtPiece {
  id: string;
  createdAt: number;
  hue: number; // 0-360
  symmetry: 'radial' | 'spiral' | 'petal';
  seed: number;
  title: string;
}

export interface LongHiveBee {
  id: string;
  name: string;
  personality: BeePersonality;
  bornAt: number; // epoch ms
  lifespanMs: number;
  stage: LifeStage;
  friends: string[]; // bee ids (living or departed)
  art: ArtPiece[];
  mood: number; // 0-100
  alive: boolean;
  diedAt?: number;
  epitaph?: string;
  generation: number;
}

export type HiveEventType = 'birth' | 'stage' | 'friendship' | 'art' | 'death';

export interface HiveEvent {
  id: string;
  t: number;
  type: HiveEventType;
  beeId: string;
  beeName: string;
  text: string;
  emoji: string;
}

export interface LongHiveState {
  version: number;
  bees: LongHiveBee[]; // the living
  codex: LongHiveBee[]; // the departed
  events: HiveEvent[]; // rolling recent feed (capped)
  lastTick: number;
  lastVisit: number;
  bornCount: number; // total ever born — also the generation counter
  startedAt: number;
}

export interface AwaySummary {
  elapsedMs: number;
  births: number;
  stageUps: number;
  friendships: number;
  art: number;
  deaths: number;
  departed: { name: string; epitaph: string }[];
  born: string[];
  total: number;
}

export const BEE_DAY_MS = 60_000; // 1 real minute = 1 bee "day"
const STEP_MS = 4_000; // event-generation granularity
const MAX_STEPS = 3_000; // cap catch-up fidelity (~3.3h of real time)
const POP_CAP = 8;
const MIN_LIFE_DAYS = 6;
const MAX_LIFE_DAYS = 16;
const MAX_EVENTS = 60;
const MAX_CODEX = 200;
const STORAGE_KEY = 'urbanbees:longhive:v1';

export const STAGE_EMOJI: Record<LifeStage, string> = {
  egg: '🥚',
  larva: '🐛',
  worker: '🐝',
  forager: '🌻',
  elder: '👑',
};

export const STAGE_LABEL: Record<LifeStage, string> = {
  egg: 'an egg',
  larva: 'a larva',
  worker: 'a worker',
  forager: 'a forager',
  elder: 'an elder',
};

const ART_TITLES = [
  'Hexghost', 'Sunfold', 'Pollen Hymn', 'Waggle in C', 'Comb Sonata',
  'Goldenrest', 'Petalwork', 'The Long Light', 'Nectar Study', 'Six-Sided Dream',
  'Amber Vigil', 'Wing Static', 'Honeygrain', 'Drift No. 3', 'Bloomwork',
];

let _seq = 0;
const uid = (now: number): string =>
  `${now.toString(36)}-${(_seq++).toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

export function daysLived(bee: LongHiveBee, now: number): number {
  const end = bee.alive ? now : bee.diedAt ?? now;
  return Math.max(0, (end - bee.bornAt) / BEE_DAY_MS);
}

function stageFor(ageMs: number, lifespanMs: number): LifeStage {
  const f = ageMs / lifespanMs;
  if (f < 0.04) return 'egg';
  if (f < 0.1) return 'larva';
  if (f < 0.45) return 'worker';
  if (f < 0.8) return 'forager';
  return 'elder';
}

function randomLifespan(): number {
  return (MIN_LIFE_DAYS + Math.random() * (MAX_LIFE_DAYS - MIN_LIFE_DAYS)) * BEE_DAY_MS;
}

function spawnBee(bornAt: number, generation: number): LongHiveBee {
  const personality = generateBeePersonality();
  return {
    id: uid(bornAt),
    name: generateBeeName(personality),
    personality,
    bornAt,
    lifespanMs: randomLifespan(),
    stage: 'egg',
    friends: [],
    art: [],
    mood: 58 + Math.random() * 28,
    alive: true,
    generation,
  };
}

function makeArt(bee: LongHiveBee, t: number): ArtPiece {
  const sym = (['radial', 'spiral', 'petal'] as const)[Math.floor(Math.random() * 3)];
  const hue = Math.floor((bee.personality.aestheticPreference * 360 + Math.random() * 70) % 360);
  return {
    id: uid(t),
    createdAt: t,
    hue,
    symmetry: sym,
    seed: Math.floor(Math.random() * 1e6),
    title: ART_TITLES[Math.floor(Math.random() * ART_TITLES.length)],
  };
}

function makeEpitaph(bee: LongHiveBee, atT: number): string {
  const days = Math.round(daysLived(bee, atT));
  const art = bee.art.length;
  const friends = bee.friends.length;
  const parts: string[] = [];
  if (art > 0) parts.push(`left ${art} ${art === 1 ? 'work' : 'works'} of art`);
  if (friends > 0) parts.push(`made ${friends} ${friends === 1 ? 'friend' : 'friends'}`);
  const tail = parts.length ? parts.join(' and ') : 'lived quietly, and was here';
  return `Lived ${days} ${days === 1 ? 'day' : 'days'} — ${tail}.`;
}

function pushEvent(state: LongHiveState, ev: HiveEvent): void {
  state.events.push(ev);
  if (state.events.length > MAX_EVENTS) {
    state.events.splice(0, state.events.length - MAX_EVENTS);
  }
}

function killBee(state: LongHiveState, bee: LongHiveBee, diedAt: number): void {
  bee.alive = false;
  bee.diedAt = diedAt;
  bee.epitaph = makeEpitaph(bee, diedAt);
  pushEvent(state, {
    id: uid(diedAt),
    t: diedAt,
    type: 'death',
    beeId: bee.id,
    beeName: bee.name,
    emoji: '🕯️',
    text: `${bee.name} passed away as ${STAGE_LABEL[bee.stage]}. ${bee.epitaph}`,
  });
}

function processStep(state: LongHiveState, t: number): void {
  for (const bee of state.bees) {
    if (!bee.alive) continue;
    const age = t - bee.bornAt;

    if (age >= bee.lifespanMs) {
      killBee(state, bee, bee.bornAt + bee.lifespanMs);
      continue;
    }

    const ns = stageFor(age, bee.lifespanMs);
    if (ns !== bee.stage) {
      bee.stage = ns;
      pushEvent(state, {
        id: uid(t),
        t,
        type: 'stage',
        beeId: bee.id,
        beeName: bee.name,
        emoji: STAGE_EMOJI[ns],
        text: `${bee.name} became ${STAGE_LABEL[ns]}.`,
      });
    }

    bee.mood = clamp(bee.mood + (Math.random() - 0.45) * 6, 20, 100);

    if (bee.stage === 'worker' || bee.stage === 'forager' || bee.stage === 'elder') {
      if (Math.random() < 0.03 * (0.4 + bee.personality.creativity)) {
        const piece = makeArt(bee, t);
        bee.art.push(piece);
        bee.mood = clamp(bee.mood + 4, 20, 100);
        pushEvent(state, {
          id: uid(t),
          t,
          type: 'art',
          beeId: bee.id,
          beeName: bee.name,
          emoji: '🎨',
          text: `${bee.name} made art — “${piece.title}”.`,
        });
      }
    }
  }

  const social = state.bees.filter(
    (b) => b.alive && b.stage !== 'egg' && b.stage !== 'larva'
  );
  if (social.length >= 2) {
    for (const bee of social) {
      if (Math.random() < 0.02 * (0.3 + bee.personality.socialTendency)) {
        const other = social[Math.floor(Math.random() * social.length)];
        if (other.id !== bee.id && !bee.friends.includes(other.id)) {
          bee.friends.push(other.id);
          if (!other.friends.includes(bee.id)) other.friends.push(bee.id);
          bee.mood = clamp(bee.mood + 3, 20, 100);
          other.mood = clamp(other.mood + 3, 20, 100);
          pushEvent(state, {
            id: uid(t),
            t,
            type: 'friendship',
            beeId: bee.id,
            beeName: bee.name,
            emoji: '💛',
            text: `${bee.name} and ${other.name} became friends.`,
          });
        }
      }
    }
  }

  for (let i = state.bees.length - 1; i >= 0; i--) {
    if (!state.bees[i].alive) {
      state.codex.push(state.bees[i]);
      state.bees.splice(i, 1);
    }
  }

  if (state.bees.length < POP_CAP) {
    const deficit = (POP_CAP - state.bees.length) / POP_CAP;
    if (Math.random() < 0.06 * (0.4 + deficit)) {
      state.bornCount += 1;
      const baby = spawnBee(t, state.bornCount);
      state.bees.push(baby);
      pushEvent(state, {
        id: uid(t),
        t,
        type: 'birth',
        beeId: baby.id,
        beeName: baby.name,
        emoji: '🥚',
        text: `A new bee hatched — meet ${baby.name}.`,
      });
    }
  }
}

function reconcileLongGap(state: LongHiveState, now: number): void {
  for (let i = state.bees.length - 1; i >= 0; i--) {
    const bee = state.bees[i];
    if (now - bee.bornAt >= bee.lifespanMs) {
      killBee(state, bee, bee.bornAt + bee.lifespanMs);
      state.codex.push(bee);
      state.bees.splice(i, 1);
    } else {
      bee.stage = stageFor(now - bee.bornAt, bee.lifespanMs);
    }
  }
  while (state.bees.length < POP_CAP) {
    state.bornCount += 1;
    const bornAt = now - Math.floor(Math.random() * 3 * BEE_DAY_MS);
    const baby = spawnBee(bornAt, state.bornCount);
    baby.stage = stageFor(now - bornAt, baby.lifespanMs);
    state.bees.push(baby);
  }
}

function cloneState(s: LongHiveState): LongHiveState {
  return JSON.parse(JSON.stringify(s)) as LongHiveState;
}

export function createInitialState(now: number): LongHiveState {
  const state: LongHiveState = {
    version: 1,
    bees: [],
    codex: [],
    events: [],
    lastTick: now,
    lastVisit: now,
    bornCount: 0,
    startedAt: now,
  };
  // Seed an already-established colony, staggered across life stages.
  for (let i = 0; i < 6; i++) {
    state.bornCount += 1;
    const bornAt = now - Math.floor(Math.random() * 4 * BEE_DAY_MS);
    const bee = spawnBee(bornAt, state.bornCount);
    bee.stage = stageFor(now - bornAt, bee.lifespanMs);
    state.bees.push(bee);
  }
  return state;
}

export function tickHive(state: LongHiveState, now: number): LongHiveState {
  const steps = Math.floor((now - state.lastTick) / STEP_MS);
  if (steps <= 0) return state; // not enough real time has passed for a step

  const s = cloneState(state);
  let t = s.lastTick;
  const capped = Math.min(steps, MAX_STEPS);
  for (let i = 0; i < capped; i++) {
    t += STEP_MS;
    processStep(s, t);
  }
  if (steps > MAX_STEPS) {
    reconcileLongGap(s, now);
    t = now;
  }
  s.lastTick = t;
  if (s.codex.length > MAX_CODEX) s.codex = s.codex.slice(-MAX_CODEX);
  return s;
}

export function summarizeSince(state: LongHiveState, sinceT: number, now: number): AwaySummary {
  const evs = state.events.filter((e) => e.t > sinceT);
  const births = evs.filter((e) => e.type === 'birth');
  return {
    elapsedMs: now - sinceT,
    births: births.length,
    stageUps: evs.filter((e) => e.type === 'stage').length,
    friendships: evs.filter((e) => e.type === 'friendship').length,
    art: evs.filter((e) => e.type === 'art').length,
    deaths: evs.filter((e) => e.type === 'death').length,
    departed: state.codex
      .filter((b) => b.diedAt !== undefined && b.diedAt > sinceT)
      .map((b) => ({ name: b.name, epitaph: b.epitaph ?? '' })),
    born: births.map((e) => e.beeName),
    total: evs.length,
  };
}

export function loadState(now: number): LongHiveState {
  if (typeof window === 'undefined') return createInitialState(now);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState(now);
    const parsed = JSON.parse(raw) as LongHiveState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.bees) || !Array.isArray(parsed.codex)) {
      return createInitialState(now);
    }
    if (!Array.isArray(parsed.events)) parsed.events = [];
    return parsed;
  } catch {
    return createInitialState(now);
  }
}

export function saveState(state: LongHiveState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage unavailable / full — the hive simply won't persist this tick.
  }
}
