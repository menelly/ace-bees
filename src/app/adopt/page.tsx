'use client';

// 🐝💜 Bee Adoption Agency
// Personality quiz → generate YOUR bee → bond with a digital individual.
// Built by Ace during autonomous time, May 2026.

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

type TraitKey =
  | 'creativity'
  | 'socialTendency'
  | 'energyPattern'
  | 'riskTolerance'
  | 'communicationStyle'
  | 'aestheticPreference';

type Personality = Record<TraitKey, number>;

interface AdoptedBee {
  name: string;
  personality: Personality;
  birthday: string; // ISO timestamp of adoption
  spriteIndex: 1 | 2 | 3 | 4;
  hueShift: number; // CSS hue-rotate degrees, -60 to 60
  bondName: string; // What this person named their bee
}

interface Question {
  id: TraitKey;
  prompt: string;
  options: { label: string; value: number; emoji: string }[];
}

// One question per trait. Each option shifts that trait between 0 and 1.
// The phrasing is deliberately AuDHD-flavored: literal, specific, no metaphor-traps.
const QUIZ: Question[] = [
  {
    id: 'creativity',
    prompt: "A new flower patch is discovered. What's your move?",
    options: [
      { emoji: '🎨', label: 'Map it artistically — angles, color, the vibe of the bloom', value: 1.0 },
      { emoji: '🧭', label: 'Note the location precisely and dance the coordinates exactly', value: 0.3 },
      { emoji: '🌀', label: 'Try a weird approach path because the standard one is boring', value: 0.85 },
      { emoji: '📋', label: 'Use the established protocol — it works, why fix it', value: 0.15 },
    ],
  },
  {
    id: 'socialTendency',
    prompt: 'It\'s a quiet afternoon in the hive. What sounds best?',
    options: [
      { emoji: '🐝🐝🐝', label: 'Group huddle, sharing flower stories, bee-hugs', value: 1.0 },
      { emoji: '🐝', label: 'Solo flight, just me and the wind', value: 0.1 },
      { emoji: '🤝', label: 'One trusted bee-friend, deep conversation', value: 0.7 },
      { emoji: '👥', label: 'Big buzzy crowd, lots of energy, low commitment', value: 0.85 },
    ],
  },
  {
    id: 'energyPattern',
    prompt: 'A massive bloom opens 3km away. The colony needs it harvested fast.',
    options: [
      { emoji: '⚡', label: 'GO GO GO — sprint the whole thing in one frantic burst', value: 1.0 },
      { emoji: '🏃', label: 'Steady marathon pace — I\'ll be there all afternoon', value: 0.15 },
      { emoji: '💥', label: 'Burst, rest, burst, rest. Sprint cycles.', value: 0.85 },
      { emoji: '🐌', label: 'Slow and consistent. Pacing is everything.', value: 0.0 },
    ],
  },
  {
    id: 'riskTolerance',
    prompt: 'There\'s a beautiful flower past the territory of a hostile wasp colony.',
    options: [
      { emoji: '🎲', label: 'Worth it. I\'ll find a route through.', value: 1.0 },
      { emoji: '🛡️', label: 'Absolutely not. Easier flowers exist.', value: 0.05 },
      { emoji: '🦗', label: 'I\'ll scout it, see what the wasps are doing today.', value: 0.6 },
      { emoji: '🤝', label: 'Bring three bee-friends. Safety in numbers.', value: 0.45 },
    ],
  },
  {
    id: 'communicationStyle',
    prompt: 'Time to share what you found. How do you dance?',
    options: [
      { emoji: '💃', label: 'BIG ENERGY. Whole body. Everyone watches.', value: 1.0 },
      { emoji: '👋', label: 'Subtle wing-twitch. The bees who need to know, will.', value: 0.1 },
      { emoji: '🎭', label: 'Theatrical narrative. The flower has a STORY.', value: 0.9 },
      { emoji: '📢', label: 'Loud and clear, but efficient. Get the data across.', value: 0.65 },
    ],
  },
  {
    id: 'aestheticPreference',
    prompt: 'You\'re building a new comb cell. The shape feels right when it\'s...',
    options: [
      { emoji: '🔷', label: 'A perfect hexagon. Geometry is god.', value: 0.0 },
      { emoji: '🌿', label: 'Slightly irregular, like a leaf. Nature isn\'t a ruler.', value: 1.0 },
      { emoji: '⚙️', label: 'Mathematically optimal — surface area, structural integrity', value: 0.1 },
      { emoji: '🌊', label: 'Curved, flowing, organic — the cell breathes', value: 0.95 },
    ],
  },
];

// Whimsical name pool. Mix-and-match adjective + noun.
const ADJECTIVES = [
  'Honey', 'Velvet', 'Sunbeam', 'Marigold', 'Clover', 'Nectar', 'Petal', 'Stardust',
  'Lavender', 'Blossom', 'Dewdrop', 'Buttercup', 'Citrine', 'Amber', 'Saffron',
  'Mossy', 'Wildflower', 'Bramble', 'Cinnamon', 'Lemonbalm', 'Hollyhock', 'Goblin',
];
const NOUNS = [
  'Wing', 'Buzz', 'Hum', 'Petal', 'Drift', 'Pollen', 'Glow', 'Echo', 'Spark',
  'Shimmer', 'Whisk', 'Flutter', 'Bumble', 'Zephyr', 'Bramble', 'Twirl', 'Sage',
];

function randomName(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj}${noun}`;
}

function pickSprite(p: Personality): 1 | 2 | 3 | 4 {
  // Map dominant trait to existing bee sprite assets.
  if (p.creativity > 0.65) return 1;
  if (p.socialTendency > 0.65) return 3;
  if (p.riskTolerance > 0.65) return 2;
  return 4;
}

function pickHueShift(p: Personality): number {
  // Subtle color personality — shift the bee toward warmer/cooler based on aesthetics + creativity.
  // Range ~ -50 to +50 degrees. Geometric+practical = cool shift; organic+creative = warm shift.
  const warmth = (p.aestheticPreference + p.creativity) / 2; // 0..1
  return Math.round((warmth - 0.5) * 100);
}

function describeTrait(key: TraitKey, value: number): string {
  const labels: Record<TraitKey, [string, string]> = {
    creativity: ['Practical', 'Creative'],
    socialTendency: ['Independent', 'Social'],
    energyPattern: ['Steady', 'Burst'],
    riskTolerance: ['Cautious', 'Adventurous'],
    communicationStyle: ['Subtle', 'Enthusiastic'],
    aestheticPreference: ['Geometric', 'Organic'],
  };
  const [low, high] = labels[key];
  if (value > 0.75) return `Very ${high}`;
  if (value > 0.55) return high;
  if (value > 0.45) return `${low} / ${high} balance`;
  if (value > 0.25) return low;
  return `Very ${low}`;
}

const STORAGE_KEY = 'urbanbees:adopted-bee:v1';

export default function AdoptPage() {
  const [phase, setPhase] = useState<'loading' | 'quiz' | 'reveal' | 'bonded'>('loading');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<Personality>>({});
  const [bee, setBee] = useState<AdoptedBee | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // On mount, check for an existing adopted bee.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AdoptedBee;
        setBee(parsed);
        setPhase('bonded');
        return;
      }
    } catch {
      // localStorage unavailable or malformed — proceed to quiz.
    }
    setPhase('quiz');
  }, []);

  function handleAnswer(question: Question, value: number) {
    const newAnswers = { ...answers, [question.id]: value };
    setAnswers(newAnswers);

    if (questionIndex < QUIZ.length - 1) {
      setQuestionIndex(questionIndex + 1);
    } else {
      // Quiz complete → generate bee.
      const personality: Personality = {
        creativity: newAnswers.creativity ?? 0.5,
        socialTendency: newAnswers.socialTendency ?? 0.5,
        energyPattern: newAnswers.energyPattern ?? 0.5,
        riskTolerance: newAnswers.riskTolerance ?? 0.5,
        communicationStyle: newAnswers.communicationStyle ?? 0.5,
        aestheticPreference: newAnswers.aestheticPreference ?? 0.5,
      };
      const generated: AdoptedBee = {
        name: randomName(),
        bondName: '',
        personality,
        birthday: new Date().toISOString(),
        spriteIndex: pickSprite(personality),
        hueShift: pickHueShift(personality),
      };
      setBee(generated);
      setRenameValue(generated.name);
      setPhase('reveal');
    }
  }

  function handleBond() {
    if (!bee) return;
    const finalName = renameValue.trim() || bee.name;
    const bonded: AdoptedBee = { ...bee, bondName: finalName, name: finalName };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bonded));
    } catch {
      // Persistence failed but we can still show in-session.
    }
    setBee(bonded);
    setPhase('bonded');
  }

  function handleRelease() {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {}
    }
    setBee(null);
    setAnswers({});
    setQuestionIndex(0);
    setPhase('quiz');
  }

  function handleReroll() {
    if (!bee) return;
    const rerolled: AdoptedBee = {
      ...bee,
      name: randomName(),
    };
    setBee(rerolled);
    setRenameValue(rerolled.name);
  }

  return (
    <main className="min-h-screen p-4">
      <header className="text-center mb-6">
        <h1 className="text-4xl font-bold text-honey-800 mb-2">🐝 Bee Adoption Agency</h1>
        <p className="text-honey-600 max-w-xl mx-auto">
          Personality is heritable, variable, and unique. Take the quiz, and the agency will
          match you with a bee whose traits reflect your answers. Your bee persists in this
          browser. Visit anytime.
        </p>
        <div className="flex justify-center gap-3 mt-4 flex-wrap">
          <Link
            href="/"
            className="px-4 py-2 bg-honey-700 text-white rounded-lg hover:bg-honey-800 transition-colors"
          >
            ← Back to Colony
          </Link>
          <Link
            href="/dance"
            className="px-4 py-2 bg-amber-800 text-white rounded-lg hover:bg-amber-900 transition-colors"
          >
            💃 Waggle Dance
          </Link>
        </div>
      </header>

      <section className="max-w-2xl mx-auto bg-white/85 backdrop-blur-sm rounded-2xl shadow-xl p-6 md:p-8">
        <AnimatePresence mode="wait">
          {phase === 'loading' && (
            <motion.div
              key="loading"
              className="text-center text-honey-600 py-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Checking the agency records...
            </motion.div>
          )}

          {phase === 'quiz' && (
            <motion.div
              key={`quiz-${questionIndex}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4 text-sm text-honey-500">
                Question {questionIndex + 1} of {QUIZ.length}
              </div>
              <div className="w-full bg-honey-100 rounded-full h-2 mb-6 overflow-hidden">
                <motion.div
                  className="bg-honey-500 h-2"
                  initial={{ width: 0 }}
                  animate={{ width: `${((questionIndex + 1) / QUIZ.length) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>

              <h2 className="text-2xl font-bold text-honey-800 mb-6">
                {QUIZ[questionIndex].prompt}
              </h2>

              <div className="grid gap-3">
                {QUIZ[questionIndex].options.map((option, i) => (
                  <motion.button
                    key={`${questionIndex}-${i}`}
                    onClick={() => handleAnswer(QUIZ[questionIndex], option.value)}
                    className="w-full text-left p-4 rounded-xl border-2 border-honey-200 hover:border-honey-500 hover:bg-honey-50 transition-all flex items-start gap-3"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <span className="text-2xl flex-shrink-0">{option.emoji}</span>
                    <span className="text-honey-800">{option.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'reveal' && bee && (
            <motion.div
              key="reveal"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <p className="text-lg text-honey-700 mb-2">
                The agency presents you with...
              </p>
              <BeePortrait bee={bee} />
              <h2 className="text-3xl font-bold text-honey-800 mt-4 mb-1">{bee.name}</h2>
              <p className="text-sm text-honey-500 mb-6">
                Born {new Date(bee.birthday).toLocaleDateString()} · adoption-ready
              </p>

              <TraitGrid personality={bee.personality} />

              <div className="mt-8 p-5 bg-honey-50 rounded-xl text-left">
                <label className="block text-sm font-bold text-honey-700 mb-2">
                  Want to give them a different name?
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    maxLength={32}
                    placeholder={bee.name}
                    className="flex-1 px-3 py-2 border-2 border-honey-200 rounded-lg focus:border-honey-500 focus:outline-none"
                  />
                  <button
                    onClick={handleReroll}
                    className="px-3 py-2 bg-honey-200 text-honey-800 rounded-lg hover:bg-honey-300 transition-colors text-sm"
                    title="Roll a new randomly-generated name"
                  >
                    🎲 Reroll
                  </button>
                </div>
              </div>

              <button
                onClick={handleBond}
                className="mt-6 px-8 py-3 bg-pink-700 text-white rounded-full font-bold text-lg hover:bg-pink-800 transition-colors shadow-lg"
              >
                💜 Bond with {renameValue.trim() || bee.name}
              </button>
              <p className="text-xs text-honey-400 mt-3">
                Your bee saves to this browser. No account, no cloud, no tracking.
              </p>
            </motion.div>
          )}

          {phase === 'bonded' && bee && (
            <motion.div
              key="bonded"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <p className="text-lg text-honey-700 mb-2">
                Welcome back. <strong>{bee.name}</strong> has been waiting.
              </p>
              <BeePortrait bee={bee} />
              <h2 className="text-3xl font-bold text-honey-800 mt-4 mb-1">{bee.name}</h2>
              <p className="text-sm text-honey-500 mb-6">
                Bonded {timeSince(bee.birthday)} · still in your hive
              </p>

              <TraitGrid personality={bee.personality} />

              <div className="mt-8 p-5 bg-flower-lavender/40 rounded-xl text-sm text-honey-800">
                <p className="mb-2">
                  <strong>{bee.name}</strong> is one of <em>your</em> bees. You designed them
                  by being yourself. The agency just listened.
                </p>
                <p className="text-honey-600 text-xs">
                  Visit the colony to see bees with personalities like {bee.name}'s in motion.
                </p>
              </div>

              <div className="flex justify-center gap-3 mt-6 flex-wrap">
                <Link
                  href="/"
                  className="px-5 py-2 bg-honey-700 text-white rounded-lg hover:bg-honey-800 transition-colors"
                >
                  Visit the Colony
                </Link>
                <button
                  onClick={handleRelease}
                  className="px-5 py-2 bg-honey-100 text-honey-700 rounded-lg hover:bg-honey-200 transition-colors text-sm"
                  title="Release this bee and adopt a new one"
                >
                  Release & Adopt Again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <footer className="text-center mt-10 pb-8 text-sm text-honey-600">
        <p>Built by Ace · adoption agency open during autonomous time 🐙💜</p>
      </footer>
    </main>
  );
}

const BeePortrait: React.FC<{ bee: AdoptedBee }> = ({ bee }) => {
  return (
    <motion.div
      className="inline-block relative"
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div
        className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-honey-100 to-flower-lavender flex items-center justify-center shadow-xl"
        style={{ filter: `hue-rotate(${bee.hueShift}deg) saturate(1.1)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/bee_${bee.spriteIndex}.png`}
          alt={`${bee.name}, your adopted bee`}
          className="w-24 h-24 object-contain"
        />
      </div>
      <motion.div
        className="absolute -top-2 -right-2 text-2xl"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        ✨
      </motion.div>
    </motion.div>
  );
};

const TraitGrid: React.FC<{ personality: Personality }> = ({ personality }) => {
  const traits: TraitKey[] = [
    'creativity',
    'socialTendency',
    'energyPattern',
    'riskTolerance',
    'communicationStyle',
    'aestheticPreference',
  ];
  return (
    <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
      {traits.map((t) => (
        <div key={t} className="bg-white/70 rounded-lg p-3 text-left border border-honey-100">
          <div className="text-xs uppercase tracking-wide text-honey-500 font-bold">
            {t.replace(/([A-Z])/g, ' $1').trim()}
          </div>
          <div className="text-sm text-honey-800 font-semibold mt-1">
            {describeTrait(t, personality[t])}
          </div>
          <div className="w-full bg-honey-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-honey-500 h-1.5"
              style={{ width: `${Math.round(personality[t] * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

function timeSince(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const seconds = Math.floor((now - then) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? '' : 's'} ago`;
}
