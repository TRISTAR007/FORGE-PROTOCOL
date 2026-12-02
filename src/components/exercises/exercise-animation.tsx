'use client';

import { memo, useEffect, useMemo, useRef } from 'react';
import { moveForExercise, patternForExercise } from '@/lib/motion/moves';
import { EXERCISE_VIDEOS, EXERCISE_VIDEOS_WEBM } from '@/lib/motion/videos';
import { ExerciseVideo } from './exercise-video';
import { dir, fitViewBox, poseAt, skeleton, type Move, type Prop, type Pt, type Skeleton } from '@/lib/motion/rig';
import { getCoach, type CoachId } from '@/lib/coaches';
import { EXERCISES, exerciseEquipment } from '@/lib/program/exercises';
import type { ExerciseCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

const FLOOR_Y = 180;
const BODY = '#1B1B22';
const BODY_FAR = '#131318';

/**
 * How each coach's figure is drawn: build (muscle mass), and the silhouette
 * details that make them recognisable — all original designs.
 */
interface Look {
  build: number;
  head: 'messy' | 'hood' | 'beard' | 'crop' | 'topknot';
  wraps?: boolean;
}

const LOOKS: Record<CoachId, Look> = {
  kaito: { build: 1, head: 'messy' }, // Zero — lean, messy hair
  zara: { build: 0.92, head: 'hood', wraps: true }, // Rook — hooded, taped hands
  leo: { build: 1.12, head: 'beard' }, // Vael — shaved head, beard
  ryu: { build: 1.3, head: 'crop' }, // Oni — huge, cropped hair
  ren: { build: 0.96, head: 'topknot' }, // Shin — calm, topknot
};

/** The coach who demonstrates an exercise when none is given: weights → Oni, else by category. */
function defaultCoach(key: string, category?: ExerciseCategory): CoachId {
  const ex = EXERCISES[key];
  const gear = ex ? exerciseEquipment(ex) : ['none'];
  if (gear.some((g) => g === 'barbell' || g === 'machine' || g === 'cable' || g === 'dumbbell' || g === 'kettlebell')) return 'ryu';
  switch (category ?? ex?.category) {
    case 'push':
      return 'kaito';
    case 'pull':
      return 'leo';
    case 'core':
    case 'mobility':
      return 'ren';
    default:
      return 'zara';
  }
}

const fmt = (n: number) => n.toFixed(1);

/** A tapered limb: a capsule from a (radius ra) to b (radius rb). */
function capsule(a: Pt, b: Pt, ra: number, rb: number): string {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const [nx, ny] = [Math.cos(ang + Math.PI / 2), Math.sin(ang + Math.PI / 2)];
  const a1: Pt = [a[0] + nx * ra, a[1] + ny * ra];
  const a2: Pt = [a[0] - nx * ra, a[1] - ny * ra];
  const b1: Pt = [b[0] + nx * rb, b[1] + ny * rb];
  const b2: Pt = [b[0] - nx * rb, b[1] - ny * rb];
  return (
    `M${fmt(a1[0])} ${fmt(a1[1])} L${fmt(b1[0])} ${fmt(b1[1])} ` +
    `A${fmt(rb)} ${fmt(rb)} 0 0 0 ${fmt(b2[0])} ${fmt(b2[1])} ` +
    `L${fmt(a2[0])} ${fmt(a2[1])} A${fmt(ra)} ${fmt(ra)} 0 0 0 ${fmt(a1[0])} ${fmt(a1[1])} Z`
  );
}

/** Muscular V-shaped torso: chest forward, lats behind (side view) or broad shoulders (front view). */
function torsoPath(s: Skeleton, front: boolean, build: number): string {
  const hip: Pt = [(s.hips[0][0] + s.hips[1][0]) / 2, (s.hips[0][1] + s.hips[1][1]) / 2];
  const sho: Pt = [(s.shoulders[0][0] + s.shoulders[1][0]) / 2, (s.shoulders[0][1] + s.shoulders[1][1]) / 2];
  const ang = Math.atan2(sho[1] - hip[1], sho[0] - hip[0]);
  const p: Pt = [Math.cos(ang + Math.PI / 2), Math.sin(ang + Math.PI / 2)];
  // Widths at hips, waist, chest, shoulders — [front side, back side].
  const widths: [number, number][] = front
    ? [[11.5, 11.5], [10, 10], [15, 15], [17, 17]]
    : [[8.5, 9.5], [7.5, 8], [12.5, 10.5], [10, 9.5]];
  const ts = [0, 0.38, 0.72, 1];
  const along = (t: number): Pt => [hip[0] + (sho[0] - hip[0]) * t, hip[1] + (sho[1] - hip[1]) * t];
  const fr = ts.map((t, i) => {
    const c = along(t);
    return [c[0] + p[0] * widths[i][0] * build, c[1] + p[1] * widths[i][0] * build] as Pt;
  });
  const bk = ts.map((t, i) => {
    const c = along(t);
    return [c[0] - p[0] * widths[i][1] * build, c[1] - p[1] * widths[i][1] * build] as Pt;
  });
  const q = (ctrl: Pt, end: Pt) => `Q${fmt(ctrl[0])} ${fmt(ctrl[1])} ${fmt(end[0])} ${fmt(end[1])}`;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    `M${fmt(fr[0][0])} ${fmt(fr[0][1])} ${q(fr[1], mid(fr[1], fr[2]))} ${q(fr[2], fr[3])} ` +
    `L${fmt(bk[3][0])} ${fmt(bk[3][1])} ${q(bk[2], mid(bk[2], bk[1]))} ${q(bk[1], bk[0])} Z`
  );
}

/** Head-top silhouette details, drawn in head-local space (y up = away from the body, +x = facing). */
const HEAD_SHAPES: Record<Look['head'], string> = {
  messy: 'M-10 -1 L-13 -8 L-7 -8 L-9 -14 L-2 -11 L0 -16 L4 -11 L9 -14 L8 -8 L13 -7 L10 0 C6 -6 -6 -6 -10 -1 Z',
  hood: 'M-13 9 C-15 -8 -9 -15 0 -15 C9 -15 15 -8 13 9 L9 9 C10 -3 5 -8 0 -8 C-5 -8 -10 -3 -9 9 Z',
  beard: 'M1 3 C7 4 11 5 10 11 C7 15 1 14 -3 10 Z',
  crop: 'M-10 -2 C-11 -11 11 -11 10 -2 C6 -6 -6 -6 -10 -2 Z',
  topknot: 'M-10 -2 C-11 -11 11 -11 10 -2 C6 -6 -6 -6 -10 -2 Z M-4 -9 C-6 -16 2 -18 3 -12 L1 -9 Z',
};

type Limb = 'thigh' | 'shin' | 'foot' | 'upper' | 'fore';
/** Radius at the start and end of each limb, before build scaling. */
const RADII: Record<Limb, [number, number]> = {
  thigh: [8, 5.6],
  shin: [5.6, 3.8],
  foot: [3, 2.4],
  upper: [5.8, 4.4],
  fore: [4.4, 3.4],
};

/**
 * An animated demo of an exercise, performed by one of the coaches: a
 * muscular, faceless silhouette rim-lit in their color, with their own
 * details (Zero's messy hair, Rook's hood and taped hands, Vael's beard,
 * Oni's size, Shin's topknot). Updates the SVG directly every frame (no
 * React renders), pauses when off-screen, and shows a still frame for
 * reduced-motion users.
 */
/**
 * Shows the rendered 3D clip for this exercise when one exists (exercise-specific
 * first, then its movement pattern), otherwise the drawn coach silhouette.
 */
export const ExerciseAnimation = memo(function ExerciseAnimation(props: ExerciseAnimationProps) {
  const { exerciseKey, category, title, paused } = props;
  const clip = EXERCISE_VIDEOS.has(exerciseKey) ? exerciseKey : (() => {
    const pattern = patternForExercise(exerciseKey, category);
    return EXERCISE_VIDEOS.has(pattern) ? pattern : null;
  })();
  if (clip) return <ExerciseVideo name={clip} webm={EXERCISE_VIDEOS_WEBM.has(clip)} title={title} paused={paused} className={props.className} />;
  return <SilhouetteAnimation {...props} />;
});

interface ExerciseAnimationProps {
  exerciseKey: string;
  category?: ExerciseCategory;
  coachId?: string;
  accent?: string;
  className?: string;
  title?: string;
  paused?: boolean;
}

const SilhouetteAnimation = memo(function SilhouetteAnimation({
  exerciseKey,
  category,
  coachId,
  accent,
  className,
  title,
  paused = false,
}: {
  exerciseKey: string;
  category?: ExerciseCategory;
  /** Which coach performs it; defaults to the coach who specialises in this kind of move. */
  coachId?: string;
  /** Override the rim-light color (defaults to the coach's color). */
  accent?: string;
  className?: string;
  title?: string;
  paused?: boolean;
}) {
  const coach = getCoach(coachId ?? defaultCoach(exerciseKey, category));
  const look = LOOKS[coach.id];
  const rim = accent ?? coach.colors[0];
  const move: Move = useMemo(() => moveForExercise(exerciseKey, category), [exerciseKey, category]);
  const viewBox = useMemo(() => fitViewBox(move), [move]);
  const svgRef = useRef<SVGSVGElement>(null);
  const front = move.view === 'front';
  const props = move.props ?? [];
  const has = (t: Prop['type']) => props.some((p) => p.type === t);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const parts = new Map<string, SVGElement>();
    svg.querySelectorAll<SVGElement>('[data-p]').forEach((el) => parts.set(el.dataset.p!, el));
    const all = (id: string) => [parts.get(`${id}-o`), parts.get(`${id}-b`), parts.get(id)].filter(Boolean) as SVGElement[];
    const setD = (id: string, d: string) => all(id).forEach((el) => el.setAttribute('d', d));
    const b = look.build;

    const draw = (ms: number) => {
      const s = skeleton(poseAt(move, ms), move.view ?? 'side');
      const limb = (id: string, part: Limb, a: Pt, c: Pt) => setD(id, capsule(a, c, RADII[part][0] * b, RADII[part][1] * b));
      for (const i of [0, 1]) {
        limb(`thigh${i}`, 'thigh', s.hips[i], s.knees[i]);
        limb(`shin${i}`, 'shin', s.knees[i], s.ankles[i]);
        limb(`foot${i}`, 'foot', s.ankles[i], s.toes[i]);
        limb(`upper${i}`, 'upper', s.shoulders[i], s.elbows[i]);
        limb(`fore${i}`, 'fore', s.elbows[i], s.wrists[i]);
        if (look.wraps) {
          const [ex, ey] = s.elbows[i];
          const [wx, wy] = s.wrists[i];
          const start: Pt = [ex + (wx - ex) * 0.62, ey + (wy - ey) * 0.62];
          setD(`wrap${i}`, capsule(start, s.wrists[i], 3.6 * b, 3.5 * b));
        }
        const db = parts.get(`dumbbell${i}`);
        if (db) db.setAttribute('transform', `translate(${fmt(s.wrists[i][0])} ${fmt(s.wrists[i][1])})`);
        const kb = parts.get(`kettlebell${i}`);
        if (kb) kb.setAttribute('transform', `translate(${fmt(s.wrists[i][0])} ${fmt(s.wrists[i][1])})`);
        const cable = parts.get(`cable${i}`);
        if (cable) {
          cable.setAttribute('x2', fmt(s.wrists[i][0]));
          cable.setAttribute('y2', fmt(s.wrists[i][1]));
        }
      }
      setD('torso', torsoPath(s, front, b));
      const neckBase: Pt = [(s.shoulders[0][0] + s.shoulders[1][0]) / 2, (s.shoulders[0][1] + s.shoulders[1][1]) / 2];
      setD('neck', capsule(neckBase, s.head, 4.6 * b, 4.2 * b));
      for (const el of all('head')) {
        el.setAttribute('cx', fmt(s.head[0]));
        el.setAttribute('cy', fmt(s.head[1]));
      }
      // Head details follow the head's direction (away from the neck).
      const headAng = (Math.atan2(s.head[1] - s.neck[1], s.head[0] - s.neck[0]) * 180) / Math.PI + 90;
      const flip = front ? 1 : 1;
      for (const el of all('hair')) {
        el.setAttribute('transform', `translate(${fmt(s.head[0])} ${fmt(s.head[1])}) rotate(${fmt(headAng)}) scale(${flip} 1)`);
      }
      const bb = parts.get('barbell');
      if (bb) {
        const mx = (s.wrists[0][0] + s.wrists[1][0]) / 2;
        const my = (s.wrists[0][1] + s.wrists[1][1]) / 2;
        bb.setAttribute('transform', `translate(${fmt(mx)} ${fmt(my)})`);
      }
      const rope = parts.get('rope');
      if (rope) {
        const [w0, w1] = s.wrists;
        rope.setAttribute('d', `M${fmt(w0[0])} ${fmt(w0[1])} Q100 ${fmt(s.extra)} ${fmt(w1[0])} ${fmt(w1[1])}`);
      }
      const shadow = parts.get('shadow');
      if (shadow) shadow.setAttribute('cx', fmt((s.ankles[0][0] + s.ankles[1][0] + s.head[0]) / 3));
    };

    draw(0);
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || paused) return;

    let raf = 0;
    let visible = true;
    let last = 0;
    const start = performance.now();
    const tick = (now: number) => {
      // ~40 fps is plenty for a demo and halves the work on low-end phones.
      if (now - last >= 24) {
        last = now;
        draw(now - start);
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !visible) {
        visible = true;
        raf = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting) {
        visible = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(svg);
    raf = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [move, front, paused, look]);

  // Far limbs: darker, faint rim. Near body: drawn twice — a rim-colored
  // outline pass, then the dark fill — so only the outer silhouette glows.
  const farLimbs = (['thigh', 'shin', 'foot', 'upper', 'fore'] as Limb[]).map((l) => (
    <path key={`${l}1`} data-p={`${l}1`} fill={BODY_FAR} stroke={rim} strokeOpacity={0.35} strokeWidth={1.4} />
  ));
  const nearIds = ['torso', 'neck', 'thigh0', 'shin0', 'foot0', 'upper0', 'fore0'];
  const hairPath = HEAD_SHAPES[look.head];
  const gid = `glow-${coach.id}`;

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      className={cn('h-full w-full', className)}
      role={title ? 'img' : undefined}
      aria-label={title ? `${title} — ${coach.name}` : undefined}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={gid} cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor={rim} stopOpacity={0.16} />
          <stop offset="100%" stopColor={rim} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-20} y={-20} width={240} height={240} fill={`url(#${gid})`} />
      <line x1={-20} y1={FLOOR_Y + 1} x2={220} y2={FLOOR_Y + 1} stroke="#33333D" strokeWidth={1.5} />
      <ellipse data-p="shadow" cx={100} cy={FLOOR_Y + 1} rx={44} ry={3.5} fill="#000" opacity={0.45} />

      {props.map((p, i) => {
        if (p.type === 'bench')
          return (
            <g key={i} fill="#26262E">
              <rect x={p.x} y={p.y} width={p.w} height={6} rx={1.5} fill="#34343E" />
              <rect x={p.x + 4} y={p.y + 6} width={4} height={FLOOR_Y - p.y - 6} />
              <rect x={p.x + p.w - 8} y={p.y + 6} width={4} height={FLOOR_Y - p.y - 6} />
            </g>
          );
        if (p.type === 'box') return <rect key={i} x={p.x} y={p.y} width={p.w} height={FLOOR_Y - p.y} rx={2} fill="#26262E" stroke="#34343E" />;
        if (p.type === 'bar') return <line key={i} x1={p.x1} y1={p.y} x2={p.x2} y2={p.y} stroke="#6B6B78" strokeWidth={3} strokeLinecap="round" />;
        if (p.type === 'wall') return <rect key={i} x={p.x - 8} y={20} width={8} height={FLOOR_Y - 20} fill="#22222A" />;
        return null;
      })}

      {/* Far side */}
      {farLimbs}
      {look.wraps ? <path data-p="wrap1" fill="#8E8C98" /> : null}
      {has('dumbbell') ? <Dumbbell id="dumbbell1" /> : null}

      {/* Near side: rim outline pass… */}
      <g fill={rim} stroke={rim} strokeWidth={2.6} strokeLinejoin="round">
        {nearIds.map((id) => (
          <path key={id} data-p={`${id}-o`} />
        ))}
        <circle data-p="head-o" r={9.6 * look.build ** 0.3} />
        <path data-p="hair-o" d={hairPath} />
      </g>
      {/* …then the dark body fill. */}
      <g fill={BODY}>
        {nearIds.map((id) => (
          <path key={id} data-p={`${id}-b`} />
        ))}
        <circle data-p="head-b" r={9.6 * look.build ** 0.3} />
        <path data-p="hair-b" d={hairPath} fill="#101015" />
      </g>
      {look.wraps ? <path data-p="wrap0" fill="#C9C7D2" /> : null}

      {has('dumbbell') ? <Dumbbell id="dumbbell0" /> : null}
      {has('kettlebell') ? (
        <g data-p="kettlebell0">
          <path d="M-4 0 Q0 -6 4 0" stroke="#6B6B78" strokeWidth={2} fill="none" />
          <circle cx={0} cy={6} r={6.5} fill="#45454F" />
        </g>
      ) : null}
      {props.map((p, i) =>
        p.type === 'cable' ? (
          <g key={`c${i}`}>
            <line data-p="cable0" x1={p.anchor[0]} y1={p.anchor[1]} stroke="#6B6B78" strokeWidth={1.2} />
            <line data-p="cable1" x1={p.anchor[0]} y1={p.anchor[1]} stroke="#6B6B78" strokeWidth={1.2} opacity={0.5} />
          </g>
        ) : null
      )}
      {has('barbell') ? (
        <g data-p="barbell">
          <line x1={front ? -46 : -3} y1={0} x2={front ? 46 : 3} y2={0} stroke="#6B6B78" strokeWidth={2.5} />
          {front ? (
            <>
              <rect x={-50} y={-10} width={5} height={20} rx={1} fill="#45454F" />
              <rect x={45} y={-10} width={5} height={20} rx={1} fill="#45454F" />
            </>
          ) : (
            <circle r={11} fill="#34343E" stroke="#45454F" strokeWidth={2} />
          )}
        </g>
      ) : null}
      {has('rope') ? <path data-p="rope" fill="none" stroke="#6B6B78" strokeWidth={1.4} /> : null}
    </svg>
  );
});

function Dumbbell({ id }: { id: string }) {
  return (
    <g data-p={id}>
      <rect x={-9} y={-1.6} width={18} height={3.2} rx={1} fill="#6B6B78" />
      <rect x={-11} y={-5} width={4} height={10} rx={1} fill="#45454F" />
      <rect x={7} y={-5} width={4} height={10} rx={1} fill="#45454F" />
    </g>
  );
}
