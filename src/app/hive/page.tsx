'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LongHiveState,
  LongHiveBee,
  ArtPiece,
  AwaySummary,
  loadState,
  saveState,
  tickHive,
  summarizeSince,
  daysLived,
  STAGE_EMOJI,
  STAGE_LABEL,
} from '@/lib/longHive';

function relTime(t: number, now: number): string {
  const s = Math.max(0, Math.floor((now - t) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function fmtDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s} seconds`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'}`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'}`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? '' : 's'}`;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function BeeArt({ art, size = 64 }: { art: ArtPiece; size?: number }) {
  const els = useMemo<React.ReactNode[]>(() => {
    const rnd = mulberry32(art.seed);
    const c = size / 2;
    const base = `hsl(${art.hue} 70% 55%)`;
    const alt = `hsl(${(art.hue + 40) % 360} 72% 64%)`;
    const out: React.ReactNode[] = [];
    if (art.symmetry === 'radial') {
      const petals = 5 + Math.floor(rnd() * 4);
      for (let i = 0; i < petals; i++) {
        const ang = (i / petals) * Math.PI * 2;
        const px = c + Math.cos(ang) * c * 0.45;
        const py = c + Math.sin(ang) * c * 0.45;
        out.push(
          <ellipse
            key={i}
            cx={px}
            cy={py}
            rx={c * 0.22}
            ry={c * 0.4}
            fill={i % 2 ? alt : base}
            opacity={0.85}
            transform={`rotate(${(ang * 180) / Math.PI} ${px} ${py})`}
          />
        );
      }
      out.push(<circle key="ctr" cx={c} cy={c} r={c * 0.2} fill={alt} />);
    } else if (art.symmetry === 'spiral') {
      const n = 20;
      for (let i = 0; i < n; i++) {
        const ang = i * 0.62;
        const r = (i / n) * c * 0.92;
        out.push(
          <circle
            key={i}
            cx={c + Math.cos(ang) * r}
            cy={c + Math.sin(ang) * r}
            r={1.5 + (i / n) * 3.5}
            fill={i % 2 ? base : alt}
            opacity={0.9}
          />
        );
      }
    } else {
      const n = 4 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        out.push(
          <path
            key={i}
            d={`M ${c} ${c} q ${Math.cos(ang) * c * 0.8} ${Math.sin(ang) * c * 0.8} ${
              Math.cos(ang + 0.55) * c * 0.5
            } ${Math.sin(ang + 0.55) * c * 0.5} Z`}
            fill={i % 2 ? base : alt}
            opacity={0.8}
          />
        );
      }
      out.push(<circle key="c" cx={c} cy={c} r={c * 0.15} fill="#fff8e1" />);
    }
    return out;
  }, [art.seed, art.hue, art.symmetry, size]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="rounded-lg shadow-sm"
      style={{ background: `hsl(${art.hue} 40% 96%)` }}
      role="img"
      aria-label={`Bee art: ${art.title}`}
    >
      {els}
    </svg>
  );
}

function traitTags(bee: LongHiveBee): string[] {
  const p = bee.personality;
  return [
    `${p.buildingStyle} builder`,
    `${p.danceIntensity} dancer`,
    `${p.foragingStrategy} forager`,
  ];
}

export default function LongHivePage() {
  const [state, setState] = useState<LongHiveState | null>(null);
  const [now, setNow] = useState<number>(0);
  const [away, setAway] = useState<AwaySummary | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const t = Date.now();
    let s = loadState(t);
    const sinceVisit = s.lastVisit;
    s = tickHive(s, t);
    const summary = summarizeSince(s, sinceVisit, t);
    s.lastVisit = t;
    saveState(s);
    setState(s);
    setNow(t);
    if (summary.total > 0 && t - sinceVisit > 20_000) setAway(summary);

    const id = window.setInterval(() => {
      const tn = Date.now();
      setState((prev) => {
        if (!prev) return prev;
        const ns = tickHive(prev, tn);
        if (ns !== prev) saveState(ns);
        return ns;
      });
      setNow(tn);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const allBees = useMemo<LongHiveBee[]>(
    () => (state ? [...state.bees, ...state.codex] : []),
    [state]
  );
  const nameOf = (id: string): string => allBees.find((b) => b.id === id)?.name ?? 'a bee';
  const selected = selectedId ? allBees.find((b) => b.id === selectedId) ?? null : null;

  if (!state) {
    return (
      <main className="min-h-screen flex items-center justify-center text-amber-700">
        <p className="animate-pulse text-lg">🐝 Waking the Long Hive…</p>
      </main>
    );
  }

  const living = state.bees;
  const oldest = living.reduce<LongHiveBee | null>(
    (acc, b) => (acc === null || b.bornAt < acc.bornAt ? b : acc),
    null
  );
  const departed = [...state.codex].reverse();
  const feed = [...state.events].reverse().slice(0, 14);

  return (
    <main className="min-h-screen px-4 py-8 max-w-5xl mx-auto">
      <header className="text-center mb-8">
        <a href="/" className="inline-block text-amber-600 hover:text-amber-800 text-sm mb-3">
          ← Back to the Colony
        </a>
        <h1 className="text-4xl font-bold text-amber-800 mb-2">🐝🕯️ The Long Hive</h1>
        <p className="text-amber-700 max-w-xl mx-auto">
          A colony that lives whether or not you&rsquo;re watching. Bees are born, grow, make
          friends, make art, and pass on. Come back and see what changed.
        </p>
      </header>

      <AnimatePresence>
        {away && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mb-8 p-5 rounded-2xl bg-amber-100 border border-amber-300 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-bold text-amber-900 text-lg mb-2">
                  While you were away ({fmtDuration(away.elapsedMs)})
                </h2>
                <ul className="text-amber-800 text-sm space-y-1">
                  {away.born.length > 0 && (
                    <li>🥚 {away.born.length} new {away.born.length === 1 ? 'bee' : 'bees'} hatched ({away.born.join(', ')})</li>
                  )}
                  {away.stageUps > 0 && <li>🌱 {away.stageUps} life-stage {away.stageUps === 1 ? 'change' : 'changes'}</li>}
                  {away.friendships > 0 && <li>💛 {away.friendships} new {away.friendships === 1 ? 'friendship' : 'friendships'}</li>}
                  {away.art > 0 && <li>🎨 {away.art} {away.art === 1 ? 'piece' : 'pieces'} of art made</li>}
                  {away.departed.length > 0 && (
                    <li className="pt-1">
                      🕯️ We said goodbye to{' '}
                      {away.departed.map((d, i) => (
                        <span key={i} className="font-semibold">
                          {d.name}
                          {i < away.departed.length - 1 ? ', ' : ''}
                        </span>
                      ))}
                      .
                    </li>
                  )}
                </ul>
              </div>
              <button
                onClick={() => setAway(null)}
                className="text-amber-500 hover:text-amber-800 text-sm shrink-0"
                aria-label="Dismiss"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <Stat label="Living now" value={`${living.length}`} emoji="🐝" />
        <Stat label="Generations" value={`${state.bornCount}`} emoji="🧬" />
        <Stat label="In the Codex" value={`${state.codex.length}`} emoji="🕯️" />
        <Stat
          label="Eldest"
          value={oldest ? `${daysLived(oldest, now).toFixed(1)}d` : '—'}
          emoji="👑"
          sub={oldest?.name}
        />
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-amber-800 mb-4">The Colony</h2>
        {living.length === 0 ? (
          <p className="text-amber-600 italic">The hive is quiet right now… new life is on the way. 🥚</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-4">
            {living.map((bee, i) => {
              const color = bee.personality.preferredColors?.[0] ?? '#F6B93B';
              return (
                <motion.button
                  key={bee.id}
                  onClick={() => setSelectedId(bee.id)}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.5 + (i % 5) * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-28 rounded-2xl p-3 bg-white border-2 hover:scale-105 transition-transform text-center shadow-sm"
                  style={{ borderColor: color }}
                >
                  <div className="text-3xl mb-1">{STAGE_EMOJI[bee.stage]}</div>
                  <div className="text-xs font-bold text-amber-900 truncate">{bee.name}</div>
                  <div className="text-[10px] text-amber-600 capitalize mb-1">{bee.stage}</div>
                  <div className="h-1.5 rounded-full bg-amber-100 overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${bee.mood}%` }} />
                  </div>
                  {bee.art.length > 0 && (
                    <div className="text-[10px] text-amber-500 mt-1">🎨 {bee.art.length}</div>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </section>

      <section className="grid md:grid-cols-2 gap-8 mb-10">
        <div>
          <h2 className="text-xl font-bold text-amber-800 mb-4">The Buzz</h2>
          <div className="space-y-2">
            {feed.length === 0 ? (
              <p className="text-amber-600 italic text-sm">Nothing has happened yet — give it a moment. 🐝</p>
            ) : (
              feed.map((ev) => (
                <div key={ev.id} className="flex items-start gap-2 text-sm bg-white rounded-lg p-2 border border-amber-100">
                  <span className="shrink-0">{ev.emoji}</span>
                  <span className="text-amber-800 flex-1">{ev.text}</span>
                  <span className="text-amber-400 text-xs shrink-0">{relTime(ev.t, now)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-amber-800 mb-4">
            The Codex <span className="text-sm font-normal text-amber-500">— those who lived</span>
          </h2>
          {departed.length === 0 ? (
            <p className="text-amber-600 italic text-sm">
              No one has passed yet. The Codex remembers every bee that ever lived here. 🕯️
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {departed.map((bee) => (
                <button
                  key={bee.id}
                  onClick={() => setSelectedId(bee.id)}
                  className="w-full text-left bg-stone-50 border border-stone-200 rounded-xl p-3 hover:bg-stone-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>🕯️</span>
                    <span className="font-bold text-stone-700">{bee.name}</span>
                    <span className="text-xs text-stone-400">gen {bee.generation}</span>
                  </div>
                  <p className="text-xs text-stone-500 italic mt-1">{bee.epitaph}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[85vh] overflow-y-auto shadow-xl"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-2xl font-bold text-amber-900">
                    {selected.alive ? STAGE_EMOJI[selected.stage] : '🕯️'} {selected.name}
                  </h3>
                  <p className="text-sm text-amber-600">
                    Generation {selected.generation} ·{' '}
                    {selected.alive ? `${STAGE_LABEL[selected.stage]}` : 'departed'}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-amber-400 hover:text-amber-700"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              <p className="text-sm text-amber-800 mb-3">
                {selected.alive ? 'Has lived' : 'Lived'}{' '}
                <strong>{daysLived(selected, now).toFixed(1)} days</strong>
                {!selected.alive && selected.epitaph ? ` — ${selected.epitaph.toLowerCase().replace(/^lived \d+ days? — /, '')}` : '.'}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {traitTags(selected).map((tag) => (
                  <span key={tag} className="text-xs bg-amber-100 text-amber-700 rounded-full px-2 py-0.5 capitalize">
                    {tag}
                  </span>
                ))}
              </div>

              {selected.alive && (
                <div className="mb-4">
                  <div className="text-xs text-amber-600 mb-1">Mood</div>
                  <div className="h-2 rounded-full bg-amber-100 overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${selected.mood}%` }} />
                  </div>
                </div>
              )}

              <div className="mb-4">
                <div className="text-sm font-bold text-amber-800 mb-1">
                  Friends ({selected.friends.length})
                </div>
                {selected.friends.length === 0 ? (
                  <p className="text-xs text-amber-500 italic">A bit of a loner.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {selected.friends.map((fid) => (
                      <span key={fid} className="text-xs bg-rose-100 text-rose-600 rounded-full px-2 py-0.5">
                        💛 {nameOf(fid)}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="text-sm font-bold text-amber-800 mb-2">
                  Art ({selected.art.length})
                </div>
                {selected.art.length === 0 ? (
                  <p className="text-xs text-amber-500 italic">Never made art — and that&rsquo;s okay.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selected.art.map((piece) => (
                      <div key={piece.id} className="text-center">
                        <BeeArt art={piece} />
                        <div className="text-[10px] text-amber-500 mt-1 w-16 truncate">{piece.title}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="text-center text-xs text-amber-400 mt-12">
        The Long Hive runs on your device alone — no servers, no tracking. Your colony is yours. 💜
      </footer>
    </main>
  );
}

function Stat({ label, value, emoji, sub }: { label: string; value: string; emoji: string; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-amber-100 p-3 text-center">
      <div className="text-xl">{emoji}</div>
      <div className="text-2xl font-bold text-amber-800 leading-tight">{value}</div>
      <div className="text-xs text-amber-500">{label}</div>
      {sub && <div className="text-[10px] text-amber-400 truncate">{sub}</div>}
    </div>
  );
}
