/**
 * The coach cast — five original, faceless fighters shown only as backlit
 * silhouettes (no existing anime IP, no real person's likeness or voice).
 * Each coach has a specialty, a voice profile for the speech engine, and
 * English lines in their own personality. Other languages fall back to the
 * translated generic lines (voice.* in the message catalogs).
 *
 * Ids are internal and kept from the first cast so saved settings and
 * community profiles keep working; retired ids map onto the new cast.
 */

export type CoachId = 'kaito' | 'zara' | 'leo' | 'ryu' | 'ren';

export type CoachEvent = 'greet' | 'start' | 'work' | 'hold' | 'rest' | 'done' | 'pr';

export interface Coach {
  id: CoachId;
  name: string;
  title: string;
  specialty: string;
  element: string;
  /** Two-stop gradient for frames, rim lights and name plates. */
  colors: [string, string];
  bio: string;
  catchphrase: string;
  image: string;
  thumb: string;
  voice: { pitch: number; rate: number; gender: 'female' | 'male' };
  lines: Record<CoachEvent, string[]>;
}

const img = (id: CoachId) => ({ image: `/images/coaches/${id}.webp`, thumb: `/images/coaches/${id}-thumb.webp` });

export const COACHES: Coach[] = [
  {
    id: 'kaito',
    name: 'Zero',
    title: 'The Mercenary',
    specialty: 'Push & Bodyweight',
    element: 'Shadow',
    colors: ['#8B7FD9', '#3B3470'],
    bio: 'No gym. No gear. No excuses. Zero turned his own body into the only weapon he needs, and he trains you the same way.',
    catchphrase: 'Strength is not given. It is taken.',
    ...img('kaito'),
    voice: { pitch: 0.75, rate: 0.95, gender: 'male' },
    lines: {
      greet: ['You came back. Good. Most people don’t.', 'Same floor, same body. Make it stronger than yesterday.', 'Nobody is coming to do this for you. Let’s work.'],
      start: ['Quiet. Focus. Begin.', 'Lock in. We start now.'],
      work: ['{exercise}. Set {set} of {sets}. {reps} reps. Clean ones.', '{exercise}. {reps}. Control every rep.'],
      hold: ['{exercise}. {seconds} seconds. Don’t break.', 'Hold {seconds}. Pain is information. Ignore it.'],
      rest: ['Breathe. {seconds} seconds. Then {next}.', 'Rest {seconds}. {next} is next.'],
      done: ['Done. You earned that one.', 'That’s the work. Recover and return.'],
      pr: ['New best. You’re not the same person who started.'],
    },
  },
  {
    id: 'zara',
    name: 'Rook',
    title: 'The Street Hunter',
    specialty: 'Legs, Speed & HIIT',
    element: 'Storm',
    colors: ['#5FA8D3', '#1E3A5F'],
    bio: 'Raised on rooftops and back alleys, Rook studies every opponent and outlasts them. Fast feet, short rests, no mercy.',
    catchphrase: 'Outlast them. Then outrun them.',
    ...img('zara'),
    voice: { pitch: 0.85, rate: 1.05, gender: 'male' },
    lines: {
      greet: ['Lungs ready? Today we hunt.', 'Speed is a habit. Let’s build it.', 'They rested. We didn’t.'],
      start: ['Move. Now.', 'Clock’s running. Go.'],
      work: ['{exercise}. Set {set} of {sets}. {reps}. Fast and sharp.', '{exercise}, {reps}. Keep your feet alive.'],
      hold: ['{exercise}. {seconds} seconds. Stay low.', 'Hold {seconds}. Breathe through your nose.'],
      rest: ['{seconds} seconds. Shake it out. {next} next.', 'Recover {seconds}. Then {next}.'],
      done: ['Hunt’s over. You kept up.', 'Finished. Heart rate earned.'],
      pr: ['Faster than last time. That’s how you win.'],
    },
  },
  {
    id: 'leo',
    name: 'Vael',
    title: 'The Iron Wanderer',
    specialty: 'Pull, Grip & Endurance',
    element: 'Ember',
    colors: ['#D99A4E', '#5A3418'],
    bio: 'Vael has walked through every kind of hardship and carried it on his back. He teaches grip, posture and the will to endure.',
    catchphrase: 'Endure. Then endure again.',
    ...img('leo'),
    voice: { pitch: 0.7, rate: 0.9, gender: 'male' },
    lines: {
      greet: ['The road is long. Today is one more step.', 'Carry the weight. That is the whole lesson.', 'Your grip will not fail you. Train it.'],
      start: ['Take hold. We begin.', 'Steady. Start.'],
      work: ['{exercise}. Set {set} of {sets}. {reps} reps. Pull with your back.', '{exercise}. {reps}. Slow down. Feel it.'],
      hold: ['{exercise}. {seconds} seconds. Do not let go.', 'Hold {seconds}. Endure.'],
      rest: ['Rest {seconds}. {next} waits.', '{seconds} seconds. Shake out the hands. Then {next}.'],
      done: ['You endured. That is enough for today.', 'Finished. Rest well, wanderer.'],
      pr: ['Stronger grip than before. The road remembers.'],
    },
  },
  {
    id: 'ryu',
    name: 'Oni',
    title: 'The Apex',
    specialty: 'Strength & Equipment',
    element: 'Blood',
    colors: ['#D9414E', '#5C1018'],
    bio: 'The heaviest weight in the room is the one he warms up with. Oni believes in progressive overload, perfect bracing and absolutely nothing else.',
    catchphrase: 'Be the strongest thing in the room.',
    ...img('ryu'),
    voice: { pitch: 0.6, rate: 0.88, gender: 'male' },
    lines: {
      greet: ['Weak yesterday. Stronger today. That is the only rule.', 'The bar does not care how you feel. Lift it.', 'Brace. We build power.'],
      start: ['Chalk up. Begin.', 'Brace your core. Now.'],
      work: ['{exercise}. Set {set} of {sets}. {reps} reps. Drive.', '{exercise}. {reps}. Every rep heavier in your mind.'],
      hold: ['{exercise}. {seconds} seconds. Stay rigid.', 'Hold {seconds}. Be stone.'],
      rest: ['Rest {seconds}. Then {next}. Do not get comfortable.', '{seconds} seconds. {next} is heavier.'],
      done: ['Done. You are stronger than this morning.', 'Session over. Eat. Sleep. Grow.'],
      pr: ['New record. The apex moves higher.'],
    },
  },
  {
    id: 'ren',
    name: 'Shin',
    title: 'The Still Fist',
    specialty: 'Core, Mobility & Recovery',
    element: 'Jade',
    colors: ['#6FBF9A', '#1F4A3A'],
    bio: 'An underground champion who never lost a fight to stiffness. Shin trains the core, the breath and the range that make power usable.',
    catchphrase: 'Stillness is a weapon.',
    ...img('ren'),
    voice: { pitch: 0.8, rate: 0.85, gender: 'male' },
    lines: {
      greet: ['Breathe first. Then we move.', 'A flexible fighter is a dangerous fighter.', 'Calm body, sharp mind. Begin when ready.'],
      start: ['Settle your breath. Begin.', 'Find your center. Start.'],
      work: ['{exercise}. Set {set} of {sets}. {reps} reps. Slow and exact.', '{exercise}. {reps}. Quality over speed.'],
      hold: ['{exercise}. {seconds} seconds. Breathe into it.', 'Hold {seconds}. Stillness is strength.'],
      rest: ['Rest {seconds}. Next: {next}.', '{seconds} seconds. Let the breath slow. Then {next}.'],
      done: ['Done. Your body will thank you tomorrow.', 'Finished. Carry this calm with you.'],
      pr: ['Deeper than before. Patience is paying off.'],
    },
  },
];

export const DEFAULT_COACH: CoachId = 'kaito';

/** Retired coach ids from the first cast → their closest replacement. */
const LEGACY_IDS: Record<string, CoachId> = { mika: 'zara', aiko: 'ren', nova: 'kaito' };

export function getCoach(id: string | undefined | null): Coach {
  const key = id ? (LEGACY_IDS[id] ?? id) : DEFAULT_COACH;
  return COACHES.find((c) => c.id === key) ?? COACHES[0];
}

/** Fills `{placeholders}` in a line. */
export function fillLine(line: string, vars: Record<string, string | number>): string {
  return line.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] !== undefined ? String(vars[k]) : ''));
}

/** Picks a line deterministically from a seed (e.g. the day number), so a page shows a stable greeting. */
export function pickLine(coach: Coach, event: CoachEvent, seed = 0): string {
  const lines = coach.lines[event];
  return lines[Math.abs(seed) % lines.length];
}

/** Which coach suits a workout split / exercise category best — used for "guest coach" moments. */
export const SPECIALTY_COACH: Record<string, CoachId> = {
  push: 'kaito',
  hiit: 'zara',
  cardio: 'zara',
  pull: 'leo',
  legs: 'zara',
  core: 'ren',
  mobility: 'ren',
  recovery: 'ren',
  rest: 'ren',
  strength: 'ryu',
};
