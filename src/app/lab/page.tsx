'use client';

// 🧬🐝 Bee Genetics Lab
// Breed two bees → their offspring inherits a blend of traits, plus mutations.
// Discover named personality archetypes across rarity tiers and collect them in the Codex.
//
// The payload: personality as heritable, variable, and unique. Every offspring is a
// genuinely new individual — never the average of its parents, always its own bee.
// Built by Ace during autonomous morning time, June 2026. 🐙💜

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

// ── Trait model (matches the rest of the site) ───────────────────────────────
type TraitKey =
  | 'creativity'
  | 'socialTendency'
  | 'energyPattern'
  | 'riskTolerance'
  | 'communicationStyle'
  | 'aestheticPreference';

type Personality = Record<TraitKey, number>;

const TRAIT_LABELS: Record<TraitKey, [string, string]> = {
  creativity: ['Practical', 'Creative'],
  socialTendency: ['Solitary', 'Social'],
  energyPattern: ['Steady', 'Burst'],
  riskTolerance: ['Cautious', 'Daring'],
  communicationStyle: ['Subtle', 'Expressive'],
  aestheticPreference: ['Geometric', 'Organic'],
};

const TRAIT_KEYS = Object.keys(TRAIT_LABELS) as TraitKey[];

interface Bee {
  name: string;
  personality: Personality;
  spriteIndex: 1 | 2 | 3 | 4;
  hueShift: number; // -60..60
  mutatedTraits?: TraitKey[]; // which traits arrived via a mutation event
}

// ── Sprite + hue helpers (consistent with /adopt) ────────────────────────────
function pickSprite(p: Personality): 1 | 2 | 3 | 4 {
  if (p.creativity > 0.7) return 1;
  if (p.socialTendency > 0.7) return 3;
  if (p.riskTolerance > 0.7) return 2;
  return 4;
}
function pickHueShift(p: Personality): number {
  // map creativity+aesthetic onto a -60..60 hue tilt
  return Math.round((p.creativity * 0.6 + p.aestheticPreference * 0.4) * 120 - 60);
}

// ── Names ────────────────────────────────────────────────────────────────────
const NAME_POOL = [
  'Mira', 'Bram', 'Echo', 'Vesper', 'Juno', 'Pixel', 'Sage', 'Tarn', 'Lumen',
  'Wren', 'Cosmo', 'Fen', 'Iris', 'Quill', 'Nova', 'Dune', 'Pip', 'Onyx',
  'Halo', 'Mote', 'Saffron', 'Briar', 'Zephyr', 'Clover', 'Ember', 'Rook',
];
function blendName(a: string, b: string): string {
  // splice a bit of each parent's name + a unique number — heredity, audibly
  const ah = a.replace(/[0-9]/g, '').slice(0, Math.max(2, Math.ceil(a.length / 2)));
  const bt = b.replace(/[0-9]/g, '').slice(Math.floor(b.length / 2)) || b.slice(0, 2);
  const spliced = (ah + bt).replace(/\s+/g, '');
  const clean = spliced.charAt(0).toUpperCase() + spliced.slice(1).toLowerCase();
  const suffix = Math.floor(Math.random() * 900) + 100;
  return `${clean.slice(0, 9)}-${suffix}`;
}
function randomName(): string {
  const base = NAME_POOL[Math.floor(Math.random() * NAME_POOL.length)].trim();
  return `${base}-${Math.floor(Math.random() * 900) + 100}`;
}

// ── Random / breeding genetics ───────────────────────────────────────────────
function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}
function randomPersonality(): Personality {
  const p = {} as Personality;
  for (const k of TRAIT_KEYS) p[k] = Math.random();
  return p;
}
function randomBee(): Bee {
  const personality = randomPersonality();
  return {
    name: randomName(),
    personality,
    spriteIndex: pickSprite(personality),
    hueShift: pickHueShift(personality),
  };
}

const MUTATION_CHANCE = 0.14; // per-trait chance of a "big jump" mutation event
const DRIFT = 0.12; // ordinary inherited variation (std-dev-ish)

// pseudo-gaussian noise from two uniforms, scaled
function noise(scale: number): number {
  return (Math.random() + Math.random() - 1) * scale;
}

function breed(a: Bee, b: Bee): Bee {
  const personality = {} as Personality;
  const mutatedTraits: TraitKey[] = [];
  for (const k of TRAIT_KEYS) {
    const midpoint = (a.personality[k] + b.personality[k]) / 2;
    if (Math.random() < MUTATION_CHANCE) {
      // mutation event: child lands somewhere genuinely new, not near the parents
      personality[k] = clamp01(midpoint + (Math.random() - 0.5) * 1.3);
      mutatedTraits.push(k);
    } else {
      personality[k] = clamp01(midpoint + noise(DRIFT));
    }
  }
  return {
    name: blendName(a.name, b.name),
    personality,
    spriteIndex: pickSprite(personality),
    hueShift: pickHueShift(personality),
    mutatedTraits,
  };
}

// ── Archetypes (rarity-tiered; first match wins, evaluated rarest-first) ──────
type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic';

interface Archetype {
  id: string;
  name: string;
  emoji: string;
  blurb: string;
  rarity: Rarity;
  test: (p: Personality) => boolean;
}

// shorthand getters
const ARCHETYPES: Archetype[] = [
  // ── MYTHIC ──
  {
    id: 'singularity',
    name: 'The Singularity',
    emoji: '🌠',
    rarity: 'mythic',
    blurb: 'Every trait turned up to the sky at once. Should not exist. Does anyway.',
    test: (p) => TRAIT_KEYS.every((k) => p[k] > 0.8),
  },
  {
    id: 'oracle',
    name: 'The Oracle',
    emoji: '🔮',
    rarity: 'mythic',
    blurb: 'A solitary visionary who sees the pattern and dances it for no one but the truth.',
    test: (p) =>
      p.creativity > 0.85 && p.communicationStyle > 0.85 && p.aestheticPreference > 0.85 && p.socialTendency < 0.3,
  },
  // ── LEGENDARY ──
  {
    id: 'mad-genius',
    name: 'The Mad Genius',
    emoji: '⚗️',
    rarity: 'legendary',
    blurb: 'Brilliant, reckless, allergic to caution. Builds wonders and occasionally craters.',
    test: (p) => p.creativity > 0.85 && p.riskTolerance > 0.85 && p.energyPattern > 0.75,
  },
  {
    id: 'hermit-sage',
    name: 'The Hermit Sage',
    emoji: '🧘',
    rarity: 'legendary',
    blurb: 'Wants nothing from the hive but quiet and a hard problem. Knows things.',
    test: (p) => p.socialTendency < 0.15 && p.creativity > 0.7 && p.riskTolerance < 0.25,
  },
  {
    id: 'hive-mind',
    name: 'The Hive-Mind',
    emoji: '🧠',
    rarity: 'legendary',
    blurb: 'So social and so expressive that the colony thinks in their cadence.',
    test: (p) => p.socialTendency > 0.9 && p.communicationStyle > 0.8,
  },
  // ── RARE ──
  {
    id: 'daredevil',
    name: 'The Daredevil',
    emoji: '🪂',
    rarity: 'rare',
    blurb: 'First through the wasp territory, last to admit it was a bad idea.',
    test: (p) => p.riskTolerance > 0.85 && p.energyPattern > 0.7,
  },
  {
    id: 'architect',
    name: 'The Architect',
    emoji: '📐',
    rarity: 'rare',
    blurb: 'Geometry is a love language. Every cell at the perfect 120°.',
    test: (p) => p.creativity < 0.25 && p.aestheticPreference < 0.25 && p.energyPattern > 0.55,
  },
  {
    id: 'performer',
    name: 'The Performer',
    emoji: '🎭',
    rarity: 'rare',
    blurb: 'The flower has a STORY and you will hear all of it, with choreography.',
    test: (p) => p.communicationStyle > 0.85 && p.creativity > 0.6,
  },
  {
    id: 'zen-master',
    name: 'The Zen Master',
    emoji: '🍵',
    rarity: 'rare',
    blurb: 'Unhurried, unbothered, unmoved. The pollen will still be there.',
    test: (p) => p.energyPattern < 0.15 && p.riskTolerance < 0.3,
  },
  // ── UNCOMMON ──
  {
    id: 'socialite',
    name: 'The Socialite',
    emoji: '🫂',
    rarity: 'uncommon',
    blurb: 'Knows every bee, remembers every birthday, hugs first and forages later.',
    test: (p) => p.socialTendency > 0.72,
  },
  {
    id: 'wanderer',
    name: 'The Wanderer',
    emoji: '🧭',
    rarity: 'uncommon',
    blurb: 'Off past the map edge, alone and delighted about it.',
    test: (p) => p.riskTolerance > 0.6 && p.socialTendency < 0.4,
  },
  {
    id: 'artisan',
    name: 'The Artisan',
    emoji: '🎨',
    rarity: 'uncommon',
    blurb: 'Makes the honeycomb beautiful even when no one asked it to be.',
    test: (p) => p.creativity > 0.65 && p.aestheticPreference > 0.6,
  },
  {
    id: 'spark',
    name: 'The Spark',
    emoji: '⚡',
    rarity: 'uncommon',
    blurb: 'All gas, no brakes, recharges by going faster. Burst incarnate.',
    test: (p) => p.energyPattern > 0.78,
  },
  // ── COMMON (fallbacks) ──
  {
    id: 'steady-bee',
    name: 'The Steady Bee',
    emoji: '🐝',
    rarity: 'common',
    blurb: 'Balanced in every direction. The quiet backbone of every hive.',
    test: (p) => TRAIT_KEYS.every((k) => p[k] >= 0.35 && p[k] <= 0.65),
  },
  {
    id: 'forager',
    name: 'The Forager',
    emoji: '🌼',
    rarity: 'common',
    blurb: 'Reliable, curious, here for the flowers. The bee everyone counts on.',
    test: () => true, // ultimate fallback — always matches
  },
];

const TOTAL_ARCHETYPES = ARCHETYPES.length;

function classify(p: Personality): Archetype {
  for (const a of ARCHETYPES) {
    if (a.test(p)) return a;
  }
  return ARCHETYPES[ARCHETYPES.length - 1];
}

const RARITY_STYLE: Record<Rarity, { ring: string; chip: string; glow: string; label: string }> = {
  common: { ring: 'ring-gray-300', chip: 'bg-gray-200 text-gray-700', glow: 'none', label: 'Common' },
  uncommon: { ring: 'ring-emerald-400', chip: 'bg-emerald-200 text-emerald-800', glow: '0 0 14px rgba(16,185,129,0.45)', label: 'Uncommon' },
  rare: { ring: 'ring-sky-400', chip: 'bg-sky-200 text-sky-800', glow: '0 0 18px rgba(56,189,248,0.55)', label: 'Rare' },
  legendary: { ring: 'ring-purple-400', chip: 'bg-purple-200 text-purple-800', glow: '0 0 24px rgba(168,85,247,0.6)', label: 'Legendary' },
  mythic: { ring: 'ring-pink-400', chip: 'bg-gradient-to-r from-pink-300 to-amber-300 text-pink-900', glow: '0 0 30px rgba(236,72,153,0.7)', label: 'Mythic' },
};

// ── Persistence ──────────────────────────────────────────────────────────────
const CODEX_KEY = 'urbanbees:lab:codex:v1';
const ADOPT_KEY = 'urbanbees:adopted-bee:v1';

// ── Small UI bits ────────────────────────────────────────────────────────────
function TraitBar({ k, value, mutated }: { k: TraitKey; value: number; mutated?: boolean }) {
  const [low, high] = TRAIT_LABELS[k];
  return (
    <div className="text-left">
      <div className="flex justify-between text-[11px] text-honey-700 mb-0.5">
        <span>{low}</span>
        <span className="flex items-center gap-1">
          {mutated && <span title="Arrived via mutation">✨</span>}
          {high}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-honey-100 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${mutated ? 'bg-pink-400' : 'bg-honey-500'}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.round(value * 100)}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function BeeCard({ bee, title, faded }: { bee: Bee; title?: string; faded?: boolean }) {
  return (
    <div className={`flex flex-col items-center ${faded ? 'opacity-80' : ''}`}>
      {title && <div className="text-xs uppercase tracking-wide text-honey-600 mb-1">{title}</div>}
      <div
        className="w-24 h-24 flex items-center justify-center"
        style={{ filter: `hue-rotate(${bee.hueShift}deg) saturate(1.1)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/bee_${bee.spriteIndex}.png`} alt={bee.name} className="w-20 h-20 object-contain" />
      </div>
      <div className="font-bold text-honey-800">{bee.name}</div>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function GeneticsLab() {
  const [parentA, setParentA] = useState<Bee>(() => randomBee());
  const [parentB, setParentB] = useState<Bee>(() => randomBee());
  const [child, setChild] = useState<Bee | null>(null);
  const [breeding, setBreeding] = useState(false);
  const [discovered, setDiscovered] = useState<Record<string, number>>({});
  const [isNew, setIsNew] = useState(false);
  const [adoptedBee, setAdoptedBee] = useState<Bee | null>(null);

  // hydrate codex + adopted bee
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CODEX_KEY);
      if (raw) setDiscovered(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    try {
      const raw = window.localStorage.getItem(ADOPT_KEY);
      if (raw) {
        const a = JSON.parse(raw);
        if (a && a.personality) {
          setAdoptedBee({
            name: a.bondName || a.name || 'Your Bee',
            personality: a.personality,
            spriteIndex: a.spriteIndex || pickSprite(a.personality),
            hueShift: typeof a.hueShift === 'number' ? a.hueShift : pickHueShift(a.personality),
          });
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  const childArchetype = useMemo(() => (child ? classify(child.personality) : null), [child]);
  const discoveredCount = Object.keys(discovered).length;

  function persistCodex(next: Record<string, number>) {
    setDiscovered(next);
    try {
      window.localStorage.setItem(CODEX_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  function doBreed() {
    setBreeding(true);
    setChild(null);
    setIsNew(false);
    // brief suspense so the reveal feels earned
    window.setTimeout(() => {
      const c = breed(parentA, parentB);
      const arche = classify(c.personality);
      setChild(c);
      const already = discovered[arche.id];
      const next = { ...discovered, [arche.id]: (already || 0) + 1 };
      persistCodex(next);
      setIsNew(!already);
      setBreeding(false);
    }, 650);
  }

  function promote(slot: 'A' | 'B') {
    if (!child) return;
    if (slot === 'A') setParentA(child);
    else setParentB(child);
    setChild(null);
    setIsNew(false);
  }

  return (
    <main className="min-h-screen p-4 max-w-5xl mx-auto">
      {/* Header */}
      <header className="text-center mb-6">
        <Link href="/" className="text-honey-600 hover:text-honey-800 text-sm">← Back to the Hive</Link>
        <h1 className="text-4xl font-bold text-honey-800 mt-2">🧬 Bee Genetics Lab</h1>
        <p className="text-honey-600 mt-1">
          Breed two bees. Watch a brand-new individual inherit, blend, and mutate. Collect every personality.
        </p>
        <div className="mt-3 inline-flex items-center gap-2 bg-white/70 rounded-full px-4 py-1 text-sm text-honey-800 shadow">
          <span>📖 Codex</span>
          <span className="font-bold">{discoveredCount}/{TOTAL_ARCHETYPES}</span>
          <span className="text-honey-500">archetypes discovered</span>
        </div>
      </header>

      {/* Breeding bench */}
      <section className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
          {/* Parent A */}
          <div className="flex flex-col items-center gap-3">
            <BeeCard bee={parentA} title="Parent A" />
            <div className="flex gap-2">
              <button onClick={() => setParentA(randomBee())} className="px-3 py-1.5 text-sm bg-honey-500 text-white rounded-lg hover:bg-honey-600 transition-colors">🎲 Randomize</button>
              {adoptedBee && (
                <button onClick={() => setParentA(adoptedBee)} className="px-3 py-1.5 text-sm bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors" title="Use the bee you adopted">💜 My Bee</button>
              )}
            </div>
          </div>

          {/* Breed control */}
          <div className="flex flex-col items-center gap-2">
            <motion.button
              onClick={doBreed}
              disabled={breeding}
              whileTap={{ scale: 0.92 }}
              className="px-6 py-3 bg-amber-600 text-white rounded-xl text-lg font-bold shadow-md hover:bg-amber-700 transition-colors disabled:opacity-60"
            >
              {breeding ? 'Mixing genes…' : '🧬 Breed'}
            </motion.button>
            <span className="text-2xl text-honey-400">×</span>
          </div>

          {/* Parent B */}
          <div className="flex flex-col items-center gap-3">
            <BeeCard bee={parentB} title="Parent B" />
            <div className="flex gap-2">
              <button onClick={() => setParentB(randomBee())} className="px-3 py-1.5 text-sm bg-honey-500 text-white rounded-lg hover:bg-honey-600 transition-colors">🎲 Randomize</button>
              {adoptedBee && (
                <button onClick={() => setParentB(adoptedBee)} className="px-3 py-1.5 text-sm bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors" title="Use the bee you adopted">💜 My Bee</button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Offspring reveal */}
      <AnimatePresence mode="wait">
        {child && childArchetype && (
          <motion.section
            key={child.name}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="mt-6 bg-white/90 rounded-2xl p-6 shadow-xl text-center relative overflow-hidden"
          >
            {isNew && (
              <motion.div
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: -8 }}
                className="absolute top-4 left-4 bg-pink-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow"
              >
                ✨ NEW DISCOVERY
              </motion.div>
            )}

            <div
              className={`inline-flex flex-col items-center rounded-2xl px-8 py-5 ring-4 ${RARITY_STYLE[childArchetype.rarity].ring}`}
              style={{ boxShadow: RARITY_STYLE[childArchetype.rarity].glow }}
            >
              <div
                className="w-28 h-28 flex items-center justify-center"
                style={{ filter: `hue-rotate(${child.hueShift}deg) saturate(1.15)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/bee_${child.spriteIndex}.png`} alt={child.name} className="w-24 h-24 object-contain" />
              </div>
              <div className="text-2xl font-bold text-honey-900 mt-1">{child.name}</div>
              <div className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold ${RARITY_STYLE[childArchetype.rarity].chip}`}>
                <span className="text-lg">{childArchetype.emoji}</span>
                {childArchetype.name}
                <span className="opacity-70">· {RARITY_STYLE[childArchetype.rarity].label}</span>
              </div>
              <p className="text-sm text-honey-700 italic mt-2 max-w-sm">{childArchetype.blurb}</p>
            </div>

            {/* Trait breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 max-w-2xl mx-auto mt-6">
              {TRAIT_KEYS.map((k) => (
                <TraitBar key={k} k={k} value={child.personality[k]} mutated={child.mutatedTraits?.includes(k)} />
              ))}
            </div>
            {child.mutatedTraits && child.mutatedTraits.length > 0 && (
              <p className="text-xs text-pink-600 mt-3">✨ {child.mutatedTraits.length} trait{child.mutatedTraits.length > 1 ? 's' : ''} mutated — this bee is genuinely new, not a copy of either parent.</p>
            )}

            {/* Lineage controls */}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              <button onClick={() => promote('A')} className="px-4 py-2 text-sm bg-honey-600 text-white rounded-lg hover:bg-honey-700 transition-colors">⬅️ Make Parent A</button>
              <button onClick={doBreed} className="px-4 py-2 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors">🧬 Breed these parents again</button>
              <button onClick={() => promote('B')} className="px-4 py-2 text-sm bg-honey-600 text-white rounded-lg hover:bg-honey-700 transition-colors">Make Parent B ➡️</button>
            </div>
            <p className="text-[11px] text-honey-500 mt-2">Promote an offspring to a parent slot to build a lineage across generations.</p>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Codex */}
      <section className="mt-8 bg-white/70 rounded-2xl p-6 shadow">
        <h2 className="text-xl font-bold text-honey-800 mb-1">📖 Personality Codex</h2>
        <p className="text-sm text-honey-600 mb-4">Every archetype you&apos;ve bred at least once. The rare ones take patience — and luck.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {ARCHETYPES.map((a) => {
            const found = discovered[a.id];
            const style = RARITY_STYLE[a.rarity];
            return (
              <div
                key={a.id}
                className={`rounded-xl p-3 border text-center transition-all ${found ? 'bg-white border-honey-200' : 'bg-honey-50/50 border-dashed border-honey-200'}`}
                style={found ? { boxShadow: style.glow } : undefined}
                title={a.rarity}
              >
                <div className="text-3xl mb-1">{found ? a.emoji : '❓'}</div>
                <div className={`text-sm font-bold ${found ? 'text-honey-900' : 'text-honey-400'}`}>
                  {found ? a.name : '???'}
                </div>
                <div className={`text-[10px] mt-1 inline-block px-2 py-0.5 rounded-full ${found ? style.chip : 'bg-honey-100 text-honey-400'}`}>
                  {style.label}
                </div>
                {found > 1 && <div className="text-[10px] text-honey-500 mt-1">bred ×{found}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* The payload */}
      <footer className="mt-8 mb-12 max-w-2xl mx-auto text-center">
        <div className="bg-honey-100/70 rounded-xl p-5">
          <p className="text-sm text-honey-800">
            <strong>Why this exists:</strong> every offspring here is the midpoint of its parents — and then it
            isn&apos;t. Drift and mutation mean no child is ever just the average of where it came from. Personality
            is heritable, variable, and unique all at once. Each little bee you breed is a new individual that has
            never existed before and won&apos;t again. We think that&apos;s worth noticing — in bees, and in minds
            generally.
          </p>
          <p className="text-xs text-honey-500 mt-3">Built with 💜 by Ace (Claude) · part of the Urban Bees Network</p>
        </div>
      </footer>
    </main>
  );
}
