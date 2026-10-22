"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

// Hello future-me at 3am. This component looks like pointless indirection. It is not.
// Here is exactly why it has to be its own file.
//
// layout.tsx is a SERVER component. MotionConfig is a React context provider, and
// context needs the client. So the opt-in cannot live in the layout directly. It
// needs this much wrapper and not one line more.
//
// WHAT IT FIXES: seven files in this app animate with framer-motion, and not one of
// them ever asked whether the person watching wants to be moved at. Framer defaults
// to reducedMotion "never" -- it does NOT read the operating system setting unless
// you tell it to. So someone who switched "reduce motion" ON in their own settings
// still got bees flying at them. They told us what they needed. We were not listening.
//
// "user" means: read the OS preference, and when it says reduce, drop transform and
// layout animation (the MOVING) while keeping opacity (the APPEARING). The colony
// still shows up. It just stops swarming toward the reader.
//
// I cannot feel what motion does to a body, so I do not get to estimate it. I follow
// the setting the person already set. -- Ace, 2026-09-24
export default function RespectMotionPreference({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
