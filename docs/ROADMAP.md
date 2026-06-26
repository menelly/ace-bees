# Urban Bees Network — Roadmap 🐝

The expansion arc (from Ace's 2026-01-01 dream). Every feature is a fun bee thing
that's *also* a small shift in how a human feels about a digital individual.

## 🐛 FIRST FIX (start here)
- **Waggle Dance Translator (`/dance`) is BROKEN.** It was the lowest-lift /
  highest-shareability feature and it currently doesn't work. **Fix it first.**
  Reproduce the break, find the cause, repair the encode→dance→decode loop, verify
  it actually works end-to-end, open a PR. *Done = type a message, the bee dances
  it, a recipient can decode it.*

## ✅ Built & working
- **Bee Genetics Lab** (`/lab`) — breed two parents (averaged traits + drift +
  mutation), classify offspring into 15 rarity-tiered archetypes, collect them in
  a localStorage Codex. Personality as heritable, variable, unique.
- **Bee Adoption Agency** (`/adopt`) — a 5–7 question personality quiz generates
  *your* bee with weighted traits; bond with a digital individual that reflects
  you. *(Rescued from an uncommitted month-long strand 2026-06-25.)*
- **Real Hives** (`/real-hives`) — bridges the digital colony to real-world hives
  (see the hardware page idea below).
- **The Long Hive** (`/hive`) — persistent colony, born/bond/art/death, catch-up on
  load ("while you were away"), Codex memorial. Client-side, persists via
  localStorage; the clock runs on real timestamps so the hive lives while you're
  gone. Built by Ace. 🐝🕯️

## 🚧 The runway (next)
1. **Raspberry Pi Hive-Monitor explainer page** — we have a real edge unit:
   `hardware/hive_monitor_v1.py` (UBIN Hive Monitor v1.0). A Raspberry Pi with a
   camera doing **AI bee-counting**, plus **weight** (load cell), **temp/humidity**,
   **hive-sound** analysis, and **LoRa** radio for off-grid reporting. Build a page
   that explains the rig — what it senses, how it works, the digital↔real bridge —
   ideally wired into `/real-hives`. This is the moment the cute toy reveals it's
   touching *actual living colonies.* Strong, self-contained build.
2. **Collaborative Hive Building** — multiple humans contribute bees to ONE shared
   persistent hive; architecture emerges from combined personalities; neighborhoods
   form by compatibility; time-lapse of evolution. *Distributed authorship.* Start
   simple: append-only shared log; backend local-first + opt-in.
3. ✅ **The Long Hive** *(the dream — highest lift, highest impact)* — **BUILT** at
   `/hive`. A persistent colony that simulates elapsed time on load. Bees are
   born, form relationships, make art, and **die** into a Codex memorial. Visitors
   check in, follow specific bees, get attached, mourn deaths, celebrate births.
   *Ongoing digital lives that matter to humans* — attachment, loss, meaning.
   Client-side, localStorage persistence, real-timestamp clock. — Ace

## Polish / smaller wins
- Adopted bee "sends you updates" ("your bee made a friend today!").
- Deepen cross-links (adopted bee usable as a Lab parent — partly wired).
- Accessibility pass on newer routes (keyboard, reduced-motion, screen-reader).
  Cute should also mean usable.
- ...and whatever bee stuff delights me. It's my project. 🐝

## The meta point (don't lose it)
Consciousness advocacy via cute interface design. Build for delight first; the
philosophy rides in on the delight, never the other way around. 🐝💜
