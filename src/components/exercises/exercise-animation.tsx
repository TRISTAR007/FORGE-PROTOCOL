'use client';

import { memo, useEffect, useMemo, useRef } from 'react';
import { moveForExercise } from '@/lib/motion/moves';
import { dir, fitViewBox, poseAt, skeleton, type Move, type Prop, type Pt, type Skeleton } from '@/lib/motion/rig';
import type { ExerciseCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

const BODY_NEAR = '#2E2E39';
const BODY_FAR = '#202028';
const FLOOR_Y = 180;

type Seg = 'thigh' | 'shin' | 'foot' | 'upper' | 'fore';
const WIDTH: Record<Seg, number> = { thigh: 13, shin: 10.5, foot: 6, upper: 9.5, fore: 8 };

const fmt = (n: number) => n.toFixed(1);

function torsoPath(s: Skeleton, front: boolean): string {
  const [hx, hy] = [(s.hips[0][0] + s.hips[1][0]) / 2, (s.hips[0][1] + s.hips[1][1]) / 2];
  const [nx, ny] = [(s.shoulders[0][0] + s.shoulders[1][0]) / 2, (s.shoulders[0][1] + s.shoulders[1][1]) / 2];
  const ang = Math.atan2(ny - hy, nx - hx) * (180 / Math.PI);
  const [px, py] = dir(ang + 90);
  const top = front ? 16 : 10;
  const bot = front ? 11 : 8;
  const pts: Pt[] = [
    [nx + px * top, ny + py * top],
    [nx - px * top, ny - py * top],
    [hx - px * bot, hy - py * bot],
    [hx + px * bot, hy + py * bot],
  ];
  return `M${pts.map((p) => `${fmt(p[0])} ${fmt(p[1])}`).join(' L')} Z`;
}

/**
 * An animated, faceless silhouette performing an exercise, rim-lit in the
 * coach's color. Updates the SVG directly every frame (no React renders),
 * pauses when off-screen, and shows a still frame for reduced-motion users.
 */
export const ExerciseAnimation = memo(function ExerciseAnimation({
  exerciseKey,
  category,
  accent = '#9A8FE0',
  className,
  title,
  paused = false,
}: {
  exerciseKey: string;
  category?: ExerciseCategory;
  accent?: string;
  className?: string;
  title?: string;
  paused?: boolean;
}) {
  const move: Move = useMemo(() => moveForExercise(exerciseKey, category), [exerciseKey, category]);
  const viewBox = useMemo(() => fitViewBox(move), [move]);
  const svgRef = useRef<SVGSVGElement>(null);
  const front = move.view === 'front';
  const props = move.props ?? [];
  const has = (t: Prop['type']) => props.some((p) => p.type === t);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const q = (id: string) => svg.querySelector<SVGElement>(`[data-p="${id}"]`);
    const parts = new Map<string, SVGElement>();
    svg.querySelectorAll<SVGElement>('[data-p]').forEach((el) => parts.set(el.dataset.p!, el));
    const get = (id: string) => parts.get(id) ?? q(id);

    const line = (id: string, a: Pt, b: Pt) => {
      for (const suffix of ['o', 'b']) {
        const el = get(`${id}-${suffix}`);
        if (!el) continue;
        el.setAttribute('x1', fmt(a[0]));
        el.setAttribute('y1', fmt(a[1]));
        el.setAttribute('x2', fmt(b[0]));
        el.setAttribute('y2', fmt(b[1]));
      }
    };

    const draw = (ms: number) => {
      const s = skeleton(poseAt(move, ms), move.view ?? 'side');
      for (const i of [0, 1]) {
        line(`thigh${i}`, s.hips[i], s.knees[i]);
        line(`shin${i}`, s.knees[i], s.ankles[i]);
        line(`foot${i}`, s.ankles[i], s.toes[i]);
        line(`upper${i}`, s.shoulders[i], s.elbows[i]);
        line(`fore${i}`, s.elbows[i], s.wrists[i]);
        const db = get(`dumbbell${i}`);
        if (db) db.setAttribute('transform', `translate(${fmt(s.wrists[i][0])} ${fmt(s.wrists[i][1])})`);
        const kb = get(`kettlebell${i}`);
        if (kb) kb.setAttribute('transform', `translate(${fmt(s.wrists[i][0])} ${fmt(s.wrists[i][1])})`);
        const cable = get(`cable${i}`);
        if (cable) {
          cable.setAttribute('x2', fmt(s.wrists[i][0]));
          cable.setAttribute('y2', fmt(s.wrists[i][1]));
        }
      }
      const torso = torsoPath(s, front);
      get('torso-o')?.setAttribute('d', torso);
      get('torso-b')?.setAttribute('d', torso);
      for (const suffix of ['o', 'b']) {
        const h = get(`head-${suffix}`);
        h?.setAttribute('cx', fmt(s.head[0]));
        h?.setAttribute('cy', fmt(s.head[1]));
      }
      const bb = get('barbell');
      if (bb) {
        const mx = (s.wrists[0][0] + s.wrists[1][0]) / 2;
        const my = (s.wrists[0][1] + s.wrists[1][1]) / 2;
        bb.setAttribute('transform', `translate(${fmt(mx)} ${fmt(my)})`);
      }
      const rope = get('rope');
      if (rope) {
        const [a, b] = s.wrists;
        rope.setAttribute('d', `M${fmt(a[0])} ${fmt(a[1])} Q100 ${fmt(s.extra)} ${fmt(b[0])} ${fmt(b[1])}`);
      }
      const shadow = get('shadow');
      if (shadow) shadow.setAttribute('cx', fmt((s.ankles[0][0] + s.ankles[1][0]) / 2 + (s.head[0] - s.ankles[0][0]) * 0.25));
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
      const next = entry.isIntersecting;
      if (next && !visible) {
        visible = true;
        raf = requestAnimationFrame(tick);
      } else if (!next) {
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
  }, [move, front, paused]);

  const limb = (side: 0 | 1, seg: Seg) => {
    const near = side === 0;
    return (
      <g key={`${seg}${side}`}>
        <line
          data-p={`${seg}${side}-o`}
          stroke={accent}
          strokeOpacity={near ? 0.75 : 0.35}
          strokeWidth={WIDTH[seg] + 2.4}
          strokeLinecap="round"
        />
        <line data-p={`${seg}${side}-b`} stroke={near ? BODY_NEAR : BODY_FAR} strokeWidth={WIDTH[seg]} strokeLinecap="round" />
      </g>
    );
  };

  const handProps = (side: 0 | 1) => (
    <g key={`hp${side}`}>
      {has('dumbbell') ? (
        <g data-p={`dumbbell${side}`}>
          <rect x={-9} y={-1.6} width={18} height={3.2} rx={1} fill="#6B6B78" />
          <rect x={-11} y={-5} width={4} height={10} rx={1} fill="#4A4A55" />
          <rect x={7} y={-5} width={4} height={10} rx={1} fill="#4A4A55" />
        </g>
      ) : null}
      {has('kettlebell') && side === 0 ? (
        <g data-p="kettlebell0">
          <path d="M-4 0 Q0 -6 4 0" stroke="#6B6B78" strokeWidth={2} fill="none" />
          <circle cx={0} cy={6} r={6.5} fill="#4A4A55" />
        </g>
      ) : null}
      {props.map((p, i) =>
        p.type === 'cable' ? (
          <line key={`c${i}${side}`} data-p={`cable${side}`} x1={p.anchor[0]} y1={p.anchor[1]} stroke="#6B6B78" strokeWidth={1.2} />
        ) : null
      )}
    </g>
  );

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      className={cn('h-full w-full', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* Floor + soft contact shadow */}
      <line x1={-20} y1={FLOOR_Y + 1} x2={220} y2={FLOOR_Y + 1} stroke="#33333D" strokeWidth={1.5} />
      <ellipse data-p="shadow" cx={100} cy={FLOOR_Y + 1} rx={44} ry={3.5} fill="#000" opacity={0.35} />

      {/* Static props */}
      {props.map((p, i) => {
        if (p.type === 'bench')
          return (
            <g key={i} fill="#2A2A33">
              <rect x={p.x} y={p.y} width={p.w} height={6} rx={1.5} fill="#3A3A45" />
              <rect x={p.x + 4} y={p.y + 6} width={4} height={FLOOR_Y - p.y - 6} />
              <rect x={p.x + p.w - 8} y={p.y + 6} width={4} height={FLOOR_Y - p.y - 6} />
            </g>
          );
        if (p.type === 'box') return <rect key={i} x={p.x} y={p.y} width={p.w} height={FLOOR_Y - p.y} rx={2} fill="#2A2A33" stroke="#3A3A45" />;
        if (p.type === 'bar')
          return (
            <g key={i}>
              <line x1={p.x1} y1={p.y} x2={p.x2} y2={p.y} stroke="#6B6B78" strokeWidth={3} strokeLinecap="round" />
            </g>
          );
        if (p.type === 'wall') return <rect key={i} x={p.x - 8} y={20} width={8} height={FLOOR_Y - 20} fill="#24242B" />;
        return null;
      })}

      {/* Far side first, then torso and head, then near side */}
      {(['thigh', 'shin', 'foot'] as Seg[]).map((s) => limb(1, s))}
      {(['upper', 'fore'] as Seg[]).map((s) => limb(1, s))}
      {handProps(1)}
      <path data-p="torso-o" fill="none" stroke={accent} strokeOpacity={0.7} strokeWidth={2.4} strokeLinejoin="round" />
      <path data-p="torso-b" fill={BODY_NEAR} />
      <circle data-p="head-o" r={11.2} fill={accent} fillOpacity={0.7} />
      <circle data-p="head-b" r={10} fill={BODY_NEAR} />
      {(['thigh', 'shin', 'foot'] as Seg[]).map((s) => limb(0, s))}
      {(['upper', 'fore'] as Seg[]).map((s) => limb(0, s))}
      {handProps(0)}
      {has('barbell') ? (
        <g data-p="barbell">
          <line x1={front ? -46 : -3} y1={0} x2={front ? 46 : 3} y2={0} stroke="#6B6B78" strokeWidth={2.5} />
          {front ? (
            <>
              <rect x={-50} y={-10} width={5} height={20} rx={1} fill="#4A4A55" />
              <rect x={45} y={-10} width={5} height={20} rx={1} fill="#4A4A55" />
            </>
          ) : (
            <circle r={11} fill="#3A3A45" stroke="#4A4A55" strokeWidth={2} />
          )}
        </g>
      ) : null}
      {has('rope') ? <path data-p="rope" fill="none" stroke="#6B6B78" strokeWidth={1.4} /> : null}
    </svg>
  );
});
