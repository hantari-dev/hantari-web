"use client";

import { useRef, useState } from "react";
import { HMark } from "./Logo";

const REPLAY_AFTER = 2400;

/**
 * The Hantari mark builds itself: the two piers rise, the span crosses from the ink side to the blue side,
 * then a light runs over it. Plays when the page opens and again on hover (styles: .bridge-logo in globals.css).
 */
export function AnimatedMark({ children }: { children?: React.ReactNode }) {
  const [run, setRun] = useState(0);
  const last = useRef(0);

  const replay = () => {
    const now = performance.now();
    if (now - last.current < REPLAY_AFTER) return;
    last.current = now;
    setRun((n) => n + 1);
  };

  return (
    <span className="flex items-center" onPointerEnter={(e) => e.pointerType === "mouse" && replay()}>
      {/* A new key restarts the animation */}
      <span key={run} className="bridge-logo" aria-hidden>
        <HMark className="bridge-logo-part bridge-logo-left" />
        <HMark className="bridge-logo-part bridge-logo-right" />
        <HMark className="bridge-logo-part bridge-logo-span" />
        <span className="bridge-logo-light" />
      </span>
      {children}
    </span>
  );
}
