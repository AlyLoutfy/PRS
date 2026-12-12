// Generative illustrations for the picture slots the design still leaves empty: the three service fields (Expertise,
// home) and the Academy's workshop and seminar while Sanity has no picture for them. Thin-line, brand palette,
// canvas 2D.
const INK = '53, 52, 47';
const BLUE = '0, 111, 181';
const RUST = '191, 71, 44';
const SAGE = '94, 138, 104';
// The words in the drawings set like the site's other small text (12 Dec, the client: "keep the fonts like mine"):
// the site's text font (--sans: Suisse Intl, or the stand-in Inter when the licensed fonts are missing) at 12 px,
// regular, in ink and as written (no capitals), like the picture captions and labels. Read when this module loads
// (in the browser, after the styles); drawn again once the fonts have loaded (initIllustrations).
const SANS = getComputedStyle(document.documentElement).getPropertyValue('--sans').trim() || '"Helvetica Neue", Arial, sans-serif';
const FONT = `400 12px ${SANS}`;
const TEXT = `rgb(${INK})`;
const rgba = (c: string, a: number) => `rgba(${c}, ${a})`;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
// a word at the top right, level with the figure's label (.illo__tag: 10 px in, its 18 px line from 10 px down)
const corner = (ctx: CanvasRenderingContext2D, w: number, text: string) => {
  ctx.font = FONT;
  ctx.fillStyle = TEXT;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w - 10, 19);
  ctx.textBaseline = 'alphabetic';
};

interface Scene {
  resize(w: number, h: number): void;
  step(dt: number): void;
  draw(ctx: CanvasRenderingContext2D): void;
  settle?(): void;
}

/* ------------------------------------------------------------------ RNG */
function mulberry(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (rnd: () => number) => {
  const u = Math.max(1e-9, rnd());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
};

/* ================================================================== 1. Galton board */
function galton(): Scene {
  const R = 10;
  const N = 240;
  let w = 0, h = 0, cx = 0, top = 0, dx = 0, dy = 0, binTop = 0, binBottom = 0, unit = 0;
  type Ball = { path: number[]; k: number; tk: number; fall: number; bin: number; vy: number; y: number; done: boolean };
  let balls: Ball[] = [];
  let bins = new Array(R + 1).fill(0);
  let landed = 0;
  let spawnAcc = 0;
  let phase: 'run' | 'hold' | 'fade' = 'run';
  let phaseT = 0;
  let alpha = 1;
  let rnd = mulberry(7);
  const binom = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
  const pmf = Array.from({ length: R + 1 }, (_, j) => binom(R, j) / 2 ** R);

  const xAt = (k: number, s: number) => cx + (s - k / 2) * dx;
  const spawn = () => {
    const path: number[] = [];
    for (let i = 0; i < R; i++) path.push(rnd() < 0.5 ? 0 : 1);
    balls.push({ path, k: 0, tk: 0, fall: 0, bin: path.reduce((a, b) => a + b, 0), vy: 0, y: 0, done: false });
  };
  const reset = () => { balls = []; bins = new Array(R + 1).fill(0); landed = 0; phase = 'run'; alpha = 1; rnd = mulberry(Math.floor(Math.random() * 1e9)); };

  return {
    resize(W, H) {
      w = W; h = H; cx = w / 2;
      top = h * 0.14;
      dy = (h * 0.44) / R;
      dx = Math.min(dy * 1.25, (w * 0.8) / R);
      binTop = top + R * dy + h * 0.05;
      binBottom = h * 0.9;
      unit = (binBottom - binTop) / (N * pmf[R / 2] * 1.18);
    },
    step(dt) {
      if (phase === 'run') {
        spawnAcc += dt;
        while (spawnAcc > 0.055 && landed + balls.length < N) { spawn(); spawnAcc -= 0.055; }
        for (const b of balls) {
          if (b.k < R) {
            b.tk += dt * 8.5;
            while (b.tk >= 1 && b.k < R) { b.tk -= 1; b.k++; }
          } else if (!b.done) {
            b.vy += dt * 900;
            b.y += b.vy * dt;
            const stack = binBottom - bins[b.bin] * unit;
            if (top + R * dy + b.y >= stack - 2) { b.done = true; bins[b.bin]++; landed++; }
          }
        }
        balls = balls.filter((b) => !b.done);
        if (landed >= N) { phase = 'hold'; phaseT = 0; }
      } else if (phase === 'hold') {
        phaseT += dt;
        if (phaseT > 2.2) { phase = 'fade'; phaseT = 0; }
      } else {
        phaseT += dt;
        alpha = Math.max(0, 1 - phaseT / 0.8);
        if (alpha === 0) reset();
      }
    },
    settle() {
      bins = pmf.map((p) => Math.round(p * N));
      landed = N;
      balls = [];
      phase = 'hold';
    },
    draw(ctx) {
      ctx.clearRect(0, 0, w, h);
      // pegs
      ctx.fillStyle = rgba(INK, 0.42);
      for (let k = 0; k < R; k++)
        for (let i = 0; i <= k; i++) { ctx.beginPath(); ctx.arc(xAt(k, i), top + k * dy, 1.3, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = alpha;
      // bins
      const bw = dx * 0.62;
      for (let j = 0; j <= R; j++) {
        const x = cx + (j - R / 2) * dx;
        const hgt = bins[j] * unit;
        ctx.fillStyle = rgba(BLUE, 0.13);
        ctx.fillRect(x - bw / 2, binBottom - hgt, bw, hgt);
        ctx.strokeStyle = rgba(BLUE, 0.75);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x - bw / 2, binBottom - hgt + 0.5); ctx.lineTo(x + bw / 2, binBottom - hgt + 0.5); ctx.stroke();
      }
      // baseline
      ctx.strokeStyle = rgba(INK, 0.35);
      ctx.beginPath(); ctx.moveTo(cx - (R / 2 + 0.7) * dx, binBottom + 0.5); ctx.lineTo(cx + (R / 2 + 0.7) * dx, binBottom + 0.5); ctx.stroke();
      // expected density (normal approximation)
      if (landed > 8) {
        const mu = R / 2, sd = Math.sqrt(R / 4);
        ctx.strokeStyle = rgba(RUST, 0.9);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let s = -0.6; s <= R + 0.6; s += 0.05) {
          const y = landed * (Math.exp(-((s - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI))) * unit;
          const x = cx + (s - R / 2) * dx;
          s <= -0.55 ? ctx.moveTo(x, binBottom - y) : ctx.lineTo(x, binBottom - y);
        }
        ctx.stroke();
      }
      // balls in flight
      ctx.fillStyle = rgba(BLUE, 1);
      for (const b of balls) {
        let x: number, y: number;
        if (b.k < R) {
          const s0 = b.path.slice(0, b.k).reduce((a, c) => a + c, 0);
          const s1 = s0 + b.path[b.k];
          const x0 = b.k === 0 ? cx : xAt(b.k, s0);
          const x1 = xAt(b.k + 1, s1);
          x = x0 + (x1 - x0) * b.tk;
          y = top + (b.k + b.tk) * dy - Math.sin(Math.PI * b.tk) * dy * 0.32 - dy * 0.35;
        } else {
          x = cx + (b.bin - R / 2) * dx;
          y = top + R * dy + b.y - dy * 0.35;
        }
        ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      corner(ctx, w, `n = ${landed}`);
    },
  };
}

/* ================================================================== 2. Process flow */
function flow(labels: string[]): Scene {
  let w = 0, h = 0;
  const stages = [3, 2, 3, 1];
  type Node = { x: number; y: number; pulse: number };
  let nodes: Node[][] = [];
  type P = { s: number; from: number; to: number; t: number; speed: number; hi: boolean };
  let parts: P[] = [];
  let acc = 0;
  const rnd = mulberry(11);
  const hiPath = [1, 0, 1, 0];

  const bez = (a: Node, b: Node, t: number) => {
    const x0 = a.x + 5, x3 = b.x - 5, cxo = (x3 - x0) * 0.5;
    const mt = 1 - t;
    const x = mt ** 3 * x0 + 3 * mt * mt * t * (x0 + cxo) + 3 * mt * t * t * (x3 - cxo) + t ** 3 * x3;
    const y = mt ** 3 * a.y + 3 * mt * mt * t * a.y + 3 * mt * t * t * b.y + t ** 3 * b.y;
    return { x, y };
  };
  const spawn = () => {
    const hi = rnd() < 0.28;
    const from = hi ? hiPath[0] : Math.floor(rnd() * stages[0]);
    const to = hi ? hiPath[1] : Math.floor(rnd() * stages[1]);
    parts.push({ s: 0, from, to, t: 0, speed: 0.55 + rnd() * 0.35, hi });
  };

  return {
    resize(W, H) {
      w = W; h = H;
      nodes = stages.map((n, s) => {
        const x = w * (0.13 + s * 0.247);
        return Array.from({ length: n }, (_, i) => ({ x, y: n === 1 ? h * 0.47 : h * (0.24 + (i * 0.46) / (n - 1)), pulse: 0 }));
      });
    },
    step(dt) {
      acc += dt;
      while (acc > 0.16) { spawn(); acc -= 0.16; }
      for (const p of parts) {
        p.t += dt * p.speed;
        if (p.t >= 1) {
          const nextStage = p.s + 1;
          nodes[nextStage][p.to].pulse = 1;
          if (nextStage >= stages.length - 1) { p.s = -1; continue; }
          p.s = nextStage;
          p.from = p.to;
          p.to = p.hi ? hiPath[nextStage + 1] : Math.floor(rnd() * stages[nextStage + 1]);
          p.t = 0;
        }
      }
      parts = parts.filter((p) => p.s >= 0);
      nodes.flat().forEach((n) => (n.pulse = Math.max(0, n.pulse - dt * 1.6)));
    },
    settle() {
      parts = [];
    },
    draw(ctx) {
      ctx.clearRect(0, 0, w, h);
      // edges
      for (let s = 0; s < stages.length - 1; s++)
        for (let i = 0; i < stages[s]; i++)
          for (let j = 0; j < stages[s + 1]; j++) {
            const hi = hiPath[s] === i && hiPath[s + 1] === j;
            ctx.strokeStyle = hi ? rgba(BLUE, 0.55) : rgba(INK, 0.16);
            ctx.lineWidth = hi ? 1.3 : 1;
            ctx.beginPath();
            for (let t = 0; t <= 1.0001; t += 0.05) {
              const q = bez(nodes[s][i], nodes[s + 1][j], t);
              t === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
            }
            ctx.stroke();
          }
      // particles
      for (const p of parts) {
        const q = bez(nodes[p.s][p.from], nodes[p.s + 1][p.to], p.t);
        ctx.fillStyle = p.hi ? rgba(BLUE, 1) : rgba(INK, 0.62);
        ctx.beginPath(); ctx.arc(q.x, q.y, p.hi ? 2.3 : 1.7, 0, Math.PI * 2); ctx.fill();
      }
      // nodes
      nodes.forEach((col, s) =>
        col.forEach((n) => {
          if (n.pulse > 0) {
            ctx.strokeStyle = rgba(s === stages.length - 1 ? RUST : BLUE, n.pulse * 0.6);
            ctx.lineWidth = 1;
            const r = 6 + (1 - n.pulse) * 12;
            ctx.strokeRect(n.x - r, n.y - r, r * 2, r * 2);
          }
          ctx.fillStyle = '#f2f2f2';
          ctx.strokeStyle = rgba(INK, 0.85);
          ctx.lineWidth = 1;
          const r = s === stages.length - 1 ? 6 : 4.5;
          ctx.fillRect(n.x - r, n.y - r, r * 2, r * 2);
          ctx.strokeRect(n.x - r + 0.5, n.y - r + 0.5, r * 2 - 1, r * 2 - 1);
        }),
      );
      // stage labels
      ctx.font = FONT;
      ctx.textAlign = 'center';
      ctx.fillStyle = TEXT;
      labels.forEach((l, s) => nodes[s] && ctx.fillText(l, nodes[s][0].x, h * 0.9));
    },
  };
}

/* ================================================================== 3. Tolerance band */
function band(labels: string[]): Scene {
  let w = 0, h = 0, x0 = 0, x1 = 0, mid = 0, amp = 0, bw = 0;
  const STEP = 5;
  let ref: number[] = [];
  let dev: number[] = [];
  let fix: number[] = [];
  let head = 0;
  let phase: 'draw' | 'hold' | 'fade' = 'draw';
  let pt = 0;
  let alpha = 1;
  let seed = 3;
  let n = 0;

  const gen = () => {
    const rnd = mulberry(seed++);
    n = Math.max(8, Math.floor((x1 - x0) / STEP));
    const phi = rnd() * Math.PI * 2;
    ref = Array.from({ length: n }, (_, i) => mid + Math.sin((i / n) * Math.PI * 2.1 + phi) * amp - (i / n - 0.5) * amp * 0.6);
    dev = [];
    let e = 0;
    for (let i = 0; i < n; i++) {
      e = e * 0.9 + gauss(rnd) * bw * 0.16;
      if (rnd() < 0.012) e += (rnd() < 0.5 ? -1 : 1) * bw * (1.1 + rnd() * 0.6);
      dev.push(e);
    }
    fix = new Array(n).fill(0);
    head = 0;
  };
  const isBreach = (i: number) => Math.abs(dev[i]) > bw;

  return {
    resize(W, H) {
      w = W; h = H;
      x0 = w * 0.07; x1 = w * 0.93; mid = h * 0.5; amp = h * 0.12; bw = h * 0.1;
      gen();
    },
    step(dt) {
      if (phase === 'draw') {
        head = Math.min(n, head + dt * n * 0.19);
        for (let i = 0; i < Math.floor(head); i++) if (isBreach(i) && head - i > n * 0.08) fix[i] = Math.min(1, fix[i] + dt * 1.6);
        if (head >= n && fix.every((f, i) => !isBreach(i) || f >= 1)) { phase = 'hold'; pt = 0; }
      } else if (phase === 'hold') {
        pt += dt;
        if (pt > 2) { phase = 'fade'; pt = 0; }
      } else {
        pt += dt;
        alpha = Math.max(0, 1 - pt / 0.7);
        if (alpha === 0) { gen(); alpha = 1; phase = 'draw'; }
      }
    },
    settle() {
      head = n;
      fix = dev.map((_, i) => (isBreach(i) ? 1 : 0));
      phase = 'hold';
    },
    draw(ctx) {
      ctx.clearRect(0, 0, w, h);
      const X = (i: number) => x0 + i * STEP;
      // grid
      ctx.strokeStyle = rgba(INK, 0.07);
      ctx.lineWidth = 1;
      for (let gx = x0; gx <= x1 + 0.5; gx += Math.max(1, (x1 - x0) / 8)) { ctx.beginPath(); ctx.moveTo(Math.round(gx) + 0.5, h * 0.16); ctx.lineTo(Math.round(gx) + 0.5, h * 0.84); ctx.stroke(); }
      // band
      ctx.fillStyle = rgba(SAGE, 0.07);
      ctx.beginPath();
      ref.forEach((r, i) => (i ? ctx.lineTo(X(i), r - bw) : ctx.moveTo(X(i), r - bw)));
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(X(i), ref[i] + bw);
      ctx.closePath();
      ctx.fill();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = rgba(INK, 0.38);
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ref.forEach((r, i) => (i ? ctx.lineTo(X(i), r + sgn * bw) : ctx.moveTo(X(i), r + sgn * bw)));
        ctx.stroke();
      }
      ctx.setLineDash([1, 3]);
      ctx.strokeStyle = rgba(INK, 0.3);
      ctx.beginPath();
      ref.forEach((r, i) => (i ? ctx.lineTo(X(i), r) : ctx.moveTo(X(i), r)));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = alpha;
      const end = Math.floor(head);
      const val = (i: number) => {
        const d = dev[i];
        if (!isBreach(i)) return ref[i] + d;
        const clamped = Math.sign(d) * bw * 0.82;
        return ref[i] + d + (clamped - d) * easeOut(fix[i]);
      };
      // series
      for (let i = 1; i < end; i++) {
        const br = isBreach(i) || isBreach(i - 1);
        const f = Math.max(fix[i], fix[i - 1]);
        ctx.strokeStyle = br ? (f > 0.5 ? rgba(SAGE, 0.95) : rgba(RUST, 0.95)) : rgba(INK, 0.82);
        ctx.lineWidth = br ? 1.6 : 1.2;
        ctx.beginPath(); ctx.moveTo(X(i - 1), val(i - 1)); ctx.lineTo(X(i), val(i)); ctx.stroke();
      }
      // breach markers
      for (let i = 1; i < end - 1; i++) {
        if (isBreach(i) && Math.abs(dev[i]) >= Math.abs(dev[i - 1]) && Math.abs(dev[i]) >= Math.abs(dev[i + 1])) {
          const y = ref[i] + dev[i];
          ctx.strokeStyle = rgba(RUST, 0.85 * (1 - fix[i] * 0.6));
          ctx.beginPath(); ctx.arc(X(i), y, 4.5, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(X(i), y); ctx.lineTo(X(i), val(i)); ctx.stroke();
        }
      }
      if (end > 0 && end < n) {
        const y = val(end - 1);
        ctx.fillStyle = rgba(BLUE, 1);
        ctx.beginPath(); ctx.arc(X(end - 1), y, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = rgba(BLUE, 0.25);
        ctx.beginPath(); ctx.arc(X(end - 1), y, 7, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // legend: one row where it fits, else the first entry above the other two
      ctx.textAlign = 'left';
      if (labels.length === 3) {
        const colors = [rgba(INK, 0.5), rgba(RUST, 0.95), rgba(SAGE, 0.95)];
        const avail = x1 - x0;
        const SAMPLE = 14;
        ctx.font = FONT;
        const widths = labels.map((text) => SAMPLE + 6 + ctx.measureText(text).width);
        const total = widths.reduce((sum, v) => sum + v, 0);
        const twoRows = total + 20 > avail;
        const gap = twoRows ? 18 : Math.min(24, (avail - total) / 2);
        let lx = x0;
        let ly = twoRows ? h * 0.87 : h * 0.92;
        labels.forEach((text, i) => {
          if (twoRows && i === 1) { lx = x0; ly = h * 0.95; }
          ctx.strokeStyle = colors[i];
          ctx.setLineDash(i === 0 ? [3, 3] : []);
          ctx.beginPath(); ctx.moveTo(lx, ly - 4); ctx.lineTo(lx + SAMPLE, ly - 4); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = TEXT;
          ctx.fillText(text, lx + SAMPLE + 6, ly);
          lx += widths[i] + gap;
        });
      }
    },
  };
}

/* ------------------------------------------------------------------ the hours of a course */
// The workshop's and the seminar's ruler: a tick every hour (or quarter of an hour), the longer ones every `major`
// ticks; the hours gone in blue up to a dot; below its ends where the course starts and where it leads (labels);
// the hour it is in at the top right.
function ruler(ctx: CanvasRenderingContext2D, o: { w: number; h: number; x0: number; x1: number; hours: number; ticks: number; major: number; t: number; live: boolean; labels: string[] }) {
  const y = Math.round(o.h * 0.79) + 0.5;
  const X = (hours: number) => o.x0 + (hours / o.hours) * (o.x1 - o.x0);
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(INK, 0.35);
  ctx.beginPath();
  ctx.moveTo(o.x0, y); ctx.lineTo(o.x1, y);
  for (let i = 0; i <= o.ticks; i++) {
    const x = Math.round(X((i / o.ticks) * o.hours)) + 0.5;
    ctx.moveTo(x, y); ctx.lineTo(x, y - (i % o.major === 0 ? 6 : 3));
  }
  ctx.stroke();
  ctx.strokeStyle = rgba(BLUE, 0.9);
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(o.x0, y); ctx.lineTo(X(o.t), y); ctx.stroke();
  if (o.live) {
    ctx.fillStyle = rgba(BLUE, 1);
    ctx.beginPath(); ctx.arc(X(o.t), y, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(BLUE, 0.25);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(X(o.t), y, 7, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.font = FONT;
  ctx.fillStyle = TEXT;
  ctx.textAlign = 'left';
  ctx.fillText(o.labels[0] ?? '', o.x0, o.h * 0.91);
  ctx.textAlign = 'right';
  ctx.fillText(o.labels[1] ?? '', o.x1, o.h * 0.91);
  corner(ctx, o.w, `${Math.min(o.hours, Math.floor(o.t) + 1)} h`);
}

/* ================================================================== 4. Workshop: one topic in 16 hours */
// "from the fundamentals to advanced methods": a model refined hour by hour. The data come in (0–2.5 h), their mean
// is drawn (2–4 h), turns into the straight line that fits them (4–8 h), bends into the curve (8–12 h), and the
// band of its uncertainty opens around it (12–15 h), the points outside ringed. Below, the 16 hours.
function workshop(labels: string[]): Scene {
  const HOURS = 16;
  const N = 24;
  const RATE = 1.35; // hours a second: the 16 hours in about 12 s
  let w = 0, h = 0, x0 = 0, x1 = 0, top = 0, bottom = 0;
  let pts: { x: number; y: number }[] = [];
  let k = 3, a = 0, b = 0, mean = 0, spread = 0.1;
  let t = 0;
  let phase: 'run' | 'hold' | 'fade' = 'run';
  let pt = 0;
  let alpha = 1;
  let seed = 5;
  const truth = (x: number) => (1 - Math.exp(-k * x)) / (1 - Math.exp(-k));
  const gen = () => {
    const rnd = mulberry(seed++);
    k = 2 + rnd() * 2;
    pts = Array.from({ length: N }, (_, i) => {
      const x = (i + 0.5 + (rnd() - 0.5) * 0.7) / N;
      return { x, y: truth(x) + gauss(rnd) * 0.07 };
    });
    const mx = pts.reduce((s, p) => s + p.x, 0) / N;
    mean = pts.reduce((s, p) => s + p.y, 0) / N;
    b = pts.reduce((s, p) => s + (p.x - mx) * (p.y - mean), 0) / pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
    a = mean - b * mx;
    spread = 2 * Math.sqrt(pts.reduce((s, p) => s + (p.y - truth(p.x)) ** 2, 0) / N);
    t = 0;
  };
  const X = (x: number) => x0 + x * (x1 - x0);
  const Y = (y: number) => bottom - y * (bottom - top);
  const ramp = (from: number, to: number) => easeInOut(clamp01((t - from) / (to - from)));

  return {
    resize(W, H) {
      w = W; h = H;
      x0 = w * 0.07; x1 = w * 0.93; top = h * 0.2; bottom = h * 0.64;
      if (!pts.length) gen();
    },
    step(dt) {
      if (phase === 'run') {
        t = Math.min(HOURS, t + dt * RATE);
        if (t >= HOURS) { phase = 'hold'; pt = 0; }
      } else if (phase === 'hold') {
        pt += dt;
        if (pt > 2.4) { phase = 'fade'; pt = 0; }
      } else {
        pt += dt;
        alpha = Math.max(0, 1 - pt / 0.8);
        if (alpha === 0) { gen(); alpha = 1; phase = 'run'; }
      }
    },
    settle() {
      t = HOURS;
      phase = 'hold';
    },
    draw(ctx) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = alpha;
      const reach = ramp(2, 4), line = ramp(4, 8), bend = ramp(8, 12), open = ramp(12, 15);
      const fit = (x: number) => {
        const straight = mean + (a + b * x - mean) * line;
        return straight + (truth(x) - straight) * bend;
      };
      const STEPS = 48;
      const trace = (dy: number, upto = 1) => {
        ctx.beginPath();
        for (let s = 0; s <= STEPS * upto; s++) {
          const x = s / STEPS;
          s ? ctx.lineTo(X(x), Y(fit(x) + dy)) : ctx.moveTo(X(x), Y(fit(x) + dy));
        }
      };
      // the band
      if (open > 0) {
        const half = spread * open;
        ctx.fillStyle = rgba(SAGE, 0.07);
        trace(half);
        for (let s = STEPS; s >= 0; s--) ctx.lineTo(X(s / STEPS), Y(fit(s / STEPS) - half));
        ctx.closePath();
        ctx.fill();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = rgba(INK, 0.38);
        ctx.lineWidth = 1;
        trace(half); ctx.stroke();
        trace(-half); ctx.stroke();
        ctx.setLineDash([]);
      }
      // the line: ink while it is the mean and the straight fit, blue as it becomes the curve
      if (reach > 0) {
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = rgba(INK, 0.82 * (1 - bend));
        trace(0, reach); ctx.stroke();
        if (bend > 0) { ctx.strokeStyle = rgba(BLUE, 0.9 * bend); trace(0, reach); ctx.stroke(); }
      }
      // the data, and rings round those outside the band once it is open
      const ring = ramp(15, 16);
      pts.forEach((p, i) => {
        const shown = clamp01((t - (i / N) * 2.5) / 0.3);
        if (!shown) return;
        ctx.fillStyle = rgba(INK, 0.62 * shown);
        ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 1.9, 0, Math.PI * 2); ctx.fill();
        if (ring > 0 && Math.abs(p.y - truth(p.x)) > spread) {
          ctx.strokeStyle = rgba(RUST, 0.85 * ring);
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 4.5, 0, Math.PI * 2); ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
      ruler(ctx, { w, h, x0, x1, hours: HOURS, ticks: HOURS, major: 4, t, live: phase === 'run', labels });
    },
  };
}

/* ================================================================== 5. Seminar: a first overview in 3 hours */
// "a concise introduction to a topic … to get to know a new field first": points without order, the new field.
// Each hour a pass sorts them into groups (one round of k-means: each point to the nearest of three centres, the
// centres then to the middle of their points); after the third, rings mark the groups and lines join their centres:
// the overview. Below, the 3 hours in quarters.
function seminar(labels: string[]): Scene {
  const HOURS = 3;
  const K = 3;
  const N = 51;
  const RATE = 0.27; // hours a second: the 3 hours in about 11 s
  const TONES = [BLUE, RUST, SAGE];
  let w = 0, h = 0, x0 = 0, x1 = 0, top = 0, bottom = 0, unit = 1;
  type Pt = { x: number; y: number; group: number[] }; // group[r]: its group after round r
  let pts: Pt[] = [];
  let centres: { x: number; y: number }[][] = []; // before the first round, then after each
  let radii: number[] = [];
  let t = 0;
  let phase: 'run' | 'hold' | 'fade' = 'run';
  let pt = 0;
  let alpha = 1;
  let seed = 9;
  // The points in units of the plot's height (x from 0 to `span`, y from 0 to 1), in three groups. The centres start
  // near the middle of the field, each a little towards its group, and the rounds carry them out; a field whose third
  // round would not have found its three groups is drawn again, so the overview at the end is always right.
  const gen = () => {
    const span = (x1 - x0) / unit;
    for (let attempt = 0; attempt < 40; attempt++) {
      const rnd = mulberry(seed++);
      // three groups apart from one another and not in a line, so their rings and joining lines stay clear
      let middles = [{ x: span * 0.2, y: 0.3 }, { x: span * 0.5, y: 0.72 }, { x: span * 0.8, y: 0.32 }];
      for (let tries = 0; tries < 500; tries++) {
        const m = Array.from({ length: K }, () => ({ x: span * (0.12 + rnd() * 0.76), y: 0.18 + rnd() * 0.64 }));
        const apart = m.every((a, i) => m.every((b, j) => i >= j || Math.hypot(a.x - b.x, a.y - b.y) > 0.68));
        const [p, q, r] = m;
        if (apart && Math.abs((q.x - p.x) * (r.y - p.y) - (r.x - p.x) * (q.y - p.y)) / 2 > 0.12) { middles = m; break; }
      }
      pts = Array.from({ length: N }, (_, i) => {
        const m = middles[i % K];
        return {
          x: Math.min(span - 0.02, Math.max(0.02, m.x + gauss(rnd) * 0.11)),
          y: Math.min(0.98, Math.max(0.02, m.y + gauss(rnd) * 0.1)),
          group: [],
        };
      });
      let now = middles.map((m) => ({ x: span / 2 + (m.x - span / 2) * 0.3, y: 0.5 + (m.y - 0.5) * 0.3 }));
      centres = [now];
      for (let r = 0; r < HOURS; r++) {
        pts.forEach((p) => {
          let best = 0;
          now.forEach((c, j) => { if ((p.x - c.x) ** 2 + (p.y - c.y) ** 2 < (p.x - now[best].x) ** 2 + (p.y - now[best].y) ** 2) best = j; });
          p.group[r] = best;
        });
        now = now.map((c, j) => {
          const own = pts.filter((p) => p.group[r] === j);
          return own.length ? { x: own.reduce((s, p) => s + p.x, 0) / own.length, y: own.reduce((s, p) => s + p.y, 0) / own.length } : c;
        });
        centres.push(now);
      }
      if (pts.every((p, i) => p.group[HOURS - 1] === i % K)) break;
    }
    const last = centres[HOURS];
    radii = last.map((c, j) => {
      const own = pts.filter((p) => p.group[HOURS - 1] === j);
      return own.length ? Math.sqrt(own.reduce((s, p) => s + (p.x - c.x) ** 2 + (p.y - c.y) ** 2, 0) / own.length) * 1.6 + 0.03 : 0;
    });
    // rings that would touch are made smaller
    for (let a = 0; a < K; a++)
      for (let b = a + 1; b < K; b++) {
        const room = Math.hypot(last[a].x - last[b].x, last[a].y - last[b].y) - 0.05;
        if (radii[a] + radii[b] > room) {
          const f = room / (radii[a] + radii[b]);
          radii[a] *= f;
          radii[b] *= f;
        }
      }
    t = 0;
  };
  const X = (x: number) => x0 + x * unit;
  const Y = (y: number) => top + y * unit;

  return {
    resize(W, H) {
      w = W; h = H;
      x0 = w * 0.07; x1 = w * 0.93; top = h * 0.17; bottom = h * 0.66; unit = bottom - top;
      gen();
    },
    step(dt) {
      if (phase === 'run') {
        t = Math.min(HOURS, t + dt * RATE);
        if (t >= HOURS) { phase = 'hold'; pt = 0; }
      } else if (phase === 'hold') {
        pt += dt;
        if (pt > 3) { phase = 'fade'; pt = 0; }
      } else {
        pt += dt;
        alpha = Math.max(0, 1 - pt / 0.8);
        if (alpha === 0) { gen(); alpha = 1; phase = 'run'; }
      }
    },
    settle() {
      t = HOURS;
      phase = 'hold';
      pt = 1;
    },
    draw(ctx) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = alpha;
      // within the hour: a moment to look (0–0.15), the pass (0.15–0.7), the centres move (0.7–1)
      const round = Math.max(0, Math.min(HOURS - 1, Math.floor(t)));
      const u = phase === 'run' ? t - round : 1;
      const pass = clamp01((u - 0.15) / 0.55);
      const sweep = x0 + pass * (x1 - x0);
      const move = easeInOut(clamp01((u - 0.7) / 0.3));
      const here = centres[round].map((c, j) => ({ x: c.x + (centres[round + 1][j].x - c.x) * move, y: c.y + (centres[round + 1][j].y - c.y) * move }));
      const done = phase === 'run' ? 0 : easeInOut(clamp01(pt / 0.9));
      // when it is over: rings round the groups, lines between their centres
      if (done > 0) {
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = rgba(INK, 0.3);
        ctx.beginPath();
        here.forEach((c, j) => {
          const n = here[(j + 1) % K];
          ctx.moveTo(X(c.x), Y(c.y));
          ctx.lineTo(X(c.x + (n.x - c.x) * done), Y(c.y + (n.y - c.y) * done));
        });
        ctx.stroke();
        ctx.setLineDash([]);
        here.forEach((c, j) => {
          ctx.strokeStyle = rgba(TONES[j], 0.55);
          ctx.fillStyle = rgba(TONES[j], 0.05);
          ctx.beginPath();
          ctx.arc(X(c.x), Y(c.y), radii[j] * unit, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * done);
          ctx.stroke();
          if (done === 1) ctx.fill();
        });
      }
      // the points: in ink until the pass reaches them, then in their group's colour
      pts.forEach((p) => {
        const passed = phase !== 'run' || X(p.x) <= sweep;
        const g = passed ? p.group[round] : round > 0 ? p.group[round - 1] : -1;
        ctx.fillStyle = g < 0 ? rgba(INK, 0.45) : rgba(TONES[g], 0.9);
        ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 2, 0, Math.PI * 2); ctx.fill();
      });
      // the pass
      if (phase === 'run' && pass > 0 && pass < 1) {
        ctx.strokeStyle = rgba(INK, 0.22);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(Math.round(sweep) + 0.5, top - 6); ctx.lineTo(Math.round(sweep) + 0.5, bottom + 6); ctx.stroke();
      }
      // the centres
      here.forEach((c, j) => {
        const r = 4.5;
        ctx.fillStyle = '#f2f2f2';
        ctx.strokeStyle = round > 0 || pass > 0 || phase !== 'run' ? rgba(TONES[j], 1) : rgba(INK, 0.85);
        ctx.lineWidth = 1;
        ctx.fillRect(X(c.x) - r, Y(c.y) - r, r * 2, r * 2);
        ctx.strokeRect(X(c.x) - r + 0.5, Y(c.y) - r + 0.5, r * 2 - 1, r * 2 - 1);
      });
      ctx.globalAlpha = 1;
      ruler(ctx, { w, h, x0, x1, hours: HOURS, ticks: HOURS * 4, major: 4, t, live: phase === 'run', labels });
    },
  };
}

/* ------------------------------------------------------------------ runner */
const SCENES: Record<string, (labels: string[]) => Scene> = { models: galton, products: flow, standards: band, workshop, seminar };

export function initIllustrations(canvases: HTMLCanvasElement[], opts: { reduced: boolean }) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvases.forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const make = SCENES[canvas.dataset.illo ?? ''];
    if (!ctx || !make) return;
    const scene = make(JSON.parse(canvas.dataset.labels || '[]'));
    let visible = false;
    let sized = false; // nothing is drawn before the scene knows its size
    let raf = 0;
    let last = 0;
    const size = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return; // hidden (the iPad and phone home pages show no pictures in the service cards)
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.resize(r.width, r.height);
      sized = true;
      if (opts.reduced) scene.settle?.();
      scene.draw(ctx);
    };
    size();
    new ResizeObserver(size).observe(canvas);
    // the words drawn before the site's font had loaded were set in a stand-in
    document.fonts.ready.then(() => sized && scene.draw(ctx));
    if (opts.reduced) return;
    const tick = (now: number) => {
      // seconds since the last frame; a frame's time can lie a little before the moment the loop was started
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000) || 0.016);
      last = now;
      if (sized) {
        scene.step(dt);
        scene.draw(ctx);
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) { last = performance.now(); raf = requestAnimationFrame(tick); }
      },
      { rootMargin: '80px' },
    ).observe(canvas);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && visible) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    });
  });
}
