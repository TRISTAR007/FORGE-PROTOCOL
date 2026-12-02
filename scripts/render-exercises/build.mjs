#!/usr/bin/env node
/**
 * Renders every Mixamo FBX in art/mixamo/ into a looping exercise clip.
 *
 *   npm run render:exercises            # render new / changed files
 *   npm run render:exercises -- --force # re-render everything
 *   npm run render:exercises -- --demo  # pipeline test with a stand-in figure
 *
 * Output: public/videos/exercises/<name>.mp4 (+ .webm when ffmpeg has VP9),
 * and src/lib/motion/videos.ts listing what exists. <name> is either a
 * movement pattern (e.g. "pushup" — used by every exercise in that pattern) or
 * a single exercise key (e.g. "diamondPushup" — used for that exercise only).
 * See MIXAMO.md for the download list.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC_DIR = path.join(ROOT, 'art', 'mixamo');
const OUT_DIR = path.join(ROOT, 'public', 'videos', 'exercises');
const MANIFEST = path.join(ROOT, 'src', 'lib', 'motion', 'videos.ts');
const RENDER_PY = path.join(ROOT, 'scripts', 'render-exercises', 'render.py');
const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const DEMO = args.has('--demo');

// ---- Tools ---------------------------------------------------------------------
function which(cmd) {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null;
}
function findBlender() {
  if (process.env.BLENDER && fs.existsSync(process.env.BLENDER)) return process.env.BLENDER;
  const onPath = which('blender');
  if (onPath) return onPath;
  const base = 'C:/Program Files/Blender Foundation';
  if (fs.existsSync(base)) {
    for (const dir of fs.readdirSync(base).sort().reverse()) {
      const exe = path.join(base, dir, 'blender.exe');
      if (fs.existsSync(exe)) return exe;
    }
  }
  return null;
}
function findFfmpeg() {
  if (process.env.FFMPEG && fs.existsSync(process.env.FFMPEG)) return process.env.FFMPEG;
  const onPath = which('ffmpeg');
  if (onPath) return onPath;
  const base = path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'ffmpeg');
  if (fs.existsSync(base)) {
    for (const dir of fs.readdirSync(base)) {
      const exe = path.join(base, dir, 'bin', 'ffmpeg.exe');
      if (fs.existsSync(exe)) return exe;
    }
  }
  return null;
}

const blender = findBlender();
const ffmpeg = findFfmpeg();
if (!blender) throw new Error('Blender not found. Install it or set BLENDER=path\\to\\blender.exe');
if (!ffmpeg) throw new Error('ffmpeg not found. Install it or set FFMPEG=path\\to\\ffmpeg.exe');
const hasVp9 = execFileSync(ffmpeg, ['-hide_banner', '-encoders'], { encoding: 'utf8' }).includes('libvpx-vp9');

// ---- Which coach color each clip gets ---------------------------------------------
// Pattern → coach: push = Zero, pull = Vael, legs/cardio = Rook, core/mobility = Shin, weights = Oni.
const COLORS = { kaito: '#8B7FD9', leo: '#D99A4E', zara: '#5FA8D3', ren: '#6FBF9A', ryu: '#D9414E' };
const PATTERN_COACH = {
  pushup: 'kaito', pushupKnee: 'kaito', pushupIncline: 'kaito', pushupDecline: 'kaito', pike: 'kaito', dip: 'kaito', shoulderTap: 'kaito',
  pullup: 'leo', hang: 'leo', hangKnee: 'leo', bentRow: 'leo', invertedRow: 'leo', superman: 'leo', pullApart: 'leo',
  squat: 'zara', lunge: 'zara', bulgarian: 'zara', stepUp: 'zara', jumpSquat: 'zara', cossack: 'zara', squatFront: 'zara',
  calfRaise: 'zara', wallSit: 'zara', bridge: 'zara', burpee: 'zara', jumpingJack: 'zara', run: 'zara', buttKick: 'zara',
  lateral: 'zara', jumpRope: 'zara', shadowBox: 'zara', mountainClimber: 'zara', inchworm: 'zara', legSwing: 'zara', legCurl: 'zara', legExtension: 'zara',
  plank: 'ren', crunch: 'ren', legRaise: 'ren', flutter: 'ren', hollow: 'ren', deadBug: 'ren', russianTwist: 'ren', birdDog: 'ren',
  catCow: 'ren', childPose: 'ren', cobra: 'ren', lungeStretch: 'ren', worldsGreatest: 'ren', deepSquat: 'ren', wallAngel: 'ren', armCircles: 'ren', woodchop: 'ren',
  overheadPress: 'ryu', hinge: 'ryu', kbSwing: 'ryu', curl: 'ryu', tricepExt: 'ryu', pushdown: 'ryu', benchPress: 'ryu', floorPress: 'ryu',
  standPress: 'ryu', standRow: 'ryu', lateralRaise: 'ryu', shrug: 'ryu', thruster: 'ryu', halo: 'ryu', getUp: 'ryu', squatBarbell: 'ryu', squatWeighted: 'ryu',
};
// Exercise key → pattern, read from moves.ts so a per-exercise file gets its pattern's coach.
const movesSrc = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'motion', 'moves.ts'), 'utf8');
const KEY_PATTERN = Object.fromEntries([...movesSrc.matchAll(/^\s+(\w+): \['(\w+)', /gm)].map((m) => [m[1], m[2]]));
const colorFor = (name) => COLORS[PATTERN_COACH[name] ?? PATTERN_COACH[KEY_PATTERN[name]]] ?? '#9A8FE0';
const viewFor = (name) => {
  const pattern = KEY_PATTERN[name] ?? name;
  return ['jumpingJack', 'lateralRaise', 'overheadPress', 'pullApart', 'wallAngel', 'armCircles', 'halo', 'squatFront', 'cossack', 'lateral', 'jumpRope'].includes(pattern)
    ? 'front'
    : 'three-quarter';
};

// ---- Render ----------------------------------------------------------------------
fs.mkdirSync(OUT_DIR, { recursive: true });
const jobs = DEMO
  ? [{ name: 'demo', fbx: null }]
  : fs.existsSync(SRC_DIR)
    ? fs.readdirSync(SRC_DIR).filter((f) => f.toLowerCase().endsWith('.fbx')).map((f) => ({ name: path.basename(f, path.extname(f)), fbx: path.join(SRC_DIR, f) }))
    : [];
if (jobs.length === 0) {
  console.log(`No .fbx files in ${path.relative(ROOT, SRC_DIR)}/ — see scripts/render-exercises/MIXAMO.md`);
}

let rendered = 0;
for (const job of jobs) {
  const mp4 = path.join(OUT_DIR, `${job.name}.mp4`);
  if (!FORCE && !DEMO && fs.existsSync(mp4) && fs.statSync(mp4).mtimeMs > fs.statSync(job.fbx).mtimeMs) {
    console.log(`skip  ${job.name} (up to date)`);
    continue;
  }
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), `ex-${job.name}-`));
  const color = colorFor(job.name);
  console.log(`render ${job.name}  (${color}, ${viewFor(job.name)})`);
  const py = ['-b', '--factory-startup', '-P', RENDER_PY, '--', '--out', frames, '--color', color, '--view', viewFor(job.name)];
  if (job.fbx) py.push('--fbx', job.fbx);
  else py.push('--demo');
  const r = spawnSync(blender, py, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0 || !/RENDERED/.test(r.stdout)) {
    console.error(`  FAILED ${job.name}\n${(r.stdout + r.stderr).split('\n').slice(-15).join('\n')}`);
    continue;
  }
  const input = ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', '30', '-i', path.join(frames, 'frame_%04d.png')];
  execFileSync(ffmpeg, [...input, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', '-an', mp4]);
  if (hasVp9) {
    execFileSync(ffmpeg, [...input, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-row-mt', '1', '-an', path.join(OUT_DIR, `${job.name}.webm`)]);
  }
  fs.rmSync(frames, { recursive: true, force: true });
  const kb = Math.round(fs.statSync(mp4).size / 1024);
  console.log(`  done  ${job.name}.mp4 (${kb} KB)${hasVp9 ? ' + .webm' : ''}`);
  rendered++;
}

// ---- Manifest ----------------------------------------------------------------------
const names = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)).filter((n) => n !== 'demo').sort();
const webm = names.filter((n) => fs.existsSync(path.join(OUT_DIR, `${n}.webm`)));
fs.writeFileSync(
  MANIFEST,
  `// Generated by scripts/render-exercises/build.mjs — do not edit by hand.
// Rendered 3D exercise clips in public/videos/exercises/. Each name is a
// movement pattern (used by every exercise in it) or a single exercise key.
export const EXERCISE_VIDEOS: ReadonlySet<string> = new Set<string>(${JSON.stringify(names)});
export const EXERCISE_VIDEOS_WEBM: ReadonlySet<string> = new Set<string>(${JSON.stringify(webm)});
`
);
console.log(`\n${rendered} rendered · ${names.length} clips available · manifest: ${path.relative(ROOT, MANIFEST)}`);
