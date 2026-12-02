# Mixamo download list

Mixamo (https://www.mixamo.com) is Adobe's free library of 3D character animations.
Sign in with a free Adobe account, then:

## 1. Pick the character once

**Characters** tab → search **"Y Bot"** → select it. Y Bot is a smooth, faceless
mannequin — the render script turns it into a dark, rim-lit silhouette in each
coach's color, so it matches the app's coaches.

## 2. For each row below

1. **Animations** tab → type the search term → click the closest result.
2. If the panel on the right shows **In Place**, tick it (keeps the figure from walking off-screen).
3. **Download** → Format **FBX Binary (.fbx)**, Skin **With Skin**, Frames per Second **30**, Keyframe Reduction **none**.
4. Rename the file to the name in the **Save as** column and put it in
   `art/mixamo/` inside the project folder.

Mixamo's library changes over time and names vary, so the search terms are
starting points — pick whatever looks closest to the move. **Skip any you can't
find**: those exercises keep their current animated coach silhouette.

### Highest value (each one covers several exercises)

| Save as | Search Mixamo for | Covers |
|---|---|---|
| `pushup.fbx` | push up | standard, diamond, wide, archer, explosive, planche, scapular push-ups |
| `squat.fbx` | air squat | bodyweight squat, squat to reach, assisted pistol, leg press |
| `lunge.fbx` | lunge | split squat, walking / reverse / curtsy lunge, dumbbell lunge |
| `plank.fbx` | plank | plank, side plank, bear hold, hip dips |
| `pullup.fbx` | pull up | pull-up, chin-up, negatives, lat pulldown |
| `overheadPress.fbx` | overhead press / shoulder press | dumbbell, Arnold, barbell, kettlebell press |
| `hinge.fbx` | deadlift / romanian deadlift | all deadlift and RDL variations |
| `bridge.fbx` | glute bridge / hip thrust | glute bridges, hip thrust, hamstring walkout |
| `crunch.fbx` | crunch / bicycle crunch | crunch, bicycle crunch, heel taps |
| `curl.fbx` | bicep curl | dumbbell, hammer and band curls |
| `bentRow.fbx` | bent over row | backpack, dumbbell and barbell rows |
| `burpee.fbx` | burpee | burpee, step-back burpee |
| `jumpingJack.fbx` | jumping jacks | jumping jacks, star jumps |
| `run.fbx` | running in place / jogging (In Place) | high knees, fast feet |
| `legRaise.fbx` | leg raise | leg raise, V-up, reverse crunch |

### Also worth grabbing

| Save as | Search Mixamo for |
|---|---|
| `mountainClimber.fbx` | mountain climber |
| `shadowBox.fbx` | boxing / jab cross |
| `jumpRope.fbx` | jump rope / skipping |
| `jumpSquat.fbx` | jump squat / jump |
| `kbSwing.fbx` | kettlebell swing |
| `lateralRaise.fbx` | lateral raise / front raises |
| `hang.fbx` | hanging idle |
| `hangKnee.fbx` | hanging leg raise / knee raise |
| `calfRaise.fbx` | calf raise |
| `dip.fbx` | dips / bench dip |
| `benchPress.fbx` | bench press |
| `russianTwist.fbx` | russian twist |
| `lateral.fbx` | side step / strafe (In Place) |
| `stepUp.fbx` | step up |
| `wallSit.fbx` | wall sit / sitting idle |
| `armCircles.fbx` | arm circles / arm stretching |
| `childPose.fbx` | stretching / yoga |
| `superman.fbx` | superman / prone |
| `birdDog.fbx` | bird dog / quadruped |
| `inchworm.fbx` | inchworm |
| `deadBug.fbx` | dead bug |
| `cossack.fbx` | side lunge |
| `thruster.fbx` | thruster |

### Exact exercises (optional)

A file named after a single exercise key (for example `diamondPushup.fbx` or
`sumoSquat.fbx`) is used for that exercise only, ahead of its pattern file. The
keys are listed in `src/lib/motion/moves.ts` (`MAP`).

## 3. Render

From the project folder:

```powershell
npm run render:exercises
```

It renders every file in `art/mixamo/` with Blender into a short looping clip
(`public/videos/exercises/<name>.mp4` and `.webm`), and updates the list the app
reads. Re-running only renders new or changed files; add `-- --force` to redo all.
