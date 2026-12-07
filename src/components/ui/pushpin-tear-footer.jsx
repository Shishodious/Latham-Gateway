import * as React from 'react';
import { Link } from 'react-router-dom';

/**
 * Pushpin Tear Footer — the footer as a torn poster.
 *
 * A teal sheet carries the call to action, link columns and contact chrome. Its
 * bottom has been ripped away, and underneath, on the paper, sits `paperArt`
 * (here: a line drawing of the building) plus the legal row.
 *
 * When it scrolls in, the chrome assembles and the sheet rips from the middle
 * outwards with curled flaps.
 *
 * Ported to JSX from a TSX original; the tear, flaps and grain are SVG/canvas
 * built from numbers, with no dependencies.
 */

import {
  FLAPS, START, XS, clamp01, easeInOut, easeTear, flapOpen, flapPoly, introYs, makeTear, mixHex, morphYs, polyD, rng, sheetD,
} from './pushpin-tear-engine';


const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

function Icon({ name }) {
  const svg = (children) => (
    <svg viewBox="0 0 24 24" className="tpf-ico" aria-hidden="true" {...P}>
      {children}
    </svg>
  );
  switch (name) {
    case 'up': return svg(<path d="M5.5 14.5 12 8l6.5 6.5" />);
    case 'arrow': return svg(<path d="M5 12h13M13 6.5 18.5 12 13 17.5" />);
    case 'copy': return svg(<><path d="M13.5 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-6.5" /><circle cx="18.5" cy="5.5" r="2.3" /></>);
    case 'squiggle': return svg(<path d="M3.5 15c1.8-3.2 3.6-3.2 5.4 0s3.6 3.2 5.4 0 3.6-3.2 5.4 0" />);
    case 'pin': return svg(<><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>);
    default: return null;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => setReduced(mq.matches);
    onMq();
    mq.addEventListener('change', onMq);
    return () => mq.removeEventListener('change', onMq);
  }, []);
  return reduced;
}

/** Internal paths use the router; external ones open in a new tab. */
function A({ href, className, label, children, style }) {
  if (href && href.startsWith('/')) {
    return <Link to={href} className={className} aria-label={label} style={style}>{children}</Link>;
  }
  const out = !!href && /^https?:/.test(href);
  return (
    <a href={href || '#'} className={className} aria-label={label} style={style} {...(out ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
}

const CSS =
  '.tpf{position:relative;overflow:hidden;container-type:size;min-height:720px;background:var(--tpf-sheet);color:var(--tpf-on-sheet);font-family:var(--tpf-sans);isolation:isolate;-webkit-font-smoothing:antialiased;--ease:cubic-bezier(.22,1,.36,1);--fs:max(12.5px,1.75cqmin)}' +
  '.tpf *,.tpf *::before,.tpf *::after{box-sizing:border-box}' +
  ':where(.tpf) a{color:inherit;text-decoration:none}' +
  ':where(.tpf) button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}' +
  ':where(.tpf) :focus-visible{outline:1.5px solid currentColor;outline-offset:4px;border-radius:4px}' +
  '.tpf-stage{position:absolute;left:0;top:0;max-width:none;display:block;pointer-events:none;z-index:0}' +
  '.tpf-sheet{fill:var(--tpf-sheet)}.tpf-paper{fill:var(--tpf-paper)}.tpf-rim{fill:var(--tpf-rim)}' +
  '.tpf-ico{width:1.3em;height:1.3em;display:block;max-width:none;flex:none}' +
  '.tpf-z{position:absolute;z-index:2}' +
  '.tpf-ink{color:var(--tpf-on-paper)}' +
  // assembly: the sheet's chrome, then the paper's print
  '.tpf-h{transition:opacity .7s var(--ease),translate .8s var(--ease),filter .7s var(--ease);transition-delay:calc(var(--i,0)*55ms)}' +
  '.tpf:not(.s1) .tpf-h{opacity:0;translate:0 10px;filter:blur(6px)}' +
  '.tpf-p{transition:opacity .8s var(--ease),translate .9s var(--ease),filter .8s var(--ease);transition-delay:calc(480ms + var(--i,0)*70ms)}' +
  '.tpf:not(.s3) .tpf-p{opacity:0;translate:0 18px;filter:blur(8px);transition-delay:0s}' +
  // top bar
  '.tpf-top{left:0;right:0;top:7.5%;transform:translateY(-50%);display:flex;align-items:center;justify-content:space-between;padding:0 7%;font-size:var(--fs)}' +
  '.tpf-row{display:flex;align-items:center;gap:.9em}' +
  '.tpf-ib{display:grid;place-items:center;width:2.2em;height:2.2em;border-radius:50%;border:1px solid color-mix(in srgb,currentColor 30%,transparent);transition:transform .35s var(--ease),background-color .25s}' +
  '.tpf-ib:hover{transform:translateY(-2px);background:color-mix(in srgb,currentColor 14%,transparent)}' +
  '.tpf-addr{display:flex;align-items:center;gap:.5em;opacity:.8;letter-spacing:.02em;transition:opacity .25s}' +
  '.tpf-addr:hover{opacity:1}' +
  '.tpf-logo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:.55em;font-size:max(15px,2.3cqmin);font-weight:600;letter-spacing:-.02em;white-space:nowrap}' +
  '.tpf-mail{display:flex;align-items:center;gap:.6em;letter-spacing:.01em;padding:.35em .2em;transition:transform .35s var(--ease)}' +
  '.tpf-mail:hover{transform:translateY(-2px)}' +
  '.tpf-mail span{background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .4s var(--ease)}' +
  '.tpf-mail:hover span{background-size:100% 1px}' +
  '.tpf-toast{position:absolute;top:calc(100% + .5em);right:0;font-size:max(11px,1.5cqmin);letter-spacing:.04em;white-space:nowrap;padding:.35em .8em;border-radius:99px;background:var(--tpf-on-sheet);color:var(--tpf-sheet);opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .35s var(--ease);pointer-events:none}' +
  '.tpf-toast.on{opacity:1;transform:none}' +
  // call to action
  '.tpf-cta{left:50%;top:14.5%;width:min(600px,52cqw);transform:translateX(-50%);text-align:center;display:grid;justify-items:center}' +
  '.tpf-eyebrow{display:inline-flex;align-items:center;gap:.6em;font-size:max(11px,1.45cqmin);font-weight:600;letter-spacing:.18em;text-transform:uppercase;opacity:.75;margin-bottom:max(10px,1.4cqmin)}' +
  '.tpf-live{position:relative;width:.55em;height:.55em;border-radius:50%;background:#7fe0c9}' +
  '.tpf-live::after{content:"";position:absolute;inset:0;border-radius:50%;border:1.5px solid #7fe0c9;animation:tpf-ping 2.2s var(--ease) infinite}' +
  '.tpf-cta h2{all:unset;display:block;font-size:max(28px,4.5cqmin);font-weight:500;letter-spacing:-.035em;line-height:1.05;text-wrap:balance}' +
  '.tpf-cta p{all:unset;display:block;margin-top:max(10px,1.5cqmin);font-size:max(13.5px,1.8cqmin);line-height:1.6;opacity:.75;text-wrap:pretty}' +
  '.tpf-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:max(10px,1.2cqmin);margin-top:max(16px,2.4cqmin)}' +
  '.tpf-btn{display:inline-flex;align-items:center;gap:.55em;height:max(42px,5.4cqmin);padding:0 1.5em;border-radius:99px;font-size:max(13px,1.65cqmin);font-weight:600;transition:transform .35s var(--ease),box-shadow .35s var(--ease),background-color .25s}' +
  '.tpf-btn.solid{background:var(--tpf-on-sheet);color:var(--tpf-sheet)}' +
  '.tpf-btn.solid:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(0,0,0,.18)}' +
  '.tpf-btn.solid .tpf-ico{transition:transform .35s var(--ease)}.tpf-btn.solid:hover .tpf-ico{transform:translateX(3px)}' +
  '.tpf-btn.ghost{border:1px solid color-mix(in srgb,var(--tpf-on-sheet) 40%,transparent)}' +
  '.tpf-btn.ghost:hover{background:color-mix(in srgb,var(--tpf-on-sheet) 12%,transparent)}' +
  // link columns
  '.tpf-col{top:21%;display:grid;gap:max(5px,.8cqmin);font-size:var(--fs)}' +
  '.tpf-col.l{left:7%;justify-items:start}.tpf-col.r{right:7%;justify-items:end;text-align:right}' +
  '.tpf-col h3{all:unset;display:flex;align-items:center;gap:.8em;margin-bottom:max(4px,.5cqmin);opacity:.6;text-transform:uppercase;letter-spacing:.14em;font-size:.82em;font-weight:600}' +
  '.tpf-col.r h3{flex-direction:row-reverse}' +
  '.tpf-col h3 .tpf-ico{width:1.3em;height:1.3em}' +
  '.tpf-col ul{all:unset;display:grid;gap:max(5px,.75cqmin);justify-items:inherit}' +
  '.tpf-col li{list-style:none}' +
  '.tpf-col li a{display:inline-block;opacity:.88;transition:transform .35s var(--ease),opacity .25s}' +
  '.tpf-col li a:hover{opacity:1}' +
  '.tpf-col.l li a:hover{transform:translateX(4px)}.tpf-col.r li a:hover{transform:translateX(-4px)}' +
  '.tpf-big{margin-top:max(8px,1.1cqmin);font-size:max(26px,4.2cqmin);letter-spacing:-.03em;line-height:1;text-decoration:underline;text-decoration-thickness:max(1.5px,.04em);text-underline-offset:.12em;transition:text-underline-offset .35s var(--ease)}' +
  '.tpf .tpf-big:hover{text-underline-offset:.22em}' +
  // paper art
  '.tpf-art{left:50%;top:59%;width:min(86cqw,calc(31cqh * 3.32));aspect-ratio:3.32;transform:translateX(-50%);z-index:1;color:var(--tpf-art);pointer-events:none}' +
  '.tpf-art svg{display:block;width:100%;height:100%;overflow:visible}' +
  '.tpf-art path{fill:none;stroke:currentColor;stroke-width:1.15;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1s cubic-bezier(.65,0,.35,1);transition-delay:calc(600ms + var(--d,0ms))}' +
  '.tpf.s3 .tpf-art path{stroke-dashoffset:0}' +
  // printed on the paper
  '.tpf-foot{left:0;right:0;bottom:4.5%;display:flex;align-items:center;justify-content:space-between;gap:1.5em;padding:0 7%;font-size:max(12px,1.6cqmin)}' +
  '.tpf-credit{position:absolute;left:50%;transform:translateX(-50%);font-size:max(10px,1.3cqmin);letter-spacing:.14em;text-transform:uppercase;opacity:.6;white-space:nowrap}' +
  '.tpf-legal{display:flex;gap:1.6em}' +
  '.tpf-legal a{background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .4s var(--ease)}' +
  '.tpf-legal a:hover{background-size:100% 1px}' +
  // phone column
  '@container (max-width: 700px){' +
  '.tpf-top{padding:0 6%}.tpf-addr span,.tpf-mail span{display:none}' +
  '.tpf-cta{top:13%;width:88cqw}.tpf-cta p{display:none}' +
  '.tpf-col{top:39%}.tpf-col.l{left:6%}.tpf-col.r{right:6%}.tpf-col li:nth-child(n+3){display:none}.tpf-big{font-size:24px}' +
  '.tpf-art{top:66%}' +
  '.tpf-foot{flex-direction:column;gap:.4em;padding:0 6%;bottom:3%}.tpf-credit{position:static;transform:none}.tpf-legal{gap:1.2em}' +
  '}' +
  '@keyframes tpf-ping{0%{transform:scale(1);opacity:.9}80%,100%{transform:scale(2.6);opacity:0}}' +
  '@media (prefers-reduced-motion: reduce){.tpf *,.tpf *::before,.tpf *::after{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}}';

export default function PushpinTearFooter({
  name = 'Latham Gateway',
  logo = null,
  logoHref = '/',
  address = null,
  email = 'hello@example.com',
  cta = null,
  columns = [],
  legalLinks = [],
  copyright = '',
  credit = '',
  paperArt = null,
  sheet = '#026362',
  paper = '#eef3f2',
  sheetInk = '#ffffff',
  paperInk = '#0f5150',
  artInk,
  seed = 7,
  height = '100svh',
  fontSans = 'Inter, system-ui, sans-serif',
  className = '',
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const rootRef = React.useRef(null);
  const svgRef = React.useRef(null);
  const sheetRef = React.useRef(null);
  const rimRef = React.useRef(null);
  const flapRefs = React.useRef([]);
  const gradRefs = React.useRef([]);
  const timers = React.useRef([]);

  const still = useReducedMotion();
  const [stage, setStage] = React.useState(0);
  const [visible, setVisible] = React.useState(false);
  const [toast, setToast] = React.useState('');
  const [grain, setGrain] = React.useState('');

  const st = React.useRef({
    W: 0,
    H: 0,
    tear: makeTear(seed),
    prev: null,
    from: [],
    ys: [],
    mode: 'wait',
    t0: 0,
    dur: 1,
    raf: 0,
    px: -1e4,
    py: -1e4,
    lift: new Array(FLAPS).fill(0),
    still: false,
    busy: false,
    seed,
  });
  React.useEffect(() => { st.current.still = still; }, [still]);

  const later = (fn, ms) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // ---- drawing ----------------------------------------------------------------
  const frame = React.useCallback(function loop(now) {
    const s = st.current;
    s.raf = 0;
    const { W, H, tear } = s;
    if (!W || !H) return;
    let busy = false;
    let ys;
    const open = new Array(FLAPS).fill(1);
    const openOld = new Array(FLAPS).fill(0);
    if (s.mode === 'wait') {
      ys = tear.ys.map(() => START);
      open.fill(0);
    } else if (s.mode === 'intro') {
      const p = (now - s.t0) / s.dur;
      ys = introYs(tear, Math.min(1, p));
      tear.flaps.forEach((f, k) => (open[k] = flapOpen(tear, f, Math.min(1, p))));
      if (p >= 1) s.mode = 'rest';
      else busy = true;
    } else if (s.mode === 'morph') {
      const p = (now - s.t0) / s.dur;
      ys = morphYs(s.from, tear, Math.min(1, p));
      open.fill(easeTear((p - 0.5) / 0.5));
      openOld.fill(1 - easeInOut(p / 0.35));
      if (p >= 1) s.mode = 'rest';
      else busy = true;
    } else ys = tear.ys;
    s.ys = ys;

    // flaps lift towards a nearby pointer
    tear.flaps.forEach((f, k) => {
      const b = Math.min(ys.length - 1, f.at + f.span);
      const mx = ((XS[f.at] + XS[b]) / 2) * W;
      const my = ((ys[f.at] + ys[b]) / 2) * H;
      const target = s.still ? 0 : clamp01(1 - Math.hypot(s.px - mx, s.py - my) / (0.2 * Math.max(W, 520)));
      s.lift[k] += (target - s.lift[k]) * 0.14;
      if (Math.abs(target - s.lift[k]) > 0.003) busy = true;
      open[k] *= 1 + 0.32 * s.lift[k];
    });

    sheetRef.current?.setAttribute('d', sheetD(ys, W, H, tear.rim));
    rimRef.current?.setAttribute('d', sheetD(ys, W, H));
    const draw = (k, f, o) => {
      const el = flapRefs.current[k];
      const g = gradRefs.current[k];
      if (!el || !g) return;
      if (!f || o < 0.01) return el.setAttribute('d', '');
      const pts = flapPoly(ys, f, W, H, o);
      el.setAttribute('d', polyD(pts));
      const b = Math.min(ys.length - 1, f.at + f.span);
      const tip = pts[f.span + 3];
      g.setAttribute('x1', String(((XS[f.at] + XS[b]) / 2) * W));
      g.setAttribute('y1', String(((ys[f.at] + ys[b]) / 2) * H));
      g.setAttribute('x2', String(tip[0]));
      g.setAttribute('y2', String(tip[1]));
    };
    for (let k = 0; k < FLAPS; k++) {
      draw(k, tear.flaps[k], open[k]);
      draw(FLAPS + k, s.prev?.flaps[k], openOld[k]);
    }
    if (busy) s.raf = requestAnimationFrame(loop);
  }, []);

  const kick = React.useCallback(() => {
    const s = st.current;
    if (!s.raf && typeof requestAnimationFrame !== 'undefined') s.raf = requestAnimationFrame(frame);
  }, [frame]);

  // size
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const s = st.current;
    const ro = new ResizeObserver(() => {
      s.W = el.clientWidth;
      s.H = el.clientHeight;
      const svg = svgRef.current;
      if (svg) {
        svg.setAttribute('width', String(s.W));
        svg.setAttribute('height', String(s.H));
        svg.setAttribute('viewBox', '0 0 ' + s.W + ' ' + s.H);
      }
      kick();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [kick]);

  // visibility
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.22 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // grain tile, once
  React.useEffect(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 160;
    const g = c.getContext('2d');
    if (!g) return;
    const img = g.createImageData(160, 160);
    const r = rng(42);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() < 0.5 ? 0 : 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = Math.floor(r() * 46);
    }
    g.putImageData(img, 0, 0);
    setGrain(c.toDataURL());
  }, []);

  // the opening: chrome, rip
  React.useEffect(() => {
    if (!visible || stage > 0) return;
    const s = st.current;
    if (still) {
      setStage(3);
      s.mode = 'rest';
      kick();
      return;
    }
    setStage(1);
    later(() => setStage(2), 640);
    later(() => {
      setStage(3);
      s.mode = 'intro';
      s.t0 = performance.now();
      s.dur = 1550;
      kick();
    }, 1140);
  }, [visible, stage, still, kick]);

  React.useEffect(() => {
    const ids = timers.current;
    return () => ids.forEach((id) => clearTimeout(id));
  }, []);

  // ---- actions ----------------------------------------------------------------
  const onPointerMove = (e) => {
    const el = rootRef.current;
    const s = st.current;
    if (!el || s.still) return;
    const r = el.getBoundingClientRect();
    s.px = e.clientX - r.left;
    s.py = e.clientY - r.top;
    kick();
  };
  const onPointerLeave = () => {
    const s = st.current;
    s.px = s.py = -1e4;
    kick();
  };

  const flash = (msg) => {
    setToast(msg);
    later(() => setToast(''), 1600);
  };
  const copyEmail = () => {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(email).then(() => flash('Email copied'), () => flash(email));
    else flash(email);
  };
  const toTop = () => window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });

  // ---- colours ----------------------------------------------------------------
  const isHex = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
  const flapBase = mixHex(isHex(paper) ? paper : '#eef3f2', '#ffffff', 0.35);
  const vars = {
    height: typeof height === 'number' ? height + 'px' : height,
    '--tpf-sheet': sheet,
    '--tpf-paper': paper,
    '--tpf-on-sheet': sheetInk,
    '--tpf-on-paper': paperInk,
    '--tpf-art': artInk ?? sheet,
    '--tpf-rim': mixHex(flapBase, '#ffffff', 0.6),
    '--tpf-sans': fontSans,
  };

  const cols = columns.slice(0, 2);
  const H = (i) => ({ '--i': i });
  const cls = ['tpf', stage >= 1 && 's1', stage >= 2 && 's2', stage >= 3 && 's3', className].filter(Boolean).join(' ');

  return (
    <footer ref={rootRef} className={cls} style={vars} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <style>{CSS}</style>

      <svg ref={svgRef} className="tpf-stage" aria-hidden="true">
        <defs>
          <radialGradient id={uid + 'v'} cx=".5" cy=".78" r=".75">
            <stop offset=".45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#0a2e2e" stopOpacity=".08" />
          </radialGradient>
          <linearGradient id={uid + 'l'} x1="0" y1="0" x2=".35" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".12" />
            <stop offset=".55" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#001a1a" stopOpacity=".16" />
          </linearGradient>
          {grain && (
            <pattern id={uid + 'g'} width="160" height="160" patternUnits="userSpaceOnUse">
              <image href={grain} width="160" height="160" />
            </pattern>
          )}
          <filter id={uid + 'd'} x="-5%" y="-5%" width="110%" height="120%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#062a2a" floodOpacity=".32" />
          </filter>
          <filter id={uid + 'f'} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="-2" dy="4" stdDeviation="4" floodColor="#062a2a" floodOpacity=".26" />
          </filter>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <linearGradient key={k} id={uid + 'fg' + k} ref={(el) => { gradRefs.current[k] = el; }} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={mixHex(flapBase, '#1c3a3a', 0.34)} />
              <stop offset=".5" stopColor={mixHex(flapBase, '#1c3a3a', 0.08)} />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
          ))}
          <path id={uid + 's'} ref={sheetRef} />
        </defs>
        <rect className="tpf-paper" width="100%" height="100%" />
        <rect width="100%" height="100%" fill={'url(#' + uid + 'v)'} style={{ mixBlendMode: 'multiply' }} />
        {grain && <rect width="100%" height="100%" fill={'url(#' + uid + 'g)'} opacity=".32" />}
      </svg>

      {/* ---- printed on the paper, under the sheet ---- */}
      {paperArt && <div className="tpf-z tpf-art">{paperArt}</div>}

      <svg className="tpf-stage" aria-hidden="true" style={{ zIndex: 1, width: '100%', height: '100%' }}>
        <g className="tpf-sheet-g" filter={'url(#' + uid + 'd)'}>
          <path ref={rimRef} className="tpf-rim" />
          <use href={'#' + uid + 's'} className="tpf-sheet" />
        </g>
        <use href={'#' + uid + 's'} fill={'url(#' + uid + 'l)'} />
        {grain && <use href={'#' + uid + 's'} fill={'url(#' + uid + 'g)'} opacity=".45" />}
        <g filter={'url(#' + uid + 'f)'}>
          {Array.from({ length: FLAPS * 2 }, (_, k) => (
            <path key={k} ref={(el) => { flapRefs.current[k] = el; }} fill={'url(#' + uid + 'fg' + k + ')'} />
          ))}
        </g>
      </svg>

      {/* ---- on the sheet ---- */}
      <div className="tpf-z tpf-top">
        <div className="tpf-row tpf-h" style={H(0)}>
          <button type="button" className="tpf-ib" onClick={toTop} aria-label="Back to top" title="Back to top">
            <Icon name="up" />
          </button>
          {address && (
            <A href={address.href} className="tpf-addr" label={address.label}>
              <Icon name="pin" />
              <span>{address.label}</span>
            </A>
          )}
        </div>
        <A href={logoHref} className="tpf-logo tpf-h" label={name + ', home'} style={H(1)}>
          {logo}
          <span>{name}</span>
        </A>
        <div className="tpf-h" style={{ ...H(2), position: 'relative' }}>
          <button type="button" className="tpf-mail" onClick={copyEmail} aria-label={'Copy ' + email} title="Copy email">
            <span>{email}</span>
            <Icon name="copy" />
          </button>
          <span className={'tpf-toast' + (toast ? ' on' : '')} role="status" aria-live="polite">
            {toast}
          </span>
        </div>
      </div>

      {cta && (
        <div className="tpf-z tpf-cta">
          {cta.status && (
            <span className="tpf-eyebrow tpf-h" style={H(3)}>
              <i className="tpf-live" aria-hidden="true" />
              {cta.status}
            </span>
          )}
          <h2 className="tpf-h" style={H(4)}>{cta.heading}</h2>
          {cta.subtext && <p className="tpf-h" style={H(5)}>{cta.subtext}</p>}
          <div className="tpf-btns tpf-h" style={H(6)}>
            {cta.primary && (
              <A href={cta.primary.href} className="tpf-btn solid">
                {cta.primary.label}
                <Icon name="arrow" />
              </A>
            )}
            {cta.secondary && (
              <A href={cta.secondary.href} className="tpf-btn ghost">{cta.secondary.label}</A>
            )}
          </div>
        </div>
      )}

      {cols.map((c, i) => (
        <nav key={i} className={'tpf-z tpf-col tpf-h ' + (i ? 'r' : 'l')} style={H(5 + i)} aria-label={c.title}>
          <h3>
            {c.title}
            <Icon name="squiggle" />
          </h3>
          <ul>
            {c.links.map((l, j) => (
              <li key={j}>
                <A href={l.href}>{l.label}</A>
              </li>
            ))}
          </ul>
          {c.cta && <A href={c.cta.href} className="tpf-big">{c.cta.label}</A>}
        </nav>
      ))}

      <div className="tpf-z tpf-foot tpf-ink">
        <span className="tpf-p" style={H(3)}>{copyright}</span>
        {credit && <span className="tpf-credit tpf-p" style={H(4)}>{credit}</span>}
        <nav className="tpf-legal tpf-p" style={H(5)} aria-label="More">
          {legalLinks.map((l) => (
            <A key={l.label} href={l.href}>{l.label}</A>
          ))}
        </nav>
      </div>
    </footer>
  );
}
