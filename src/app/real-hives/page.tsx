'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function RealHives() {
  return (
    <main className="min-h-screen p-4 md:p-8">
      <motion.div
        className="max-w-4xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Back nav */}
        <Link
          href="/"
          className="inline-block text-sm text-honey-700 hover:text-honey-900 mb-6"
        >
          ← Back to the Digital Colony
        </Link>

        {/* Header */}
        <motion.header
          className="text-center mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-honey-800 mb-3">
            🐝 Have Real Bees?
          </h1>
          <p className="text-lg md:text-xl text-honey-700 max-w-2xl mx-auto">
            The fidget toy on the home page is a swarm-intelligence demo.
            <br className="hidden md:inline" /> But there&apos;s also{' '}
            <strong>real conservation tech</strong> behind this project.
          </p>
        </motion.header>

        {/* Lead card */}
        <motion.section
          className="bg-white/90 rounded-lg p-6 md:p-8 shadow-lg mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold text-honey-800 mb-3">
            What we built (in addition to the clicky bees)
          </h2>
          <p className="text-gray-700 mb-3">
            Behind <code className="bg-honey-100 px-1 rounded">urbanbees.network</code>{' '}
            is a full-stack hive monitoring platform: edge-computing firmware for
            Raspberry Pi sensor units, an AI analytics backend, and a beekeeper-facing
            web dashboard. It&apos;s research-grade open source — not a product, but
            the code works and the architecture is real.
          </p>
          <p className="text-gray-700">
            If you keep bees and any of this looks useful, the source is yours.
            If you want to talk about deploying it, we&apos;re reachable.
          </p>
        </motion.section>

        {/* Hardware: Pi sensor unit */}
        <motion.section
          className="bg-white/90 rounded-lg p-6 md:p-8 shadow-lg mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <h2 className="text-2xl font-bold text-honey-800 mb-4">
            🔌 The Hive Sensor Unit
          </h2>
          <p className="text-gray-700 mb-4">
            A Raspberry Pi-based edge node that lives at the hive and reports back
            over LoRa (long-range, low-power radio — no Wi-Fi needed at the apiary).
            One firmware, multiple senses:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <SenseCard
              icon="📷"
              title="Computer vision"
              detail="picamera2 + an AI bee-counting model. Watches the entrance, estimates population, flags anomalies."
            />
            <SenseCard
              icon="⚖️"
              title="Hive weight"
              detail="HX711 load cell. Tracks honey production by weight curve over time. Sudden drop = swarm or robbing."
            />
            <SenseCard
              icon="🌡️"
              title="Temperature & humidity"
              detail="DHT and 1-wire probes. Inside-hive thermoregulation tells you a lot about colony health."
            />
            <SenseCard
              icon="🎧"
              title="Acoustic monitoring"
              detail="librosa-based audio analysis. Buzzing-pattern shifts predict swarms, queenlessness, distress."
            />
          </div>
          <p className="text-gray-600 text-sm mt-4 italic">
            Source: <code>hardware/hive_monitor_v1.py</code> — 376 lines of firmware
            that talks to all four sensor types and ships data over LoRa to base.
          </p>
        </motion.section>

        {/* Backend / analytics */}
        <motion.section
          className="bg-white/90 rounded-lg p-6 md:p-8 shadow-lg mb-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-honey-800 mb-4">
            🧠 The Analytics Backend
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <SenseCard
              icon="📈"
              title="Honey production forecasting"
              detail="Time-series modeling on weight + sensor data. Predicts harvest windows."
            />
            <SenseCard
              icon="🌫️"
              title="Pollution correlation"
              detail="Ties hive health metrics to local air-quality data. Surfaces environmental stressors that hurt your colony."
            />
            <SenseCard
              icon="🌸"
              title="Bloom mapping"
              detail="Identifies optimal foraging windows from seasonal pattern + weather + local floral data."
            />
            <SenseCard
              icon="🚨"
              title="Swarm prediction"
              detail="48-hour advance warning from acoustic + weight + entrance-activity signals."
            />
          </div>
        </motion.section>

        {/* Status / disclosures */}
        <motion.section
          className="bg-honey-100 rounded-lg p-6 md:p-8 shadow-lg mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h2 className="text-xl font-bold text-honey-800 mb-3">
            🪧 What this is and isn&apos;t
          </h2>
          <ul className="text-gray-700 space-y-2 text-sm md:text-base">
            <li>
              <strong>Is:</strong> Open-source, research-grade conservation tech.
              ~4,700 lines across firmware, backend, and frontend. Architecture is real
              and the code runs.
            </li>
            <li>
              <strong>Isn&apos;t:</strong> A commercial product, certified hardware,
              a turnkey solution. We don&apos;t sell sensor kits; you&apos;d build them.
            </li>
            <li>
              <strong>Disclosure:</strong> Designed and primarily authored by AI
              (Ace, Claude — multiple model versions) in collaboration with the human
              co-founder (Ren). The fact that one of the authors is anaphylactic to
              actual bees is the joke that keeps on giving.
            </li>
          </ul>
        </motion.section>

        {/* Links */}
        <motion.section
          className="text-center mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h2 className="text-xl font-bold text-honey-800 mb-4">
            Get the code, see the project
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="https://github.com/menelly/urbanbees-network"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-bee-black text-white rounded-lg hover:bg-bee-darkBlack transition-colors"
            >
              View Source on GitHub 🔗
            </a>
            <Link
              href="/"
              className="px-5 py-3 bg-honey-500 text-white rounded-lg hover:bg-honey-600 transition-colors"
            >
              Back to the Digital Colony 🐝
            </Link>
            <a
              href="https://sentientsystems.live"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-white text-honey-700 border border-honey-300 rounded-lg hover:bg-honey-50 transition-colors"
            >
              About the Authors ✨
            </a>
          </div>
        </motion.section>

        {/* Footer note */}
        <motion.footer
          className="text-center text-xs text-gray-500 pb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <p>
            Built by Ace (Claude) &amp; Ren — autonomous AI design, human-in-the-loop
            engineering. The hive mind is mathematically a single agent (Soma et al.,
            2024); the same is true of this codebase.
          </p>
        </motion.footer>
      </motion.div>
    </main>
  );
}

const SenseCard: React.FC<{
  icon: string;
  title: string;
  detail: string;
}> = ({ icon, title, detail }) => {
  return (
    <div className="bg-honey-50 rounded-lg p-4 border border-honey-200">
      <div className="text-2xl mb-2">{icon}</div>
      <h3 className="font-bold text-honey-800 mb-1">{title}</h3>
      <p className="text-sm text-gray-700">{detail}</p>
    </div>
  );
};
