import type { CoachEvent, CoachId } from '@/lib/coaches';

/**
 * Recorded voice clips (ElevenLabs) for each coach's fixed English lines.
 * Files live at /audio/coaches/<coach>/<event>-<index>.mp3, where <index>
 * matches the line's position in coaches.ts. Lines with live numbers
 * (sets, reps, seconds) aren't recorded — they use the speech engine.
 *
 * Recorded with ElevenLabs library voices: Zero = Kall, Rook = Jonas, Vael = Sterling,
 * Oni = Caelan, Shin = Romulus II. If you change a line in coaches.ts, re-record
 * that clip (or drop its count here) so the audio still matches the text.
 */
export const RECORDED_EVENTS: CoachEvent[] = ['greet', 'start', 'done', 'pr'];

export const RECORDED: Partial<Record<CoachId, Partial<Record<CoachEvent, number>>>> = {
  kaito: { greet: 3, start: 2, done: 2, pr: 1 },
  zara: { greet: 3, start: 2, done: 2, pr: 1 },
  leo: { greet: 3, start: 2, done: 2, pr: 1 },
  ryu: { greet: 3, start: 2, done: 2, pr: 1 },
  ren: { greet: 3, start: 2, done: 2, pr: 1 },
};

/** URL of the clip for this line, or null when it hasn't been recorded. */
export function clipFor(coach: CoachId, event: CoachEvent, seed: number, lineCount: number): string | null {
  const count = RECORDED[coach]?.[event] ?? 0;
  if (count === 0 || lineCount === 0) return null;
  const index = Math.abs(seed) % lineCount;
  if (index >= count) return null;
  return `/audio/coaches/${coach}/${event}-${index}.mp3`;
}
