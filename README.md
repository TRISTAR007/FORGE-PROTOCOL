# Level Up Dojo

**Serious, free training with original fighter-coaches — for anime fans and everyone else.**

A 365-day home and gym training app led by five original fighter-coaches, with an animated demo for every exercise, recorded coach voices, XP and belts, 30-day Training Arcs, nutrition for six world regions, a live community, 12 languages, and Android / iOS apps.

- **Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, Postgres, Storage, Realtime) · next-intl · Capacitor 8
- **Auth:** Email/password + "Continue with Google", via Supabase Auth
- **Data:** Every user's data is protected by Postgres Row Level Security — nobody can read or write another user's private data, even if the frontend were compromised.

---

## What's inside

**Look** — a dark charcoal "underground gym" theme (not pitch black) with one steel-lavender accent, condensed uppercase headings (Oswald) and clean body text (Inter). Calm motion, no cartoon bounce.

**Coaches** — five original, faceless fighters shown only as rim-lit silhouettes: **Zero** (the Mercenary — push & bodyweight), **Rook** (the Street Hunter — legs, speed & HIIT), **Vael** (the Iron Wanderer — pull, grip & endurance), **Oni** (the Apex — strength & equipment) and **Shin** (the Still Fist — core, mobility & recovery). Each has a specialty, terse lines for every moment of a workout, and a recorded voice. *All characters are original; no existing anime character, likeness or voice is used.*

**Voices** — each coach's fixed English lines (greetings, session starts, finishes, records — 40 clips in `public/audio/coaches/`) were recorded with ElevenLabs library voices and play as audio. Lines with live numbers (sets, reps, seconds) and other languages use the browser's speech engine with a deep per-coach pitch and pace. See `src/lib/coach-audio.ts`.

**3D exercise clips** — real 3D animations (Mixamo) rendered in Blender into short looping clips in the app's style: a dark, faceless figure with a coach-colored rim light in a charcoal studio. Drop Mixamo FBX files into `art/mixamo/` and run `npm run render:exercises` (needs Blender and ffmpeg); see [scripts/render-exercises/MIXAMO.md](scripts/render-exercises/MIXAMO.md) for the download list. Clips play only while on screen. Exercises without a clip use the drawn animation below.

**Exercise animations** — every one of the 136 exercises has a looping animated demo performed by a coach: a muscular, faceless silhouette rim-lit in their color with their own details (Zero's messy hair, Rook's hood and taped hands, Vael's beard, Oni's size, Shin's topknot), with equipment drawn in (dumbbells, barbell, kettlebell, bench, box, bar, cable). Moves are written as a few key poses and solved with two-bone inverse kinematics (`src/lib/motion/`), so they're tiny, sharp at any size, work offline, and pause when off-screen.

**Training**
- A 365-day program in three versions — **Home (bodyweight)**, **Home (dumbbells)** and **Full gym** — across six phases that genuinely get harder.
- 136 exercises (bodyweight, cardio, mobility, dumbbell, kettlebell, band, barbell, pull-up bar, cable and machine) with instructions, muscles and filters.
- 31 **quick workouts** for any day, each led by a coach, filterable by equipment, length and focus.
- Six 30-day **Training Arcs** (push-ups, squats, plank, jumping jacks, grip, flexibility) that grow every day.
- A full-screen guided player: countdown ring, coach portrait + speech bubbles + voice, sound and haptic cues, rep logging, previous / +15s / pause, keyboard shortcuts, resume after interruption, personal records, "ready to progress" tips, confetti, and sharing to the community.

**RPG layer**
- **Daily quests** — four small goals a day (finish a workout, a strength quest, a goal-flavored quest, water) that reset at local midnight, with XP, an all-clear bonus and a quest streak. Miss a day and you get a gentle **recovery quest** instead of a penalty.
- **Ranks E → SSS** alongside the belts, and five **stats** (Power, Stamina, Agility, Flexibility, Focus) that grow from what you actually train, plus 3 free points per level to spend.
- **Plan questionnaire** — goal, experience, gear, minutes per day and sore spots. It tunes quest targets and recommended workouts, and **swaps exercises that load an injured area** (knees, lower back, shoulders, wrists, or low-impact only) for gentler ones, with a clear "see a professional" note.
- **Arc bosses** — each 30-day Arc ends in a timed boss fight (tap per rep, or hold-to-damage for planks and hangs) that unlocks after 20 training days.
- **Guild raids** — join one of four guilds; every week the whole community fights one raid boss together, and workouts, quests and boss wins deal damage automatically (clamped and rate-limited on the server).
- **Hero avatar** — a faceless, rim-lit silhouette avatar drawn in SVG (no image downloads) with 58 parts that unlock through levels, ranks, quests and bosses. It shows in the top bar, the Hero page and chat.

**Progress & motivation** — XP for everything you log, levels and belts (White Belt → Legend), a 365-day heatmap, 26 badges, personal bests, measurement and strength charts, private progress photos with a before/after slider, missed-day recovery, and a shareable progress card.

**Nutrition** — calorie and macro targets from your own stats, a protein tracker, swappable meals and a weekly shopping list, with meal plans for Global, West Africa, South Asia, East & Southeast Asia, Latin America and the Middle East & North Africa.

**Community** — public profiles (username, coach avatar, country, belt), eight live chat channels, replies, workout shares to #victories, a global and per-country leaderboard, reporting, blocking, moderators, bans, a database rate limit, automatic hiding of emails / phone numbers, and a 13+ age gate.

**Everywhere** — 12 languages (English, Spanish, Portuguese, French, German, Japanese, Korean, Chinese, Hindi, Indonesian, Arabic with right-to-left layout, Turkish), metric or imperial units, an installable offline-capable web app, and Android / iOS apps with native notifications, haptics and sharing.

---

## 1. Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- A free [Supabase](https://supabase.com) account
- A [Vercel](https://vercel.com) account, for deployment
- *(optional)* A [Google Cloud](https://console.cloud.google.com/) account for "Continue with Google"
- *(for the phone apps)* [Android Studio](https://developer.android.com/studio); for iOS, a Mac with Xcode

---

## 2. Create your Supabase project and database

1. [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**. Save the database password.
2. **Settings → API**: copy the **Project URL** and **anon / public key**.
3. **SQL Editor → New query**: paste the whole of `supabase/schema.sql` and click **Run**. It creates:
   1. `profiles` and `user_progress` (private, owner-only)
   2. the signup trigger
   3. the private **`progress-photos`** storage bucket
   4. **`delete_own_account()`** for *Settings → Delete account*
   5. the **community**: `community_profiles`, `channels` (8 starter channels), `messages`, `message_reports`, `user_blocks`, `community_moderators`, `community_bans`, rate limiting and Realtime for live chat
   6. **guilds, hero avatars and weekly raids** (section 8): `guild` and `avatar` columns, `raid_hits`, and the `raid_hit()` / `raid_summary()` functions

The file is safe to re-run any time (`if not exists`, `on conflict do nothing`, `drop policy if exists`). **Upgrading an existing project? Run it again** — the new sections are added without touching existing data.

### Moderating the community

- **Make someone a moderator:** Table Editor → `community_moderators` → insert their user id (from Authentication → Users). Moderators can delete any message and read reports.
- **Review reports:** Table Editor → `message_reports`.
- **Ban someone:** insert their user id into `community_bans`. They can still read but can no longer post.

---

## 3. Google sign-in (optional)

1. Google Cloud Console → **APIs & Services → OAuth consent screen** → External → fill in app name and support email.
2. **Credentials → Create credentials → OAuth client ID** → Web application. Authorized redirect URI: `https://xxxxx.supabase.co/auth/v1/callback` (shown in Supabase under **Authentication → Providers → Google**).
3. Paste the Client ID and Secret into Supabase → **Authentication → Providers → Google** and enable it.

---

## 4. Environment variables

```bash
cp .env.example .env.local
```

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Set `NEXT_PUBLIC_SITE_URL` to your real domain in production — it's used for the Google redirect, social previews, the sitemap and calendar reminders.

---

## 5. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, and pick your coach.

---

## 6. Deploy to Vercel

1. Import the GitHub repository at [vercel.com/new](https://vercel.com/new).
2. Add the three environment variables above (with your Vercel URL as `NEXT_PUBLIC_SITE_URL`).
3. Deploy.
4. In Supabase → **Authentication → URL Configuration**, add your URL to **Site URL** and **Redirect URLs** (e.g. `https://your-app.vercel.app/**`).

---

## 7. Android and iOS apps

The native apps (in `android/` and `ios/`) are a Capacitor shell that loads your deployed site, so every deploy updates the apps instantly. They add native daily notifications, haptics, the share sheet, the Android back button, a splash screen and app icons.

1. Deploy the site first (step 6).
2. Point the apps at it and sync:
   ```bash
   CAP_SERVER_URL=https://your-app.vercel.app npx cap sync
   ```
   (PowerShell: `$env:CAP_SERVER_URL="https://your-app.vercel.app"; npx cap sync`)
3. **Android:** `npx cap open android` → in Android Studio, **Build → Generate Signed App Bundle** → upload the `.aab` to Google Play Console ($25 one-time developer account).
4. **iOS (needs a Mac):** `npx cap open ios` → in Xcode, set your Team under *Signing & Capabilities*, then **Product → Archive** → upload to App Store Connect ($99/year Apple Developer Program).

Store listings need a privacy policy URL and screenshots. Apple reviews apps that load a website closely; the native notifications, haptics and sharing are there to help it pass, but approval isn't guaranteed.

To regenerate icons and splash screens after changing `assets/`:

```bash
npx capacitor-assets generate --android --ios
```

---

## Translations

- Text lives in `src/messages/<locale>.json`; `en.json` is the source of truth.
- The language comes from the user's choice (saved in a cookie) or their browser, and any missing key falls back to English.
- After editing `en.json`, update the other files and run:
  ```bash
  npm run check:i18n
  ```
  It reports missing keys, extra keys and mismatched `{placeholders}`.
- The current translations are first drafts. Have native speakers review them before a big launch.
- Exercise instructions, routine and coach descriptions, guides and meal plans are still English-only.

---

## Coach artwork

The coach portraits were AI-generated in the Figma file **"Level Up Dojo — Coach Art"** as backlit, faceless silhouettes. Full-resolution originals are in `art/coaches-v2/` (kept out of git); the web versions are 640 px and 160 px WebP files in `public/images/coaches/`. To add a coach, generate a portrait in the same style, add an entry to `src/lib/coaches.ts`, and record its lines.

**Voice licensing:** the clips were made on an ElevenLabs **free** plan. ElevenLabs' free tier doesn't allow commercial use, so upgrade to a paid plan (Starter or above) and re-generate the clips before you monetize the app.

**Exercise photos:** the original reference photos in `public/images/exercises/` show a character from an existing anime with its logo. They're now only one tap away in the exercise detail view (the animation is the default). Replace or remove them before publishing to the app stores.

---

## Development notes

- `npm run build` runs the TypeScript check and a full production build; `npx tsc --noEmit`, `npm run lint` and `npm run check:i18n` are quicker checks.
- Performance: the page backdrop is one fixed layer (no `background-attachment: fixed` repaints on scroll), there are no `backdrop-filter` blurs or blurred animated glows, the progress context is memoized with save status in its own context, derived stats are computed once per change and shared, typing in chat only re-renders the message box, and the middleware checks sessions locally with `getClaims()`.
- The offline service worker (`public/sw.js`) only registers in production builds. Bump `VERSION` in it when you change caching rules.
- App icons, the manifest, `robots.txt`, `sitemap.xml` and the social image are generated from `src/app/`.

## How user data privacy is enforced

- Every table has Row Level Security. Private tables (`profiles`, `user_progress`) are owner-only; community tables expose only the public profile fields and messages to signed-in members.
- The Supabase anon key is safe to expose — it can only do what RLS allows. No service-role key is used anywhere.
- Progress photos are in a private bucket, served only through short-lived signed links to their owner.
- Deleting an account removes the auth user, which cascades to every row they own, including community messages; photos are removed through the Storage API first.
