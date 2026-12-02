import type { ExerciseCategory } from '@/lib/types';
import type { Move, Pose, Prop } from './rig';

/**
 * Key poses for each movement pattern. Every exercise in the library maps
 * to one pattern (plus equipment props), so 136 exercises share ~45
 * carefully posed animations. Side view faces right; floor at y = 180.
 */

// ---- Pose helpers ----------------------------------------------------------------

const STAND: Pose = {
  hip: [100, 113],
  torso: -90,
  hands: [
    [102, 116],
    [98, 116],
  ],
  feet: [
    [103, 176],
    [99, 176],
  ],
};

const P = (o: Partial<Pose>): Pose => ({ ...STAND, ...o });

/** Front-view standing pose (near side = right of screen). */
const FSTAND: Pose = {
  hip: [100, 113],
  torso: -90,
  hands: [
    [116, 117],
    [84, 117],
  ],
  feet: [
    [108, 176],
    [92, 176],
  ],
  elbows: [-1, 1],
  knees: [-1, 1],
  toes: [0, 180],
};
const F = (o: Partial<Pose>): Pose => ({ ...FSTAND, ...o });

const move = (frames: Pose[], durations: number[], props?: Prop[], view?: Move['view']): Move => ({
  frames,
  durations,
  props,
  view,
});

// High plank (top of a push-up), reused by several patterns.
const PLANK_TOP: Pose = {
  hip: [98, 147],
  torso: -28,
  hands: [
    [135, 174],
    [131, 174],
  ],
  feet: [
    [38, 168],
    [36, 168],
  ],
  toes: [80, 80],
  elbows: [1, 1],
  knees: [1, 1],
};
const PLANK_LOW: Pose = { ...PLANK_TOP, hip: [98, 161], torso: -11 };

// Lying on the back, head to the left.
const SUPINE: Pose = {
  hip: [100, 171],
  torso: 180,
  hands: [
    [86, 176],
    [84, 176],
  ],
  feet: [
    [134, 174],
    [130, 174],
  ],
  knees: [-1, -1],
  toes: [-10, -10],
};

// Lying face down, head to the right.
const PRONE: Pose = {
  hip: [92, 172],
  torso: 0,
  hands: [
    [184, 172],
    [182, 172],
  ],
  feet: [
    [30, 174],
    [28, 174],
  ],
  knees: [1, 1],
  toes: [100, 100],
};

// Hands and knees.
const QUAD: Pose = {
  hip: [92, 128],
  torso: -4,
  hands: [
    [137, 177],
    [133, 177],
  ],
  feet: [
    [62, 170],
    [60, 170],
  ],
  knees: [-1, -1],
  toes: [180, 180],
  elbows: [1, 1],
};

// ---- Patterns ------------------------------------------------------------------------

export const MOVES: Record<string, Move> = {
  pushup: move([PLANK_TOP, PLANK_LOW], [900, 900], [{ type: 'floor' }]),

  pushupKnee: move(
    [
      { ...PLANK_TOP, hip: [100, 142], torso: -34, feet: [[44, 156], [42, 156]], knees: [-1, -1], toes: [-160, -160] },
      { ...PLANK_TOP, hip: [100, 157], torso: -14, feet: [[44, 158], [42, 158]], knees: [-1, -1], toes: [-160, -160] },
    ],
    [900, 900]
  ),

  pushupIncline: move(
    [
      { ...PLANK_TOP, hip: [92, 128], torso: -42, hands: [[142, 148], [138, 148]], feet: [[38, 170], [36, 170]], toes: [60, 60] },
      { ...PLANK_TOP, hip: [96, 138], torso: -24, hands: [[142, 148], [138, 148]], feet: [[38, 170], [36, 170]], toes: [60, 60] },
    ],
    [900, 900],
    [{ type: 'box', x: 128, y: 150, w: 34 }]
  ),

  pushupDecline: move(
    [
      { ...PLANK_TOP, hip: [92, 128], torso: -10, feet: [[40, 144], [38, 144]] },
      { ...PLANK_TOP, hip: [95, 140], torso: 8, feet: [[40, 144], [38, 144]] },
    ],
    [900, 900],
    [{ type: 'box', x: 24, y: 150, w: 32 }]
  ),

  pike: move(
    [
      { ...PLANK_TOP, hip: [92, 96], torso: 52, hands: [[130, 176], [126, 176]], feet: [[58, 170], [56, 170]], knees: [1, 1] },
      { ...PLANK_TOP, hip: [96, 104], torso: 64, hands: [[130, 176], [126, 176]], feet: [[58, 170], [56, 170]], knees: [1, 1], head: 10 },
    ],
    [1000, 1000]
  ),

  dip: move(
    [
      P({ hip: [104, 134], torso: -88, hands: [[96, 138], [92, 138]], feet: [[156, 176], [152, 176]], toes: [-60, -60] }),
      P({ hip: [106, 158], torso: -84, hands: [[96, 138], [92, 138]], feet: [[156, 176], [152, 176]], toes: [-60, -60] }),
    ],
    [900, 900],
    [{ type: 'bench', x: 50, y: 140, w: 48 }]
  ),

  bentRow: move(
    [
      P({ hip: [86, 114], torso: -22, hands: [[126, 140], [122, 140]], feet: [[102, 176], [96, 176]] }),
      P({ hip: [86, 114], torso: -22, hands: [[106, 108], [102, 108]], feet: [[102, 176], [96, 176]] }),
    ],
    [800, 900]
  ),

  invertedRow: move(
    [
      { ...PLANK_TOP, hip: [96, 152], torso: -24, hands: [[142, 84], [138, 84]], feet: [[38, 174], [36, 174]], toes: [-70, -70], elbows: [-1, -1] },
      { ...PLANK_TOP, hip: [96, 138], torso: -42, hands: [[142, 84], [138, 84]], feet: [[38, 174], [36, 174]], toes: [-70, -70], elbows: [-1, -1] },
    ],
    [900, 900],
    [{ type: 'bar', x1: 112, x2: 176, y: 82 }]
  ),

  pullup: move(
    [
      P({ hip: [100, 112], hands: [[104, 22], [96, 22]], feet: [[94, 174], [92, 174]], knees: [1, 1], toes: [70, 70], elbows: [-1, -1] }),
      P({ hip: [100, 80], hands: [[104, 22], [96, 22]], feet: [[90, 142], [88, 142]], knees: [1, 1], toes: [70, 70], elbows: [-1, -1] }),
    ],
    [1000, 1000],
    [{ type: 'bar', x1: 60, x2: 140, y: 20 }]
  ),

  hang: move(
    [
      P({ hip: [100, 112], hands: [[104, 22], [96, 22]], feet: [[96, 174], [94, 174]], knees: [1, 1], toes: [70, 70] }),
      P({ hip: [101, 113], hands: [[104, 22], [96, 22]], feet: [[98, 175], [96, 175]], knees: [1, 1], toes: [70, 70] }),
    ],
    [1600, 1600],
    [{ type: 'bar', x1: 60, x2: 140, y: 20 }]
  ),

  hangKnee: move(
    [
      P({ hip: [100, 112], hands: [[104, 22], [96, 22]], feet: [[96, 174], [94, 174]], knees: [1, 1], toes: [70, 70] }),
      P({ hip: [102, 108], torso: -94, hands: [[104, 22], [96, 22]], feet: [[132, 138], [130, 138]], knees: [-1, -1], toes: [70, 70] }),
    ],
    [900, 900],
    [{ type: 'bar', x1: 60, x2: 140, y: 20 }]
  ),

  squat: move(
    [
      P({ hands: [[104, 116], [100, 116]] }),
      P({ hip: [80, 147], torso: -56, hands: [[150, 108], [148, 110]], feet: [[104, 176], [100, 176]] }),
    ],
    [900, 900]
  ),

  squatWeighted: move(
    [
      P({ hands: [[118, 76], [116, 78]], elbows: [1, 1] }),
      P({ hip: [80, 147], torso: -58, hands: [[124, 108], [122, 110]], feet: [[104, 176], [100, 176]] }),
    ],
    [900, 900]
  ),

  squatBarbell: move(
    [
      P({ hands: [[92, 70], [90, 72]], elbows: [1, 1] }),
      P({ hip: [80, 147], torso: -58, hands: [[96, 104], [94, 106]], feet: [[104, 176], [100, 176]] }),
    ],
    [1000, 1000]
  ),

  squatFront: move(
    [
      F({ feet: [[124, 176], [76, 176]], hands: [[108, 88], [92, 88]], elbows: [-1, 1] }),
      F({ hip: [100, 146], feet: [[124, 176], [76, 176]], hands: [[108, 112], [92, 112]], elbows: [-1, 1] }),
    ],
    [900, 900],
    undefined,
    'front'
  ),

  cossack: move(
    [
      F({ hip: [80, 150], feet: [[132, 176], [74, 176]], hands: [[96, 128], [84, 128]], elbows: [1, -1] }),
      F({ hip: [100, 116], feet: [[132, 176], [68, 176]], hands: [[106, 100], [94, 100]], elbows: [1, -1] }),
      F({ hip: [120, 150], feet: [[126, 176], [68, 176]], hands: [[116, 128], [104, 128]], elbows: [1, -1] }),
      F({ hip: [100, 116], feet: [[132, 176], [68, 176]], hands: [[106, 100], [94, 100]], elbows: [1, -1] }),
    ],
    [800, 800, 800, 800],
    undefined,
    'front'
  ),

  jumpSquat: move(
    [
      P({ hip: [80, 147], torso: -56, hands: [[70, 150], [68, 152]], feet: [[104, 176], [100, 176]] }),
      P({ hip: [100, 98], torso: -88, hands: [[110, 38], [106, 40]], feet: [[100, 160], [98, 160]], toes: [60, 60], elbows: [-1, -1] }),
    ],
    [450, 550]
  ),

  wallSit: move(
    [
      P({ hip: [84, 140], torso: -90, hands: [[100, 142], [96, 142]], feet: [[118, 176], [114, 176]] }),
      P({ hip: [84, 141], torso: -90, hands: [[100, 143], [96, 143]], feet: [[118, 176], [114, 176]] }),
    ],
    [1500, 1500],
    [{ type: 'wall', x: 70 }]
  ),

  deepSquat: move(
    [
      P({ hip: [92, 160], torso: -72, hands: [[122, 116], [120, 118]], feet: [[106, 176], [102, 176]], elbows: [1, 1] }),
      P({ hip: [92, 158], torso: -74, hands: [[122, 114], [120, 116]], feet: [[106, 176], [102, 176]], elbows: [1, 1] }),
    ],
    [1600, 1600]
  ),

  lunge: move(
    [
      P({ hip: [100, 114], torso: -88, feet: [[134, 176], [66, 170]], toes: [0, 70], knees: [-1, -1] }),
      P({ hip: [100, 146], torso: -88, feet: [[134, 176], [66, 172]], toes: [0, 70], knees: [-1, -1], hands: [[104, 150], [100, 150]] }),
    ],
    [900, 900]
  ),

  bulgarian: move(
    [
      P({ hip: [104, 114], torso: -86, feet: [[138, 176], [54, 142]], toes: [0, 170], knees: [-1, -1] }),
      P({ hip: [102, 146], torso: -82, feet: [[138, 176], [54, 142]], toes: [0, 170], knees: [-1, -1], hands: [[108, 150], [104, 150]] }),
    ],
    [900, 900],
    [{ type: 'bench', x: 24, y: 148, w: 44 }]
  ),

  stepUp: move(
    [
      P({ hip: [104, 116], torso: -84, feet: [[136, 146], [96, 176]] }),
      P({ hip: [128, 84], torso: -88, feet: [[136, 146], [124, 140]], toes: [0, 40] }),
    ],
    [800, 800],
    [{ type: 'box', x: 118, y: 150, w: 48 }]
  ),

  hinge: move(
    [
      P({ hands: [[104, 118], [100, 118]] }),
      P({ hip: [82, 114], torso: -14, hands: [[126, 158], [122, 158]], feet: [[104, 176], [98, 176]] }),
    ],
    [1000, 1000]
  ),

  kbSwing: move(
    [
      P({ hip: [82, 116], torso: -26, hands: [[100, 146], [98, 146]], feet: [[106, 176], [98, 176]] }),
      P({ hands: [[146, 70], [144, 72]] }),
    ],
    [500, 600]
  ),

  bridge: move(
    [SUPINE, { ...SUPINE, hip: [100, 146], torso: 148 }],
    [900, 900]
  ),

  calfRaise: move(
    [P({}), P({ hip: [100, 106], feet: [[103, 169], [99, 169]], toes: [40, 40] })],
    [700, 700]
  ),

  shrug: move([P({}), P({ shrug: 7 })], [700, 700]),

  plank: move(
    [
      { ...PLANK_TOP, hip: [100, 157], torso: -12, hands: [[166, 175], [162, 175]] },
      { ...PLANK_TOP, hip: [100, 155], torso: -13, hands: [[166, 175], [162, 175]] },
    ],
    [1600, 1600]
  ),

  shoulderTap: move(
    [
      PLANK_TOP,
      { ...PLANK_TOP, hands: [[138, 128], [136, 173]] },
      PLANK_TOP,
      { ...PLANK_TOP, hands: [[140, 173], [136, 128]] },
    ],
    [500, 500, 500, 500]
  ),

  crunch: move(
    [
      { ...SUPINE, hands: [[48, 162], [46, 162]] },
      { ...SUPINE, torso: 206, hands: [[48, 144], [46, 144]], head: 10 },
    ],
    [800, 800]
  ),

  // Legs stay straight and sweep up in an arc (a mid-point keeps the knees from folding).
  legRaise: move(
    [
      { ...SUPINE, feet: [[164, 170], [162, 170]], toes: [0, 0], knees: [1, 1] },
      { ...SUPINE, feet: [[146, 124], [144, 124]], toes: [-45, -45], knees: [1, 1] },
      { ...SUPINE, feet: [[104, 107], [102, 107]], toes: [-90, -90], knees: [1, 1] },
      { ...SUPINE, feet: [[146, 124], [144, 124]], toes: [-45, -45], knees: [1, 1] },
    ],
    [700, 700, 700, 700]
  ),

  flutter: move(
    [
      { ...SUPINE, torso: 190, feet: [[160, 146], [162, 160]], toes: [0, 0] },
      { ...SUPINE, torso: 190, feet: [[162, 160], [160, 146]], toes: [0, 0] },
    ],
    [350, 350]
  ),

  hollow: move(
    [
      { ...SUPINE, torso: 192, hands: [[12, 156], [10, 156]], feet: [[162, 160], [160, 160]], toes: [0, 0], elbows: [-1, -1] },
      { ...SUPINE, torso: 194, hands: [[12, 154], [10, 154]], feet: [[162, 158], [160, 158]], toes: [0, 0], elbows: [-1, -1] },
    ],
    [1500, 1500]
  ),

  deadBug: move(
    [
      { ...SUPINE, hands: [[60, 124], [58, 124]], feet: [[126, 140], [124, 140]], toes: [0, 0], elbows: [-1, -1] },
      { ...SUPINE, hands: [[14, 168], [58, 124]], feet: [[126, 140], [160, 166]], toes: [0, 0], elbows: [-1, -1] },
      { ...SUPINE, hands: [[60, 124], [58, 124]], feet: [[126, 140], [124, 140]], toes: [0, 0], elbows: [-1, -1] },
      { ...SUPINE, hands: [[60, 124], [14, 168]], feet: [[160, 166], [124, 140]], toes: [0, 0], elbows: [-1, -1] },
    ],
    [700, 700, 700, 700]
  ),

  russianTwist: move(
    [
      { ...SUPINE, hip: [100, 168], torso: -124, hands: [[98, 138], [96, 140]], feet: [[150, 150], [148, 150]], knees: [-1, -1], toes: [0, 0] },
      { ...SUPINE, hip: [100, 168], torso: -128, hands: [[66, 152], [64, 154]], feet: [[150, 150], [148, 150]], knees: [-1, -1], toes: [0, 0] },
    ],
    [600, 600]
  ),

  mountainClimber: move(
    [
      { ...PLANK_TOP, feet: [[106, 160], [38, 168]], knees: [-1, 1], toes: [60, 80] },
      { ...PLANK_TOP, feet: [[38, 168], [106, 160]], knees: [1, -1], toes: [80, 60] },
    ],
    [320, 320]
  ),

  burpee: move(
    [
      P({}),
      P({ hip: [92, 150], torso: -42, hands: [[130, 175], [126, 175]], feet: [[104, 176], [100, 176]], knees: [-1, -1] }),
      PLANK_TOP,
      P({ hip: [92, 150], torso: -42, hands: [[130, 175], [126, 175]], feet: [[104, 176], [100, 176]], knees: [-1, -1] }),
      P({ hip: [100, 98], hands: [[104, 12], [98, 12]], feet: [[102, 162], [98, 162]], toes: [60, 60], elbows: [-1, -1] }),
    ],
    [450, 450, 450, 450, 600]
  ),

  inchworm: move(
    [
      P({}),
      P({ hip: [94, 110], torso: 72, hands: [[114, 175], [110, 175]], knees: [1, 1] }),
      { ...PLANK_TOP, hands: [[150, 173], [146, 173]], hip: [104, 146], feet: [[46, 168], [44, 168]] },
      P({ hip: [94, 110], torso: 72, hands: [[114, 175], [110, 175]], knees: [1, 1] }),
    ],
    [900, 900, 900, 900]
  ),

  jumpingJack: move(
    [F({}), F({ hip: [100, 108], hands: [[128, 30], [72, 30]], feet: [[128, 172], [72, 172]], elbows: [1, -1] })],
    [380, 380],
    undefined,
    'front'
  ),

  run: move(
    [
      P({ hip: [100, 110], torso: -86, feet: [[120, 140], [98, 174]], toes: [60, 50], hands: [[88, 108], [126, 92]], elbows: [1, 1], knees: [-1, -1] }),
      P({ hip: [100, 110], torso: -86, feet: [[98, 174], [120, 140]], toes: [50, 60], hands: [[126, 92], [88, 108]], elbows: [1, 1], knees: [-1, -1] }),
    ],
    [320, 320]
  ),

  buttKick: move(
    [
      P({ hip: [100, 110], torso: -86, feet: [[80, 132], [100, 174]], toes: [-40, 50], knees: [1, -1], hands: [[88, 108], [118, 98]] }),
      P({ hip: [100, 110], torso: -86, feet: [[100, 174], [80, 132]], toes: [50, -40], knees: [-1, 1], hands: [[118, 98], [88, 108]] }),
    ],
    [320, 320]
  ),

  lateral: move(
    [
      F({ hip: [100, 130], feet: [[124, 176], [76, 176]], hands: [[112, 112], [88, 112]], elbows: [1, -1] }),
      F({ hip: [116, 130], feet: [[134, 176], [102, 176]], hands: [[128, 112], [104, 112]], elbows: [1, -1] }),
      F({ hip: [100, 130], feet: [[124, 176], [76, 176]], hands: [[112, 112], [88, 112]], elbows: [1, -1] }),
      F({ hip: [84, 130], feet: [[98, 176], [66, 176]], hands: [[96, 112], [72, 112]], elbows: [1, -1] }),
    ],
    [400, 400, 400, 400],
    undefined,
    'front'
  ),

  jumpRope: move(
    [
      F({ hands: [[124, 112], [76, 112]], extra: -40 }),
      F({ hip: [100, 105], hands: [[124, 104], [76, 104]], feet: [[106, 168], [94, 168]], toes: [60, 120], extra: 252 }),
    ],
    [300, 300],
    [{ type: 'rope' }],
    'front'
  ),

  shadowBox: move(
    [
      P({ torso: -84, feet: [[116, 176], [84, 176]], hands: [[124, 70], [118, 76]], elbows: [1, 1] }),
      P({ torso: -82, feet: [[116, 176], [84, 176]], hands: [[152, 66], [118, 76]], elbows: [1, 1] }),
      P({ torso: -84, feet: [[116, 176], [84, 176]], hands: [[124, 70], [118, 76]], elbows: [1, 1] }),
      P({ torso: -80, feet: [[116, 176], [84, 176]], hands: [[124, 70], [154, 68]], elbows: [1, 1] }),
    ],
    [250, 300, 250, 300]
  ),

  overheadPress: move(
    [
      F({ hands: [[124, 64], [76, 64]], elbows: [1, -1] }),
      F({ hands: [[108, 20], [92, 20]], elbows: [1, -1] }),
    ],
    [900, 900],
    undefined,
    'front'
  ),

  thruster: move(
    [
      P({ hip: [80, 147], torso: -58, hands: [[116, 102], [114, 104]], feet: [[104, 176], [100, 176]] }),
      P({ hands: [[104, 20], [100, 22]], elbows: [-1, -1] }),
    ],
    [800, 800]
  ),

  benchPress: move(
    [
      { ...SUPINE, hip: [100, 144], torso: 180, hands: [[60, 98], [58, 98]], feet: [[140, 176], [136, 176]], knees: [-1, -1], toes: [0, 0] },
      { ...SUPINE, hip: [100, 144], torso: 180, hands: [[62, 126], [60, 126]], feet: [[140, 176], [136, 176]], knees: [-1, -1], toes: [0, 0] },
    ],
    [900, 900],
    [{ type: 'bench', x: 40, y: 148, w: 76 }]
  ),

  floorPress: move(
    [
      { ...SUPINE, hands: [[60, 126], [58, 126]] },
      { ...SUPINE, hands: [[60, 150], [58, 150]] },
    ],
    [900, 900]
  ),

  standPress: move(
    [P({ hands: [[116, 84], [114, 86]] }), P({ hands: [[150, 80], [148, 82]] })],
    [800, 800]
  ),

  standRow: move(
    [P({ hands: [[150, 82], [148, 84]] }), P({ hands: [[114, 84], [112, 86]] })],
    [800, 900]
  ),

  lateralRaise: move(
    [F({}), F({ hands: [[156, 74], [44, 74]], elbows: [1, -1] })],
    [900, 900],
    undefined,
    'front'
  ),

  pullApart: move(
    [
      F({ hands: [[106, 82], [94, 82]], elbows: [-1, 1] }),
      F({ hands: [[154, 80], [46, 80]], elbows: [-1, 1] }),
    ],
    [800, 800],
    undefined,
    'front'
  ),

  wallAngel: move(
    [
      F({ hands: [[130, 52], [70, 52]], elbows: [1, -1] }),
      F({ hands: [[112, 18], [88, 18]], elbows: [1, -1] }),
    ],
    [1000, 1000],
    undefined,
    'front'
  ),

  armCircles: move(
    [
      F({ hands: [[158, 74], [42, 74]], elbows: [1, -1] }),
      F({ hands: [[156, 62], [44, 62]], elbows: [1, -1] }),
      F({ hands: [[160, 66], [40, 66]], elbows: [1, -1] }),
      F({ hands: [[156, 82], [44, 82]], elbows: [1, -1] }),
    ],
    [250, 250, 250, 250],
    undefined,
    'front'
  ),

  halo: move(
    [
      F({ hands: [[102, 36], [98, 36]], elbows: [1, -1] }),
      F({ hands: [[122, 52], [118, 52]], elbows: [1, -1] }),
      F({ hands: [[102, 74], [98, 74]], elbows: [1, -1] }),
      F({ hands: [[82, 52], [78, 52]], elbows: [1, -1] }),
    ],
    [500, 500, 500, 500],
    undefined,
    'front'
  ),

  woodchop: move(
    [
      F({ hands: [[142, 40], [138, 42]], elbows: [1, 1] }),
      F({ hip: [100, 120], hands: [[66, 138], [62, 140]], elbows: [-1, -1] }),
    ],
    [700, 700],
    undefined,
    'front'
  ),

  curl: move(
    [P({ hands: [[106, 116], [102, 116]] }), P({ hands: [[114, 78], [110, 80]] })],
    [800, 900]
  ),

  tricepExt: move(
    [P({ hands: [[86, 58], [84, 60]], elbows: [1, 1] }), P({ hands: [[102, 20], [100, 22]], elbows: [1, 1] })],
    [900, 900]
  ),

  pushdown: move(
    [P({ torso: -84, hands: [[122, 86], [120, 88]] }), P({ torso: -84, hands: [[114, 120], [112, 122]] })],
    [800, 800]
  ),

  superman: move(
    [PRONE, { ...PRONE, torso: -12, hands: [[182, 150], [180, 150]], feet: [[30, 160], [28, 160]] }],
    [1000, 1000]
  ),

  birdDog: move(
    [
      QUAD,
      { ...QUAD, hands: [[182, 128], [134, 175]], feet: [[62, 170], [34, 132]], knees: [-1, 1], toes: [180, 180] },
    ],
    [1000, 1000]
  ),

  catCow: move(
    [
      { ...QUAD, hip: [92, 138], torso: -4, head: -24 },
      { ...QUAD, hip: [92, 131], torso: 4, head: 34 },
    ],
    [1300, 1300]
  ),

  childPose: move(
    [
      { ...QUAD, hip: [78, 158], torso: 16, hands: [[178, 176], [176, 176]], feet: [[74, 174], [72, 174]], knees: [-1, -1], toes: [180, 180], elbows: [-1, -1] },
      { ...QUAD, hip: [78, 156], torso: 14, hands: [[178, 176], [176, 176]], feet: [[74, 174], [72, 174]], knees: [-1, -1], toes: [180, 180], elbows: [-1, -1] },
    ],
    [1600, 1600]
  ),

  cobra: move(
    [
      { ...PRONE, hands: [[134, 176], [130, 176]], elbows: [1, 1] },
      { ...PRONE, torso: -32, hands: [[134, 176], [130, 176]], elbows: [1, 1], head: -10 },
    ],
    [1300, 1300]
  ),

  lungeStretch: move(
    [
      P({ hip: [98, 150], torso: -84, feet: [[140, 176], [50, 172]], toes: [0, 180], knees: [-1, -1], hands: [[132, 134], [130, 136]] }),
      P({ hip: [104, 152], torso: -80, feet: [[140, 176], [50, 172]], toes: [0, 180], knees: [-1, -1], hands: [[136, 132], [134, 134]] }),
    ],
    [1500, 1500]
  ),

  worldsGreatest: move(
    [
      P({ hip: [98, 150], torso: -40, feet: [[140, 176], [50, 172]], toes: [0, 180], knees: [-1, -1], hands: [[132, 175], [128, 175]] }),
      P({ hip: [98, 150], torso: -60, feet: [[140, 176], [50, 172]], toes: [0, 180], knees: [-1, -1], hands: [[126, 40], [128, 175]], elbows: [-1, 1] }),
    ],
    [1200, 1200]
  ),

  legCurl: move(
    [PRONE, { ...PRONE, feet: [[62, 128], [60, 128]], knees: [-1, -1], toes: [-90, -90] }],
    [800, 800]
  ),

  legExtension: move(
    [
      P({ hip: [90, 140], feet: [[112, 176], [108, 176]], hands: [[94, 144], [90, 144]] }),
      P({ hip: [90, 140], feet: [[152, 140], [148, 140]], hands: [[94, 144], [90, 144]], toes: [-60, -60] }),
    ],
    [800, 800],
    [{ type: 'bench', x: 56, y: 144, w: 50 }]
  ),

  legSwing: move(
    [
      P({ feet: [[150, 146], [99, 176]], hands: [[102, 116], [80, 96]] }),
      P({ feet: [[60, 156], [99, 176]], hands: [[102, 116], [80, 96]], knees: [1, -1] }),
    ],
    [600, 600]
  ),

  getUp: move(
    [
      { ...SUPINE, hands: [[46, 126], [84, 176]], elbows: [-1, 1] },
      { ...SUPINE, hip: [100, 168], torso: -120, hands: [[78, 82], [74, 174]], elbows: [-1, 1], feet: [[134, 174], [130, 174]] },
      P({ hands: [[104, 22], [98, 116]], elbows: [-1, 1] }),
    ],
    [1300, 1300, 1300]
  ),
};

/** Equipment props drawn in the hands. */
const HAND: Record<string, Prop> = {
  dumbbell: { type: 'dumbbell' },
  barbell: { type: 'barbell' },
  kettlebell: { type: 'kettlebell' },
};

/** Exercise key → [pattern, hand-held prop?]. */
const MAP: Record<string, [string, keyof typeof HAND | 'cableHigh' | 'cableMid' | null]> = {
  // Push
  kneePushup: ['pushupKnee', null],
  inclinePushup: ['pushupIncline', null],
  wallPushup: ['pushupIncline', null],
  standardPushup: ['pushup', null],
  diamondPushup: ['pushup', null],
  wideGripPushup: ['pushup', null],
  declinePushup: ['pushupDecline', null],
  archerPushup: ['pushup', null],
  explosivePushup: ['pushup', null],
  pseudoPlanchePushup: ['pushup', null],
  hinduPushup: ['pike', null],
  pikePushup: ['pike', null],
  scapularPushup: ['pushup', null],
  shoulderTap: ['shoulderTap', null],
  chairDip: ['dip', null],
  dbFloorPress: ['floorPress', 'dumbbell'],
  dbBenchPress: ['benchPress', 'dumbbell'],
  bbBenchPress: ['benchPress', 'barbell'],
  chestPressMachine: ['standPress', 'cableMid'],
  bandChestPress: ['standPress', 'cableMid'],
  dbShoulderPress: ['overheadPress', 'dumbbell'],
  dbArnoldPress: ['overheadPress', 'dumbbell'],
  bbOverheadPress: ['overheadPress', 'barbell'],
  kbPress: ['overheadPress', 'kettlebell'],
  dbLateralRaise: ['lateralRaise', 'dumbbell'],
  dbTricepExtension: ['tricepExt', 'dumbbell'],
  bandTricepPushdown: ['pushdown', 'cableHigh'],
  cableTricepPushdown: ['pushdown', 'cableHigh'],
  // Pull
  backpackRow: ['bentRow', null],
  towelRow: ['invertedRow', null],
  floorPull: ['invertedRow', null],
  doorframeRow: ['invertedRow', null],
  tableRow: ['invertedRow', null],
  supermanHold: ['superman', null],
  reverseSnowAngel: ['superman', null],
  birdDog: ['birdDog', null],
  pullUp: ['pullup', null],
  chinUp: ['pullup', null],
  negativePullUp: ['pullup', null],
  scapularPullUp: ['hang', null],
  deadHang: ['hang', null],
  hangingKneeRaise: ['hangKnee', null],
  dbRow: ['bentRow', 'dumbbell'],
  dbRenegadeRow: ['shoulderTap', null],
  dbBicepCurl: ['curl', 'dumbbell'],
  dbHammerCurl: ['curl', 'dumbbell'],
  dbShrug: ['shrug', 'dumbbell'],
  bbRow: ['bentRow', 'barbell'],
  bandPullApart: ['pullApart', null],
  bandRow: ['standRow', 'cableMid'],
  bandCurl: ['curl', null],
  bandFacePull: ['standRow', 'cableMid'],
  latPulldown: ['pullup', null],
  seatedCableRow: ['standRow', 'cableMid'],
  cableFacePull: ['standRow', 'cableMid'],
  // Legs
  bodyweightSquat: ['squat', null],
  splitSquat: ['lunge', null],
  bulgarianSplitSquat: ['bulgarian', null],
  gluteBridge: ['bridge', null],
  calfRaise: ['calfRaise', null],
  walkingLunge: ['lunge', null],
  wallSit: ['wallSit', null],
  squatToReach: ['squat', null],
  jumpSquat: ['jumpSquat', null],
  sumoSquat: ['squatFront', null],
  reverseLunge: ['lunge', null],
  lateralLunge: ['cossack', null],
  curtsyLunge: ['lunge', null],
  singleLegGluteBridge: ['bridge', null],
  stepUp: ['stepUp', null],
  assistedPistol: ['squat', null],
  cossackSquat: ['cossack', null],
  singleLegCalfRaise: ['calfRaise', null],
  hamstringWalkout: ['bridge', null],
  dbGobletSquat: ['squatWeighted', 'dumbbell'],
  dbRomanianDeadlift: ['hinge', 'dumbbell'],
  dbLunge: ['lunge', 'dumbbell'],
  dbStepUp: ['stepUp', 'dumbbell'],
  dbThruster: ['thruster', 'dumbbell'],
  kbSwing: ['kbSwing', 'kettlebell'],
  kbDeadlift: ['hinge', 'kettlebell'],
  kbClean: ['kbSwing', 'kettlebell'],
  kbHalo: ['halo', 'kettlebell'],
  kbGetUp: ['getUp', 'kettlebell'],
  bandLateralWalk: ['lateral', null],
  bbBackSquat: ['squatBarbell', 'barbell'],
  bbFrontSquat: ['squatWeighted', 'barbell'],
  bbDeadlift: ['hinge', 'barbell'],
  bbRomanianDeadlift: ['hinge', 'barbell'],
  bbHipThrust: ['bridge', 'barbell'],
  legPress: ['squat', null],
  legCurl: ['legCurl', null],
  legExtension: ['legExtension', null],
  // Core
  plank: ['plank', null],
  deadBug: ['deadBug', null],
  legRaise: ['legRaise', null],
  bicycleCrunch: ['crunch', null],
  sidePlank: ['plank', null],
  hollowHold: ['hollow', null],
  vUp: ['legRaise', null],
  russianTwist: ['russianTwist', null],
  flutterKicks: ['flutter', null],
  reverseCrunch: ['legRaise', null],
  bearHold: ['plank', null],
  plankWalkup: ['shoulderTap', null],
  sidePlankHipDip: ['plank', null],
  crunch: ['crunch', null],
  heelTaps: ['crunch', null],
  cableWoodchop: ['woodchop', null],
  // Cardio / full body
  mountainClimber: ['mountainClimber', null],
  highKnees: ['run', null],
  stepBackBurpee: ['burpee', null],
  burpee: ['burpee', null],
  jumpingJack: ['jumpingJack', null],
  skaterHop: ['lateral', null],
  buttKicks: ['buttKick', null],
  fastFeet: ['run', null],
  tuckJump: ['jumpSquat', null],
  starJump: ['jumpingJack', null],
  shadowBoxing: ['shadowBox', null],
  lateralShuffle: ['lateral', null],
  inchworm: ['inchworm', null],
  jumpRopeBasic: ['jumpRope', null],
  doubleUnders: ['jumpRope', null],
  // Mobility
  catCow: ['catCow', null],
  worldGreatestStretch: ['worldsGreatest', null],
  childPose: ['childPose', null],
  hipFlexorStretch: ['lungeStretch', null],
  pigeonPose: ['lungeStretch', null],
  openBook: ['childPose', null],
  cobraStretch: ['cobra', null],
  deepSquatHold: ['deepSquat', null],
  ninetyNinety: ['lungeStretch', null],
  wallAngel: ['wallAngel', null],
  armCircles: ['armCircles', null],
  legSwings: ['legSwing', null],
};

const CATEGORY_FALLBACK: Record<ExerciseCategory, string> = {
  push: 'pushup',
  pull: 'bentRow',
  legs: 'squat',
  core: 'plank',
  mobility: 'childPose',
  cardio: 'jumpingJack',
  full: 'burpee',
};

/** The animated move for an exercise (pattern + its equipment). */
export function moveForExercise(key: string, category?: ExerciseCategory): Move {
  const entry = MAP[key];
  const base = MOVES[entry?.[0] ?? CATEGORY_FALLBACK[category ?? 'full']] ?? MOVES.squat;
  const held = entry?.[1];
  if (!held) return base;
  const extra: Prop[] =
    held === 'cableHigh'
      ? [{ type: 'cable', anchor: [150, 6] }]
      : held === 'cableMid'
        ? [{ type: 'cable', anchor: [196, 82] }]
        : [HAND[held]];
  return { ...base, props: [...(base.props ?? []), ...extra] };
}

export const PATTERN_COUNT = Object.keys(MOVES).length;
export const MAPPED_KEYS = Object.keys(MAP);

/** The movement pattern an exercise uses (e.g. "pushup"), for picking a rendered clip. */
export function patternForExercise(key: string, category?: ExerciseCategory): string {
  return MAP[key]?.[0] ?? CATEGORY_FALLBACK[category ?? 'full'];
}
