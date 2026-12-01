/**
 * A tiny 2D figure rig for exercise demos.
 *
 * A pose says where the hips are, which way the torso points, and where the
 * hands and feet should be. Elbows and knees are solved with two-bone inverse
 * kinematics, so key poses can be written as "hands on the floor here, feet
 * there" and every in-between frame stays anatomically connected.
 *
 * Coordinates: SVG viewBox 0 0 200 200, y grows downward, floor at y = 180.
 * Angles are in degrees: 0 = right (the way the figure faces), 90 = down,
 * -90 = up, 180 = left.
 */

export type Pt = [number, number];

export interface Pose {
  hip: Pt;
  /** Direction from hips to neck. */
  torso: number;
  /** Target wrist positions: [near, far]. */
  hands: [Pt, Pt];
  /** Target ankle positions: [near, far]. */
  feet: [Pt, Pt];
  /** Elbow bend side per arm (+1 / -1), default +1 (elbows behind). */
  elbows?: [number, number];
  /** Knee bend side per leg (+1 / -1), default -1 (knees forward). */
  knees?: [number, number];
  /** Foot direction per leg in degrees (0 = toes forward, 90 = toes down). */
  toes?: [number, number];
  /** Extra head tilt relative to the torso. */
  head?: number;
  /** Shoulders raised (shrug), in px. */
  shrug?: number;
  /** Free value for props (e.g. jump-rope sag). */
  extra?: number;
}

export type View = 'side' | 'front';

export type Prop =
  | { type: 'floor' }
  | { type: 'bench'; x: number; y: number; w: number }
  | { type: 'box'; x: number; y: number; w: number }
  | { type: 'bar'; x1: number; x2: number; y: number }
  | { type: 'wall'; x: number }
  | { type: 'dumbbell' }
  | { type: 'barbell' }
  | { type: 'kettlebell' }
  | { type: 'cable'; anchor: Pt }
  | { type: 'rope' };

export interface Move {
  view?: View;
  frames: Pose[];
  /** Milliseconds from frame i to frame i+1 (last wraps to the first). */
  durations: number[];
  props?: Prop[];
}

export const LEN = { torso: 44, neck: 16, head: 10, upper: 25, fore: 23, thigh: 33, shin: 32, foot: 11 };

const rad = (d: number) => (d * Math.PI) / 180;
export const dir = (deg: number): Pt => [Math.cos(rad(deg)), Math.sin(rad(deg))];
const add = (p: Pt, v: Pt, k = 1): Pt => [p[0] + v[0] * k, p[1] + v[1] * k];

/** Two-bone IK: joint and end positions from root toward target. */
function solve(root: Pt, target: Pt, a: number, b: number, bend: number): [Pt, Pt] {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const raw = Math.hypot(dx, dy);
  const d = Math.min(Math.max(raw, Math.abs(a - b) + 0.5), a + b - 0.01);
  const base = Math.atan2(dy, dx);
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  const alpha = Math.acos(Math.min(1, Math.max(-1, cos)));
  const ang = base + bend * alpha;
  const joint: Pt = [root[0] + Math.cos(ang) * a, root[1] + Math.sin(ang) * a];
  const end: Pt = [root[0] + Math.cos(base) * d, root[1] + Math.sin(base) * d];
  return [joint, end];
}

export interface Skeleton {
  head: Pt;
  neck: Pt;
  hips: [Pt, Pt];
  shoulders: [Pt, Pt];
  elbows: [Pt, Pt];
  wrists: [Pt, Pt];
  knees: [Pt, Pt];
  ankles: [Pt, Pt];
  toes: [Pt, Pt];
  extra: number;
}

export function skeleton(p: Pose, view: View): Skeleton {
  const neck = add(p.hip, dir(p.torso), LEN.torso);
  const head = add(neck, dir(p.torso + (p.head ?? 0)), LEN.neck);
  const shrug = p.shrug ?? 0;
  const sOff = view === 'front' ? 11 : 0;
  const hOff = view === 'front' ? 7 : 0;
  const shoulders: [Pt, Pt] = [
    [neck[0] + sOff, neck[1] + 4 - shrug],
    [neck[0] - sOff, neck[1] + 4 - shrug],
  ];
  const hips: [Pt, Pt] = [
    [p.hip[0] + hOff, p.hip[1]],
    [p.hip[0] - hOff, p.hip[1]],
  ];
  const eb = p.elbows ?? [1, 1];
  const kb = p.knees ?? [-1, -1];
  const tz = p.toes ?? [0, 0];
  const arms = [0, 1].map((i) => solve(shoulders[i], p.hands[i], LEN.upper, LEN.fore, eb[i]));
  const legs = [0, 1].map((i) => solve(hips[i], p.feet[i], LEN.thigh, LEN.shin, kb[i]));
  const ankles: [Pt, Pt] = [legs[0][1], legs[1][1]];
  return {
    head,
    neck,
    hips,
    shoulders,
    elbows: [arms[0][0], arms[1][0]],
    wrists: [arms[0][1], arms[1][1]],
    knees: [legs[0][0], legs[1][0]],
    ankles,
    toes: [add(ankles[0], dir(tz[0]), LEN.foot), add(ankles[1], dir(tz[1]), LEN.foot)],
    extra: p.extra ?? 0,
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
/** Angle lerp along the shortest path. */
const lerpAng = (a: number, b: number, t: number) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;

export function blend(a: Pose, b: Pose, t: number): Pose {
  return {
    hip: lerpPt(a.hip, b.hip, t),
    torso: lerpAng(a.torso, b.torso, t),
    hands: [lerpPt(a.hands[0], b.hands[0], t), lerpPt(a.hands[1], b.hands[1], t)],
    feet: [lerpPt(a.feet[0], b.feet[0], t), lerpPt(a.feet[1], b.feet[1], t)],
    // Bend sides snap at the midpoint (they're a choice, not a quantity).
    elbows: t < 0.5 ? a.elbows : b.elbows,
    knees: t < 0.5 ? a.knees : b.knees,
    toes: [lerpAng(a.toes?.[0] ?? 0, b.toes?.[0] ?? 0, t), lerpAng(a.toes?.[1] ?? 0, b.toes?.[1] ?? 0, t)],
    head: lerp(a.head ?? 0, b.head ?? 0, t),
    shrug: lerp(a.shrug ?? 0, b.shrug ?? 0, t),
    extra: lerp(a.extra ?? 0, b.extra ?? 0, t),
  };
}

const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/** Pose at `ms` into the looping timeline. */
export function poseAt(move: Move, ms: number): Pose {
  const total = move.durations.reduce((s, d) => s + d, 0);
  let t = ((ms % total) + total) % total;
  for (let i = 0; i < move.frames.length; i++) {
    const d = move.durations[i] ?? 600;
    if (t <= d) {
      const a = move.frames[i];
      const b = move.frames[(i + 1) % move.frames.length];
      return blend(a, b, ease(t / d));
    }
    t -= d;
  }
  return move.frames[0];
}

/**
 * A square viewBox that frames the whole motion (all frames + floor), so
 * floor exercises fill the card instead of sitting under empty space.
 */
export function fitViewBox(move: Move): string {
  const total = move.durations.reduce((s, d) => s + d, 0);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  const view = move.view ?? 'side';
  for (let i = 0; i <= 24; i++) {
    const s = skeleton(poseAt(move, (total * i) / 24), view);
    const pts: Pt[] = [s.head, s.neck, ...s.hips, ...s.shoulders, ...s.elbows, ...s.wrists, ...s.knees, ...s.ankles, ...s.toes];
    for (const [x, y] of pts) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
    }
    minY = Math.min(minY, s.head[1] - LEN.head);
  }
  for (const p of move.props ?? []) {
    if (p.type === 'bench' || p.type === 'box') {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x + p.w);
      minY = Math.min(minY, p.y);
    } else if (p.type === 'bar') {
      minX = Math.min(minX, p.x1);
      maxX = Math.max(maxX, p.x2);
      minY = Math.min(minY, p.y - 4);
    } else if (p.type === 'wall') {
      minX = Math.min(minX, p.x - 8);
    }
  }
  const pad = 14;
  const bottom = 186;
  const height = bottom - (minY - pad);
  const width = maxX - minX + pad * 2;
  const size = Math.min(200, Math.max(110, height, width));
  const cx = (minX + maxX) / 2;
  const x = Math.min(Math.max(cx - size / 2, 0), 200 - size);
  return `${x.toFixed(1)} ${(bottom - size).toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}`;
}
