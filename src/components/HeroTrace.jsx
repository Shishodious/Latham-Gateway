import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import trace from '../data/heroTrace.json';
import './HeroTrace.css';

// Timeline (ms). Strokes start over DRAW_SPREAD, each taking STROKE to draw;
// the photo starts fading in at REVEAL_AT (or once loaded, if later).
const DRAW_SPREAD = 550;
const STROKE = 225;
const REVEAL_AT = 725;
const REVEAL_FOR = 1100;

// Like a site loader, the intro plays once per page load, not on every return to Home.
let playedThisLoad = false;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * HeroTrace
 *
 * Hand-draws the building's outline over a paper background, then fades the
 * hero photo in underneath so it lands exactly on the drawn lines.
 * The line art (src/data/heroTrace.json) is traced from /images/IMG_4822.jpeg,
 * so this only runs when `enabled` (i.e. that photo is the one shown).
 */
export function HeroTrace({ imageSrc, enabled = true, children }) {
  const [animate] = useState(() => enabled && !playedThisLoad && !prefersReducedMotion());
  const active = animate && enabled;
  // draw → reveal → done
  const [animPhase, setPhase] = useState('draw');
  const phase = active ? animPhase : 'done';

  useEffect(() => {
    if (!active) return;
    playedThisLoad = true;
    let loaded = false;
    let timeUp = false;
    let doneTimer;
    const reveal = () => {
      if (!loaded || !timeUp) return;
      setPhase('reveal');
      doneTimer = setTimeout(() => setPhase('done'), REVEAL_FOR);
    };
    const img = new Image();
    img.onload = img.onerror = () => { loaded = true; reveal(); };
    img.src = imageSrc;
    const revealTimer = setTimeout(() => { timeUp = true; reveal(); }, REVEAL_AT);
    return () => { clearTimeout(revealTimer); clearTimeout(doneTimer); };
  }, [active, imageSrc]);

  // Acts as the site loader: navbar, hero copy and scrolling stay hidden until the photo is in.
  // Layout effect so the navbar never flashes before the first paint.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (phase === 'done') {
      root.classList.remove('intro-active');
      return;
    }
    root.classList.add('intro-active');
    return () => root.classList.remove('intro-active');
  }, [phase]);

  const strokes = useMemo(() => {
    const items = [
      ...trace.lines.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`),
      ...trace.curves.map((pts) => `M${pts.map((p) => p.join(' ')).join('L')}`),
    ];
    const n = items.length;
    return items.map((d, i) => ({ d, delay: Math.round((i / n) * DRAW_SPREAD) }));
  }, []);

  if (!enabled) return children;

  return (
    <div
      className={`hero-trace hero-trace--${phase}`}
      style={{ '--stroke-ms': `${STROKE}ms`, '--reveal-ms': `${REVEAL_FOR}ms` }}
    >
      <div className="hero-trace__photo">{children}</div>
      {phase !== 'done' && (
        <svg
          className="hero-trace__lines"
          viewBox={`0 0 ${trace.w} ${trace.h}`}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {strokes.map(({ d, delay }, i) => (
            <path key={i} d={d} pathLength="1" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </svg>
      )}
    </div>
  );
}
