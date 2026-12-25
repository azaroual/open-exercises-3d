import type { Arm, Exercise, Muscle, Pose } from "../types.ts";
import { flat, foot, onAllFours, standing } from "../postures.ts";

export const list: Exercise[] = [];
function family(area: Exercise["area"]) {
  return (
    id: string,
    fr: string,
    en: string,
    main: Muscle,
    setup: string,
    action: string,
    pose: (d: number, t: number) => Pose,
    az = 40,
    options: Partial<Exercise> = {},
  ) => {
    const [a, b] = setup.split("|"), [c, e] = action.split("|");
    list.push({
      id,
      fr,
      en,
      area,
      gear: ["bodyweight"],
      main: [main],
      tempo: "flow",
      pose,
      view: { az },
      steps: {
        fr: [
          a,
          c,
          "Reviens en douceur. Continue 40 s à faible intensité, sans douleur.",
          "À éviter : forcer en fin de mouvement.",
        ],
        en: [b, e, "Return smoothly. Keep it light and pain-free for 40 seconds.", "Avoid: forcing the end of the range."],
      },
      ...options,
    });
  };
}
const upper = family("warmup-upper");
const tall = "Debout, genoux souples.|Stand tall with soft knees.";
const arm = (lift: number, plane = 0, elbow = 6, rotation = 0, grip = 90): Arm => ({
  shoulder: [lift, plane, rotation],
  elbow,
  grip,
  open: true,
});
const cycle = { tempo: "cycle" as const, seconds: 2.4 };
const angle = (t: number) => 2 * Math.PI * t;
upper(
  "runner-arms",
  "Bras de course sur place",
  "Running arm swings",
  "front-delts",
  tall,
  "Balance les coudes pliés en opposition.|Drive bent arms in opposite directions.",
  (d) => standing({ arms: { l: arm(65 * d - 25, 8, 85), r: arm(40 - 65 * d, 8, 85) } }),
  65,
  { seconds: 1.6 },
);
upper(
  "arm-sweeps",
  "Balayage latéral des bras",
  "Standing snow angels",
  "side-delts",
  tall,
  "Monte les bras par les côtés sans cambrer.|Sweep both arms overhead without arching.",
  (d) => standing({ arms: arm(12 + 153 * d, 82) }),
  15,
);
upper(
  "alternating-overhead-reach",
  "Allongement alterné vers le haut",
  "Alternating overhead reach",
  "front-delts",
  tall,
  "Tends un bras vers le plafond puis change de bras.|Reach for the ceiling with one hand then the other.",
  (d) => standing({ arms: { l: arm(12 + 154 * d, 22), r: arm(166 - 154 * d, 22) } }),
);
upper(
  "reverse-arm-circles-large",
  "Grands cercles de bras en arrière",
  "Large backward arm circles",
  "side-delts",
  tall,
  "Monte devant et redescends par les côtés en grands cercles.|Lift in front and sweep down wide in big circles.",
  (_, t) => standing({ arms: arm(90 - 68 * Math.cos(angle(t)), 67 - 48 * Math.sin(angle(t))) }),
  48,
  cycle,
);
upper(
  "elbow-circles",
  "Cercles de coudes",
  "Elbow circles",
  "side-delts",
  "Plie les coudes, mains ouvertes.|Bend your elbows with hands open.",
  "Trace des cercles avec les coudes.|Draw circles with your elbows.",
  (_, t) => standing({ arms: arm(56 + 25 * Math.sin(angle(t)), 49 + 33 * Math.cos(angle(t)), 115, 35) }),
  30,
  cycle,
);
upper(
  "goalpost-rotations",
  "Rotations en chandelier",
  "Goalpost rotations",
  "rear-delts",
  "Coudes à hauteur des épaules, pliés à angle droit.|Raise elbows to shoulder level and bend them 90 degrees.",
  "Pivote les avant-bras vers le haut sans bouger les coudes.|Rotate forearms up, keeping elbows still.",
  (d) => standing({ arms: arm(87, 84, 90, 90 * d) }),
  38,
);
upper(
  "standing-w-press",
  "Développé en W à vide",
  "Standing W press",
  "upper-back",
  tall,
  "Pars en W puis tends les bras en Y, côtes basses.|Start in a W and press up into a Y, ribs down.",
  (d) => standing({ arms: arm(47 + 105 * d, 74, 108 - 100 * d, 79) }),
  165,
);
upper(
  "scapular-reaches",
  "Protraction debout bras tendus",
  "Standing scapular reaches",
  "chest",
  "Tends les bras devant toi.|Extend your arms in front.",
  "Avance les mains en écartant les omoplates, coudes fixes.|Spread shoulder blades to reach forward, elbows still.",
  (d) => standing({ arms: arm(82 + 26 * d), reach: -24 + 56 * d, spine: [-2 + 6 * d, -8 + 20 * d], neck: [1, 1] }),
  72,
);
upper(
  "straight-arm-pulldown-unloaded",
  "Tirage à vide bras tendus",
  "Unloaded straight-arm pulldown",
  "lats",
  "Bras en haut, buste légèrement incliné.|Arms overhead, torso slightly inclined.",
  "Ramène les bras près des hanches, dos long.|Sweep arms to your hips with a long spine.",
  (d) => standing({ lean: 22, bend: 24, arms: arm(155 - 160 * d, 12) }),
  70,
);
upper(
  "hinged-reverse-fly",
  "Oiseau à vide",
  "Unloaded reverse fly",
  "rear-delts",
  "Recule les hanches, dos plat.|Hinge back with a flat back.",
  "Ouvre les bras en T, rapproche les omoplates.|Open arms into a T and draw shoulder blades together.",
  (d) => standing({ lean: 72, bend: 35, arms: arm(76 + 14 * d, 86 * d, 14), reach: 5 - 15 * d }),
  135,
);
upper(
  "hinged-row-unloaded",
  "Rowing à vide",
  "Unloaded bent-over row",
  "upper-back",
  "Incline le buste, bras relâchés.|Hinge forward and let arms hang.",
  "Tire les coudes vers les hanches sans redresser le dos.|Pull elbows toward hips without lifting the torso.",
  (d) => standing({ lean: 60, bend: 30, arms: arm(60 - 85 * d, 4, 8 + 80 * d), reach: 6 - 15 * d }),
  65,
);
upper(
  "forearm-turns",
  "Pronation et supination à vide",
  "Forearm turns",
  "forearms",
  "Coudes pliés contre les flancs.|Bend elbows at your sides.",
  "Tourne les paumes du sol vers le ciel.|Turn palms from face down to face up.",
  (d) => standing({ arms: arm(8, 68, 88, 0, 180 * d) }),
  35,
  { view: { az: 35, y: 1.2, h: 1.1 } },
);
upper(
  "elbow-flexion-unloaded",
  "Flexions de coudes à vide",
  "Unloaded elbow bends",
  "biceps",
  tall,
  "Ramène les paumes aux épaules sans avancer les coudes.|Bring palms toward shoulders without moving elbows forward.",
  (d) => standing({ arms: arm(10, 72, 8 + 127 * d, 0, 10) }),
  56,
);
upper(
  "standing-side-bends",
  "Inclinaisons latérales alternées",
  "Alternating side bends",
  "obliques",
  tall,
  "Incline le buste de chaque côté sans tourner.|Bend to either side without twisting.",
  (d) => standing({ side: 38 * d - 19, arms: arm(22, 85) }),
  15,
);
upper(
  "standing-diagonal-chops",
  "Diagonales debout à vide",
  "Standing diagonal chops",
  "obliques",
  tall,
  "Va de la hanche droite vers le haut à gauche. Inverse à mi-temps.|Sweep from right hip to high left. Reverse halfway.",
  (d) => standing({ twist: 68 * d - 34, bend: 34 - 29 * d, arms: arm(36 + 99 * d, -9) }),
);
const four = "À quatre pattes, mains sous les épaules.|Start on all fours, hands under shoulders.";
upper(
  "quadruped-wrist-rocks",
  "Bascule sur les poignets",
  "Quadruped wrist rocks",
  "forearms",
  four,
  "Avance les épaules en gardant les paumes au sol.|Shift shoulders forward with palms planted.",
  (d) => { // the thighs turn around fixed knees, the straight arms around fixed hands
    const back = 13.4 - 22.1 * d, lean = 80.6 + 1.6 * d;
    return onAllFours({ pelvis: [0, .073 + .43 * Math.cos(back * Math.PI / 180), -.40 + .165 * d], lean, reach: 4, legs: { hip: [lean + back, 3, 0], knee: 90 + back, ankle: 60 }, arms: flat(.19, .225) });
  },
  85,
);
upper(
  "quadruped-scapular-push-up",
  "Pompe scapulaire à quatre pattes",
  "Quadruped scapular push-up",
  "chest",
  four,
  "Repousse le sol entre les épaules, bras longs.|Push the floor away through your shoulders, arms long.",
  (d) => onAllFours({ lean: 85 - 4 * d, reach: -12 + 25 * d }),
  72,
);
upper(
  "quadruped-thoracic-rotation",
  "Rotation thoracique à quatre pattes",
  "Quadruped thoracic rotation",
  "obliques",
  four,
  "Ouvre le bras gauche vers le plafond. Change à mi-temps.|Open left arm toward the ceiling. Switch halfway.",
  (d) => onAllFours({ twist: 48 * d, arms: { l: arm(90, 48 + 76 * d), r: flat(.19, .27) } }),
  35,
);

const lower = family("warmup-lower");
const shift = "En appui à droite, change de côté après 20 s.|Balance on the right leg. Switch sides after 20 seconds.";
const split = "Pied gauche devant, change après 20 s.|Left foot forward. Switch after 20 seconds.";
const balanceArms = arm(48, 80);
function march(t: number, tip = 0, wide = 0): Pose {
  const s = Math.sin(angle(t));
  const step = (u: number) =>
    foot(.09 + wide, 6, -.045 + .08 * u, { foot: [.09 + wide, .14 * u + (tip < 0 ? .034 : 0), -.045 + .08 * u], tip });
  return standing({
    pelvis: [-(.075 + wide) * s, 0, 0],
    bend: 12,
    balance: .002 + tip * .003,
    legs: { l: step(Math.max(0, s)), r: step(Math.max(0, -s)) },
    arms: { l: arm(8 - 24 * s, 8, 66), r: arm(8 + 24 * s, 8, 66) },
  });
}
lower(
  "march-in-place",
  "Marche sur place",
  "March in place",
  "quads",
  tall,
  "Monte un genou puis l’autre, bras opposé en avant.|Lift alternate knees and swing the opposite arm forward.",
  (_, t) => march(t),
  52,
  { ...cycle, seconds: 1.55 },
);
lower(
  "wide-march",
  "Marche sur place pieds écartés",
  "Wide march",
  "abductors",
  "Écarte les pieds au-delà des épaules.|Start wider than shoulder width.",
  "Transfère ton poids puis décolle le pied opposé.|Shift your weight and lift the opposite foot.",
  (_, t) => march(t, 0, .13),
  12,
  cycle,
);
lower(
  "toe-march",
  "Marche sur demi-pointes",
  "Tiptoe march",
  "calves",
  "Monte sur les pointes.|Rise onto the balls of your feet.",
  "Marche sur place en gardant les talons levés.|March in place with heels raised.",
  (_, t) => march(t, 24),
  70,
  cycle,
);
lower(
  "heel-march",
  "Marche sur les talons",
  "Heel march",
  "shins",
  "Relève les pointes de pieds.|Lift your toes.",
  "Alterne les pas sur les talons, genoux souples.|Alternate heel steps with soft knees.",
  (_, t) => march(t, -13),
  70,
  cycle,
);
const single = (hip: number, knee: number, abduction = 4, ankle = 0, rotation = 0): Pose =>
  standing({
    pelvis: [-.10, 0, 0],
    bend: 13,
    lean: 0,
    legs: { l: { hip: [hip, abduction, rotation], knee, ankle }, r: foot(.1) },
    arms: balanceArms,
  });
lower(
  "gate-opener",
  "Ouverture de hanche debout",
  "Standing gate opener",
  "abductors",
  shift,
  "Monte le genou puis ouvre-le de côté.|Lift your knee, then open it to the side.",
  (d) => single(28 + 46 * Math.min(1, d * 2), 52 + 36 * d, 5 + 42 * d * d, 7, 32 * d),
  20,
);
lower(
  "standing-knee-extension",
  "Extension du genou debout",
  "Standing knee extension",
  "quads",
  shift,
  "Garde la cuisse levée et déplie le genou.|Keep thigh raised and straighten your knee.",
  (d) => single(55, 88 - 76 * d),
  67,
);
lower(
  "standing-ankle-pumps",
  "Flexions de cheville debout",
  "Standing ankle pumps",
  "shins",
  shift,
  "Jambe devant toi, pointe puis relève le pied.|Hold leg forward, point the foot then pull toes up.",
  (d) => single(28, 12, 4, 32 - 48 * d),
  80,
  { view: { az: 80, y: .53, h: 1.18 } },
);
lower(
  "standing-knee-to-elbow",
  "Genou au coude opposé debout",
  "Standing cross-body knee drive",
  "obliques",
  shift,
  "Monte le genou gauche vers le coude droit en tournant le buste.|Lift left knee toward right elbow as you rotate.",
  (d) => ({ ...single(24 + 73 * d, 45 + 50 * d), twist: 38 * d, lean: 12 * d, arms: arm(53, 50, 128, 45) }),
  30,
);
lower(
  "bodyweight-good-morning",
  "Good morning sans charge",
  "Bodyweight good morning",
  "hamstrings",
  tall,
  "Recule les hanches, dos long et genoux légèrement pliés.|Send hips back with a long spine and slightly bent knees.",
  (d) => standing({ lean: 3 + 62 * d, bend: 8 + 17 * d, arms: arm(34, 24, 124) }),
  76,
);
lower(
  "kickstand-hinge",
  "Bascule de hanches en appui décalé",
  "Kickstand hip hinge",
  "hamstrings",
  split,
  "Garde le poids devant et recule les fesses, dos plat.|Load the front leg and hinge back with a flat back.",
  (d) =>
    standing({
      legs: { l: foot(.1, 5, 0), r: foot(.1, 6, -.27, { tip: 30 }) },
      balance: .01,
      bend: 12 + 20 * d,
      lean: 3 + 58 * d,
      arms: arm(9 + 54 * d, 10),
    }),
  62,
);
lower(
  "ankle-rocks",
  "Mobilisation de cheville en fente",
  "Split stance ankle rocks",
  "calves",
  split,
  "Avance le genou au-dessus des orteils, talon avant au sol.|Guide knee over toes with front heel grounded.",
  (d) => ({
    pelvis: [0, .81 - .12 * d, -.12 + .19 * d],
    lean: 8,
    legs: { l: foot(.1, 0, .12), r: foot(.1, 5, -.4, { tip: 24 + 20 * d }) },
    arms: arm(28, 25, 90),
  }),
  84,
);
lower(
  "split-squat-twist",
  "Fente statique avec rotation",
  "Split squat with rotation",
  "glutes",
  split,
  "Descends et tourne le buste vers la jambe avant.|Lower and rotate toward the front leg.",
  (d) => ({
    pelvis: [0, .87 - .30 * d, -.1],
    lean: 7,
    twist: 45 * d,
    legs: { l: foot(.11, 5, .22), r: foot(.11, 5, -.53, { tip: 35 + 23 * d }) },
    arms: arm(90, -8),
  }),
  22,
);
lower(
  "split-squat-reach",
  "Fente avec bras au ciel",
  "Split squat with overhead reach",
  "quads",
  split,
  "Fléchis les deux genoux en levant les bras, côtes basses.|Bend both knees and reach overhead, ribs down.",
  (d) => ({
    pelvis: [0, .87 - .30 * d, -.1],
    lean: 4,
    legs: { l: foot(.11, 5, .22), r: foot(.11, 5, -.53, { tip: 35 + 23 * d }) },
    arms: arm(18 + 147 * d, 25),
  }),
  60,
);
const squat = (d: number, arms: Arm, width = .18) =>
  standing({ bend: 8 + 100 * d, lean: 3 + 28 * d, legs: foot(width, 20), arms });
lower(
  "squat-overhead-reach",
  "Squat avec bras au ciel",
  "Squat with overhead reach",
  "quads",
  tall,
  "Descends entre les genoux en levant les bras.|Sit between your knees while reaching overhead.",
  (d) => squat(d, arm(15 + 148 * d, 24)),
  58,
  { up: false },
);
lower(
  "sumo-squat-unloaded",
  "Squat sumo sans charge",
  "Bodyweight sumo squat",
  "adductors",
  "Pieds bien écartés, pointes ouvertes.|Take a wide stance with toes out.",
  "Descends à la verticale, genoux dans la ligne des pieds.|Sink straight down with knees tracking toes.",
  (d) => ({ ...squat(d, arm(34, 25, 124)), lean: 4 + 16 * d, legs: foot(.31, 36) }),
  20,
  { up: false },
);
lower(
  "deep-squat-shifts",
  "Transferts en squat profond",
  "Deep squat weight shifts",
  "adductors",
  "Accroupis-toi, pieds écartés.|Settle into a wide deep squat.",
  "Déplace doucement le bassin de gauche à droite, pieds à plat.|Shift hips gently side to side, feet flat.",
  (d) => ({ pelvis: [.24 * d - .12, .47, -.23], lean: 32, legs: foot(.30, 32), arms: arm(116) }),
  14,
);
lower(
  "squat-calf-raise",
  "Squat puis montée sur pointes",
  "Squat to calf raise",
  "calves",
  "Pars en demi-squat.|Start in a half squat.",
  "Redresse-toi puis monte sur les pointes.|Stand up and rise onto your toes.",
  (d) => ({
    ...squat(.76 * Math.max(0, 1 - 1.4 * d), arm(95 - 80 * d, 15)),
    legs: foot(.16, 12, -.045, { tip: 32 * Math.max(0, (d - .7) / .3) }),
    balance: .1 * d * d,
  }),
  70,
);
lower(
  "pogo-hops",
  "Petits rebonds sur place",
  "Low pogo hops",
  "calves",
  tall,
  "Rebondis de quelques centimètres avec les chevilles, atterris en douceur.|Spring a few centimetres from the ankles and land softly.",
  (_, t) => {
    const u = Math.sin(angle(t)), flight = Math.max(0, u);
    return {
      pelvis: [0, .94 + .105 * flight + .05 * Math.min(u, 0), .02],
      lean: 3,
      legs: foot(.11, 5, -.045, { foot: [.11, .052 * flight, -.045], tip: 24 * flight }),
      arms: arm(12, 30, 80),
    };
  },
  67,
  { ...cycle, seconds: .7 },
);
