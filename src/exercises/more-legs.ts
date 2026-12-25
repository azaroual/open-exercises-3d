import { bridge, footPlate, gripBars, grips, guard, kneeMachine, onRail, pad, type Rail, rod, sled } from "./leg-kit.ts";
import { calves } from "./calves.ts";
import type { Exercise, Leg, Pose } from "../types.ts";
import { along, byChest, flat, foot, hang, prone, seated } from "../postures.ts";
import { back, box, goblet, jump, lateral, lunge, pull, squat, step, unilateral } from "./leg-kit.ts";

function setup(e: Exercise, fr: string, en: string): Exercise {
  return { ...e, steps: { fr: [fr, ...e.steps.fr.slice(1)], en: [en, ...e.steps.en.slice(1)] } };
}

function withArms(base: Exercise, arms: Pose["arms"]): Exercise {
  return { ...base, pose: (d, t) => ({ ...base.pose!(d, t), arms }) };
}

function guided(base: Exercise, shift: number): Exercise {
  return { ...base, pose: (d, t) => ({ ...base.pose!(d, t), pelvis: [0, 0, -shift * d] }) };
}

const smithFront = withArms(
  squat("smith-front-squat", "Squat avant à la Smith", "Smith front squat", "smith"),
  byChest([.345, .28, .075], [0, 1, 0], [.15, .12, 1]),
);
const offset = lunge("dumbbell-contralateral-lunge", "Fente avant avec haltère opposé", "Contralateral dumbbell lunge", "dumbbell");
const stiff = pull("band-stiff-leg-deadlift", "Soulevé de terre jambes tendues avec élastique", "Band stiff-leg deadlift", "band", [], 9, 70);
const one = unilateral("barbell-single-leg-deadlift", "Soulevé de terre unilatéral à la barre", "Single-leg barbell deadlift", "barbell");

export const list: Exercise[] = [
  setup(
    guided(squat("smith-sumo-squat", "Squat sumo à la Smith", "Smith sumo squat", "smith", [], .30), .28),
    "Place la barre sur tes trapèzes et écarte les pieds, pointes ouvertes.",
    "Set the bar across your traps and take a wide stance with toes out.",
  ),
  setup(
    { ...squat("smith-box-squat", "Squat sur banc à la Smith", "Smith box squat", "smith", [], .18, true), props: [back, { type: "smith" }, box(.383, -.37)] },
    "Place un banc stable derrière toi, barre sur les trapèzes.",
    "Set a stable bench behind you with the bar across your traps.",
  ),
  setup(guided(smithFront, .22), "Pose la barre sur le devant des épaules et monte les coudes.", "Rest the bar across your front delts and lift your elbows."),
  lunge("barbell-split-squat", "Fente statique à la barre", "Barbell split squat", "barbell"),
  setup(
    { ...offset, props: [{ type: "dumbbells", side: "r" }] },
    "Haltère à droite, avance le pied gauche.",
    "Hold the weight in your right hand and step forward with your left foot.",
  ),
  setup(
    {
      ...withArms(unilateral("dumbbell-pistol-squat", "Squat pistolet avec haltère", "Dumbbell pistol squat", "dumbbell"), goblet),
      props: [{ type: "dumbbell", hold: "goblet" }],
    },
    "Tiens un haltère contre la poitrine et tends une jambe devant toi.",
    "Cup a dumbbell at your chest and extend one leg in front.",
  ),
  pull("smith-deadlift", "Soulevé de terre à la Smith", "Smith deadlift", "smith", [], 90, 63),
  setup(
    { ...stiff, a: { ...stiff.a!, arms: along(.26, .021, 90) }, b: { ...stiff.b!, arms: along(.26, .021, 90) } },
    "Bloque le milieu de la bande sous tes pieds et tiens les extrémités, genoux souples.",
    "Stand on the middle of the band and hold both ends with soft knees.",
  ),
  setup(
    {
      ...one,
      pose: (d, t) => {
        const p = one.pose!(d, t);
        return { ...p, arms: { shoulder: [18 + 54 * d, 0, 0], elbow: 5, grip: 180, bar: "x" } };
      },
      props: [{ type: "barbell", plates: "small" }],
    },
    "Tiens une barre légère devant les cuisses, en appui sur une jambe.",
    "Stand on one leg with a light bar in front of your thighs.",
  ),
];

function singleCalf(source: string, id: string, fr: string, en: string, cueFr: string, cueEn: string): Exercise {
  const base = calves.find((e) => e.id === source)!;
  const pose = (p: Pose): Pose => ({
    ...p,
    pelvis: [.05, 0, p.pelvis![2]],
    legs: { l: "l" in p.legs ? p.legs.l : p.legs, r: { hip: [p.lean === 65 ? 62 : 2, 8, 0], knee: 56 } },
  });
  return setup({ ...base, id, fr, en, also: [], a: pose(base.a!), b: pose(base.b!), view: { az: 52 } }, cueFr, cueEn);
}
const seatedDB = calves.find((e) => e.id === "dumbbell-seated-one-leg-calf-raise")!;
function twoLegs(p: Pose): Pose {
  return { ...p, legs: "l" in p.legs ? p.legs.l : p.legs };
}
const singleBand = singleCalf(
  "band-calf-raise",
  "band-single-leg-calf-raise",
  "Mollet unilatéral avec élastique",
  "Single-leg band calf raise",
  "Coince la bande sous le pied gauche et tiens-la à gauche.",
  "Pin the band under your left foot and hold it with your left hand.",
);
const cableCalf = calves.find((e) => e.id === "dumbbell-standing-calf-raise")!;
list.push(
  singleCalf(
    "dumbbell-standing-calf-raise",
    "dumbbell-single-leg-calf-raise",
    "Mollet debout sur un pied avec haltères",
    "Single-leg dumbbell calf raise",
    "Haltères le long du corps, décolle un pied.",
    "Hold the dumbbells at your sides and lift one foot.",
  ),
  singleCalf(
    "smith-calf-raise",
    "smith-single-leg-calf-raise",
    "Mollet sur un pied à la Smith",
    "Single-leg Smith calf raise",
    "Barre sur les trapèzes, plie la jambe libre derrière toi.",
    "Rest the bar across your traps and bend the free leg behind you.",
  ),
  singleCalf(
    "donkey-calf-raise",
    "single-leg-donkey-calf-raise",
    "Mollet sur un pied buste penché",
    "Single-leg donkey calf raise",
    "Pose les mains à plat sur le support et décolle un pied.",
    "Brace both hands on the support and lift one foot.",
  ),
  { ...singleBand, props: [{ type: "band", from: "feet", side: "l" }] },
  {
    ...seatedDB,
    id: "dumbbell-seated-calf-raise",
    fr: "Mollets assis avec deux haltères",
    en: "Seated dumbbell calf raise",
    a: twoLegs(seatedDB.a!),
    b: twoLegs(seatedDB.b!),
    props: [seatedDB.props![0], { type: "dumbbells" }],
  },
  setup(
    {
      ...cableCalf,
      id: "cable-calf-raise",
      fr: "Mollets debout aux poulies basses",
      en: "Standing cable calf raise",
      gear: ["cable"],
      also: [],
      view: { az: 35 },
      props: [{ type: "cable", grip: "handle", from: [.65, .12, .15] }],
    },
    "Tiens les poignées des poulies basses de chaque côté, bras tendus.",
    "Hold a low pulley handle at each side with straight arms.",
  ),
  {
    ...singleCalf(
      "single-leg-calf-raise",
      "cable-single-leg-calf-raise",
      "Mollet sur un pied à la poulie basse",
      "Single-leg cable calf raise",
      "Tiens la poignée gauche et décolle le pied droit.",
      "Take the left handle and lift your right foot.",
    ),
    gear: ["cable"],
    props: [{ type: "cable", grip: "handle", side: "l", from: [.65, .12, .15] }],
  },
);

function incline(id: string, fr: string, en: string, w: number, single = false, calf = false): Exercise {
  const base = calf ? calves.find((e) => e.id === "leg-press-calf-raise")! : sled(id, fr, en, w, false, single);
  const rail: Rail = { push: 135, sole: calf ? 135 : 112, lean: -60, from: [0, 1.21, .84], w };
  const pose = (d: number): Pose => {
    const p = onRail(rail, calf ? 10 : 12 + 88 * d);
    if (calf && "hip" in p.legs) {
      const a = 29 * d * Math.PI / 180, travel = (.118 * Math.sin(a) + .073 * (Math.cos(a) - 1)) * Math.SQRT1_2;
      p.legs.ankle = 29 * d - 5;
      p.pelvis[1] -= travel;
      p.pelvis[2] -= travel;
    }
    return { ...p, neck: [10, 9], arms: grips, legs: single ? { l: p.legs, r: { hip: [47, 1, 0], knee: 104 } } : p.legs };
  };
  const plate = footPlate(rail, calf ? [.63, .18, .06] : [.73, .54, .06]);
  if (calf && plate.type === "pad") {
    plate.pos[1] += .08;
    plate.pos[2] -= .08;
  }
  return {
    ...base,
    id,
    fr,
    en,
    also: [],
    pose,
    view: { az: calf ? 89 : 80, el: 9, y: .9, h: 2.05 },
    props: [
      pad([.46, .08, .36], [0, .8, .03], "pelvis", 15),
      pad([.44, .72, .08], [0, 1.19, -.18], "pelvis"),
      ...gripBars(),
      plate,
      ...[-.29, .29].flatMap(
        (x) => [
          ...(calf ? [rod([x, 1.1, 1.1], [x, 1.39, .83])] : []),
          rod([x, .07, .07], [x, 1.1, 1.1]),
          rod([x, 0, 1.1], [x, 1.1, 1.1]),
          rod([x, .03, .07], [x, .03, 1.1]),
        ],
      ),
    ],
  };
}
list.push(
  incline("incline-leg-press", "Presse à cuisses à 45°", "45-degree leg press", .16),
  incline("incline-leg-press-wide", "Presse à 45° pieds larges", "Wide 45-degree leg press", .245),
  incline("incline-leg-press-single", "Presse à 45° sur une jambe", "Single-leg 45-degree press", .12, true),
  incline("incline-calf-press", "Mollets à la presse inclinée", "Incline calf press", .13, false, true),
  incline("incline-single-leg-calf-press", "Mollet unilatéral à la presse inclinée", "Single-leg incline calf press", .12, true, true),
);

const curl = kneeMachine("lying-alternating-leg-curl", "Flexion alternée couchée", "Alternating lying leg curl", []);
const march = bridge("glute-bridge-march", "Pont fessier avec marche", "Glute bridge march", "bodyweight");
const extension = kneeMachine("band-leg-extension", "Extension de jambe avec élastique", "Band leg extension", [], true);
const reach = squat("squat-to-overhead-reach", "Squat puis bras au ciel", "Squat to overhead reach", "bodyweight");
list.push(
  {
    ...curl,
    tempo: "alt",
    pose: (d, t) => {
      const p = curl.pose!(d, t);
      return { ...p, legs: { l: p.legs as Leg, r: curl.pose!(0, t).legs as Leg } };
    },
    steps: {
      fr: [
        "Installe-toi à plat ventre, chevilles sous les coussins.",
        "Ramène un talon vers la fesse.",
        "Redescends lentement et change de jambe.",
        "À éviter : décoller les hanches.",
      ],
      en: ["Lie face down with your ankles under the pads.", "Curl one heel toward your glutes.", "Lower slowly and switch legs.", "Avoid: lifting your hips."],
    },
  },
  {
    ...march,
    tempo: "alt",
    pose: (d, t) => {
      const p = march.pose!(1, t);
      return { ...p, legs: { l: foot(.135, 7, .64, { foot: [.135, .34 * d, .64 - .035 * d] }), r: p.legs as Leg } };
    },
    steps: {
      fr: [
        "Monte en pont, pieds à plat et bassin horizontal.",
        "Soulève un genou sans laisser tomber la hanche.",
        "Repose le pied et alterne.",
        "À éviter : cambrer le dos.",
      ],
      en: [
        "Lift into a bridge with both feet flat and hips level.",
        "Raise one knee without dropping the hip.",
        "Set the foot down and alternate.",
        "Avoid: arching your back.",
      ],
    },
  },
  {
    ...extension,
    gear: ["band", "box"],
    props: [box(.556, .03, .43), { type: "band", from: "feet", to: "ankles" }],
    pose: (d, t) => ({ ...extension.pose!(d, t), lean: -14, arms: guard }),
    steps: {
      fr: [
        "Assieds-toi sur un banc haut, bande autour des chevilles.",
        "Tends une jambe en gardant l’autre immobile.",
        "Reviens en freinant la bande.",
        "À éviter : balancer le buste.",
      ],
      en: [
        "Sit on a high bench with a band around your ankles.",
        "Extend one knee while holding the other leg still.",
        "Control the band on the way back.",
        "Avoid: rocking your torso.",
      ],
    },
  },
  {
    ...reach,
    pose: (d, t) => ({ ...reach.pose!(d, t), arms: { shoulder: [170 - 58 * d, 15, 0], elbow: 6, grip: 90, open: true } }),
    view: { h: 2.5, y: 1.12, az: 48 },
    steps: {
      fr: [
        "Pars debout, bras vers le plafond.",
        "Descends en squat en amenant les bras devant toi.",
        "Pousse dans les pieds et tends les bras au-dessus de toi.",
        "À éviter : creuser les reins en haut.",
      ],
      en: [
        "Stand tall with both arms overhead.",
        "Sit into a squat while reaching forward.",
        "Push through your feet and reach overhead as you rise.",
        "Avoid: flaring your ribs at the top.",
      ],
    },
  },
);

function rotation(lying: boolean): Exercise {
  return {
    id: lying ? "band-prone-hip-rotation" : "band-seated-hip-rotation",
    fr: lying ? "Rotation interne de hanche sur le ventre avec élastique" : "Rotation interne de hanche assise avec élastique",
    en: lying ? "Prone band hip internal rotation" : "Seated band hip internal rotation",
    area: "glutes",
    gear: lying ? ["band"] : ["band", "box"],
    main: ["abductors"],
    help: ["glutes"],
    props: [lying ? { type: "mat" } : box(.556, .03, .43), { type: "band", from: "feet", to: "ankles" }],
    pose: (d) => {
      const legs: Leg = { hip: [lying ? 0 : 90, 4, -25 * d], knee: 90, ankle: 10 };
      return lying ? prone(.015, { neck: [-12, -12], legs, arms: flat(.25, .68, .012, [1, 0, .1]) }) : seated(.556, { legs, arms: guard });
    },
    view: { az: lying ? 145 : 22, el: 17 },
    steps: {
      fr: [
        lying ? "Sur le ventre, genoux à angle droit, bande aux chevilles." : "Assieds-toi sur un banc haut, bande aux chevilles.",
        "Écarte les pieds sans déplacer tes genoux.",
        "Ramène-les doucement en gardant la bande tendue.",
        "À éviter : tourner le bassin.",
      ],
      en: [
        lying ? "Lie face down with knees bent to 90 degrees and a band around your ankles." : "Sit on a high bench with a band around your ankles.",
        "Spread your feet while keeping your knees still.",
        "Bring the feet back slowly under tension.",
        "Avoid: rotating your pelvis.",
      ],
    },
  };
}
function bandSplit(single: boolean): Exercise {
  const base = lunge(
    single ? "band-one-arm-split-squat" : "band-split-squat",
    single ? "Fente statique avec élastique à une main" : "Fente statique avec élastique",
    single ? "Single-arm band split squat" : "Band split squat",
    "band",
  );
  const arm = byChest([.34, .16, .17], [-1, 0, 0], [.5, -1, 0], "z");
  return setup(
    {
      ...withArms(base, single ? { l: arm, r: hang() } : arm),
      props: [
        { type: "rod", from: "footL", to: "handL", r: .007, band: true },
        ...(single ? [] : [{ type: "rod" as const, from: "footL", to: "handR", r: .007, band: true }]),
      ],
    },
    single ? "Pied gauche devant sur la bande, tiens-la à gauche." : "Passe la bande sous le pied avant et tiens les bouts aux épaules.",
    single
      ? "Stand on the band with your left foot forward and hold it in your left hand."
      : "Pin the band under your front foot and hold the ends at shoulder height.",
  );
}
const loop = { type: "rod" as const, from: "shinL", to: "shinR", band: true, r: .011 };
const bandBridge = bridge("band-glute-bridge", "Pont fessier avec mini-bande", "Mini-band glute bridge", "band");
list.push(
  rotation(false),
  rotation(true),
  bandSplit(false),
  bandSplit(true),
  setup(
    { ...bandBridge, props: [{ type: "mat" }, loop] },
    "Passe la bande autour des genoux et garde-les écartés, pieds à plat.",
    "Loop a band around your knees and press outward with both feet flat.",
  ),
  {
    id: "band-seated-hip-abduction",
    fr: "Abduction assise avec élastique",
    en: "Seated band hip abduction",
    area: "glutes",
    gear: ["band", "box"],
    main: ["abductors"],
    help: ["glutes"],
    props: [box(.42, 0, .4), loop],
    view: { az: 24, el: 18 },
    pose: (d) => seated(.42, { legs: foot(.16, 8, .40, { knee: [.15 + 1.6 * d, 1, 1] }), arms: guard }),
    steps: {
      fr: [
        "Assieds-toi, bande autour des genoux, pieds à plat.",
        "Ouvre les genoux contre la bande.",
        "Reviens lentement sans relâcher la tension.",
        "À éviter : basculer le buste.",
      ],
      en: [
        "Sit with a band around your knees and feet flat.",
        "Press the knees apart against the band.",
        "Return slowly under tension.",
        "Avoid: rocking back.",
      ],
    },
  },
  setup(
    {
      ...withArms(lateral(false), goblet),
      id: "dumbbell-cossack-squat",
      fr: "Squat cosaque avec haltère",
      en: "Dumbbell Cossack squat",
      gear: ["dumbbell"],
      also: [],
      props: [{ type: "dumbbell", hold: "goblet" }],
    },
    "Écarte largement les pieds, haltère contre la poitrine.",
    "Take a wide stance and cup the dumbbell at chest height.",
  ),
);

function lowBar(smith: boolean): Exercise {
  const base = squat(
    smith ? "smith-low-bar-squat" : "barbell-low-bar-squat",
    smith ? "Squat barre basse à la Smith" : "Squat barre basse",
    smith ? "Smith low-bar squat" : "Low-bar squat",
    smith ? "smith" : "barbell",
  );
  return setup(
    {
      ...base,
      props: smith ? [{ type: "barbell" }, { type: "smith" }] : [{ type: "barbell" }],
      pose: (d, t) => ({ ...base.pose!(d, t), lean: 8 + 36 * d, reach: -11, arms: byChest([.41, .2, -.12], [0, -.3, 1], [.3, -1, -.7]) }),
    },
    "Pose la barre sur l’arrière des épaules et serre les omoplates.",
    "Rest the bar across your rear delts and draw the shoulder blades together.",
  );
}
const plyo = jump(true);
const bandStep = step("band-step-up", "Montée sur marche avec élastique", "Band step-up", "band");
const morning = pull("smith-good-morning", "Good morning à la Smith", "Smith good morning", "barbell", [], 29, 53);
const twist = list.find((e) => e.id === "squat-to-overhead-reach")!;
const curtsy = lunge("curtsy-lunge", "Fente croisée arrière", "Curtsy lunge", "bodyweight");
list.push(
  lowBar(false),
  lowBar(true),
  {
    ...setup(
      squat("barbell-speed-squat", "Squat dynamique à la barre", "Barbell speed squat", "barbell"),
      "Choisis une barre légère et garde les pieds bien ancrés.",
      "Use a light bar and keep both feet planted.",
    ),
    tempo: "fast",
    load: 18,
  },
  setup(
    {
      ...plyo,
      id: "dumbbell-jump-squat",
      fr: "Squat sauté avec haltères",
      en: "Dumbbell jump squat",
      gear: ["dumbbell"],
      props: [{ type: "dumbbells" }],
      pose: (d, t) => {
        const p = plyo.pose!(d, t);
        return { ...p, arms: hang(90, { shoulder: [p.lean! + 10, 35, 0], elbow: 4 }) };
      },
    },
    "Tiens deux haltères légers le long du corps.",
    "Hold two light dumbbells at your sides.",
  ),
  setup(
    {
      ...withArms(bandStep, byChest([.34, .16, .17], [-1, 0, 0], [.5, -1, 0], "z")),
      props: [bandStep.props![0], { type: "rod", from: "footL", to: "handL", r: .008, band: true }, {
        type: "rod",
        from: "footL",
        to: "handR",
        r: .008,
        band: true,
      }],
    },
    "Bloque la bande sous le pied sur la marche et tiens les bouts aux épaules.",
    "Trap the band under the foot on the step and hold both ends by your shoulders.",
  ),
  { ...morning, gear: ["smith"], props: [back, { type: "smith" }] },
  {
    ...twist,
    id: "squat-twist-reach",
    fr: "Squat avec rotation et bras levés",
    en: "Squat with rotating reach",
    tempo: "cycle",
    seconds: 7,
    up: true,
    pose: (_, t) => {
      const a = Math.sin(2 * Math.PI * t);
      return { ...twist.pose!(1 - a * a, t), twist: 30 * a * a * a };
    },
    steps: {
      fr: [
        "Pars en squat, bras devant toi.",
        "Redresse-toi en levant les bras et tourne le buste à gauche.",
        "Reviens au centre et descends avant de changer de côté.",
        "À éviter : tourner les genoux.",
      ],
      en: [
        "Start in a squat with your arms forward.",
        "Stand and reach overhead while turning your chest left.",
        "Face forward as you squat again, then switch sides.",
        "Avoid: twisting your knees.",
      ],
    },
  },
  setup(
    {
      ...curtsy,
      view: { az: 20 },
      pose: (d) => {
        const s = Math.min(1, d * 2), down = Math.max(0, 2 * d - 1);
        return {
          pelvis: [.06 * s, .94 - .08 * s - .27 * down, -.03 - .17 * s],
          lean: 6 + 9 * down,
          arms: guard,
          legs: {
            l: foot(.12, 6),
            r: foot(.1 - .32 * s, 4, -.045, { tip: 52 * s + 12 * down, foot: [.1 - .32 * s, .1 * Math.sin(Math.PI * s), -.045 - .61 * s] }),
          },
        };
      },
    },
    "Croise le pied droit derrière le gauche en reculant.",
    "Step your right foot back and across behind your left.",
  ),
);

function hackCalf(single: boolean): Exercise {
  const base = sled("", "", "", .13, true);
  const rail: Rail = { push: 38, sole: 38, lean: -38, from: [0, .30, .50], w: .13 };
  const plate = footPlate(rail, [.66, .19, .055]);
  if (plate.type === "pad") {
    plate.pos[1] += .064;
    plate.pos[2] += .082;
  }
  return setup(
    {
      ...calves.find((e) => e.id === "leg-press-calf-raise")!,
      id: single ? "hack-single-leg-calf-raise" : "hack-calf-raise",
      fr: single ? "Mollet unilatéral au hack squat" : "Mollets au hack squat",
      en: single ? "Single-leg hack calf raise" : "Hack calf raise",
      also: [],
      props: [base.props![0], plate, ...base.props!.slice(2)],
      pose: (d, t) => {
        const p = onRail(rail, 10);
        const a = 28 * d * Math.PI / 180, travel = .118 * Math.sin(a) + .073 * (Math.cos(a) - 1);
        p.pelvis[1] += travel * Math.cos(38 * Math.PI / 180);
        p.pelvis[2] -= travel * Math.sin(38 * Math.PI / 180);
        if ("hip" in p.legs) p.legs.ankle = 28 * d - 5;
        return { ...base.pose!(0, t), ...p, legs: single ? { l: p.legs, r: { hip: [32, 9, 0], knee: 74 } } : p.legs };
      },
      view: { az: 75 },
    },
    single ? "Pose l’avant du pied gauche sur le bord, épaules sous les coussins." : "Place les épaules sous les coussins, avant des pieds sur le bord.",
    single ? "Set your shoulders under the pads and your left forefoot on the edge." : "Brace under the shoulder pads with your forefeet on the edge.",
  );
}
const seatedBar = calves.find((e) => e.id === "barbell-seated-calf-raise")!;
function freeFoot(p: Pose): Pose {
  return { ...p, legs: { l: p.legs as Leg, r: foot(.16, 8, .69) } };
}
const palmUp = (p: Pose): Pose => ({
  ...p,
  arms: { l: { hand: [.15, "hand" in p.arms ? p.arms.hand[1] + .025 : .65, .33], bar: "x", palm: [0, 1, 0], elbow: [.6, 0, -1] }, r: hang() },
});
list.push(
  hackCalf(false),
  hackCalf(true),
  setup(
    {
      ...seatedBar,
      id: "smith-seated-single-leg-calf-raise",
      en: "Single-leg seated Smith calf raise",
      fr: "Mollet assis unilatéral à la Smith",
      gear: ["smith", "box"],
      a: freeFoot(seatedBar.a!),
      b: freeFoot(seatedBar.b!),
      props: [box(.41, -.09, .34), seatedBar.props![1], { type: "smith" }],
    },
    "Pose la barre sur la cuisse gauche, avance le pied droit.",
    "Rest the bar across your left thigh and extend your right foot forward.",
  ),
  setup(
    {
      ...seatedDB,
      id: "dumbbell-seated-supinated-calf-raise",
      fr: "Mollet assis avec haltère en supination",
      en: "Palm-up seated dumbbell calf raise",
      a: palmUp(seatedDB.a!),
      b: palmUp(seatedDB.b!),
    },
    "Cale la main gauche sur la cuisse, haltère dans la paume vers le haut.",
    "Brace the back of your left hand on your thigh with the dumbbell in your palm.",
  ),
);

list.push(
  {
    id: "side-plank-hip-abduction",
    fr: "Planche latérale avec abduction",
    en: "Side plank with hip abduction",
    area: "glutes",
    gear: ["bodyweight"],
    main: ["abductors", "obliques"],
    help: ["abs"],
    view: { az: 12 },
    pose: (d) => ({
      pelvis: [0, .512, 0],
      roll: -64.6,
      legs: { l: { hip: [0, 5 + 33 * d, 0], knee: 3 }, r: { hip: [0, 0, 0], knee: 3 } },
      arms: { r: flat(.51, 0), l: { shoulder: [90, 90, 0], elbow: 4, open: true } },
    }),
    steps: {
      fr: [
        "Place la main droite sous ton épaule et monte en planche latérale.",
        "Lève la jambe gauche tendue.",
        "Rapproche les pieds lentement, puis change de côté.",
        "À éviter : affaisser la hanche.",
      ],
      en: [
        "Set the right hand under your shoulder and lift into a side plank.",
        "Raise the straight left leg.",
        "Lower slowly and switch sides after the set.",
        "Avoid: dropping the hips.",
      ],
    },
  },
  {
    id: "side-lying-hip-adduction",
    fr: "Adduction de hanche sur le côté",
    en: "Side-lying hip adduction",
    area: "legs",
    gear: ["bodyweight"],
    main: ["adductors"],
    view: { az: 18, el: 17 },
    props: [{ type: "mat", turn: 90 }],
    pose: (d) => ({
      pelvis: [0, .178, 0],
      roll: 83,
      neck: [0, 0],
      legs: { l: { hip: [2, -6 - 18 * d, 0], knee: 4, ankle: 10 }, r: { hip: [66, -13, 0], knee: 74, ankle: 12 } },
      arms: { r: { shoulder: [20, 10, 0], elbow: 50, open: true }, l: { shoulder: [172, 28, 0], elbow: 5, grip: 180, open: true } },
    }),
    steps: {
      fr: [
        "Allonge-toi sur le côté gauche, genou droit plié devant toi.",
        "Soulève la jambe du dessous en la gardant longue.",
        "Redescends doucement, puis change de côté.",
        "À éviter : rouler sur le dos.",
      ],
      en: [
        "Lie on your left side with the right knee bent in front.",
        "Lift the straight bottom leg.",
        "Lower with control and repeat on the other side.",
        "Avoid: rolling backward.",
      ],
    },
  },
  {
    id: "wall-sit-march",
    fr: "Chaise avec marche alternée",
    en: "Wall sit march",
    area: "legs",
    gear: ["bodyweight"],
    main: ["quads"],
    help: ["glutes"],
    tempo: "alt",
    view: { az: 50 },
    props: [box(1.7, -.185, .08, 1)],
    pose: (d) => ({ pelvis: [.045 * d, .525, -.02], legs: { l: foot(.14, 6, .42, { foot: [.14, .12 * d, .42] }), r: foot(.14, 6, .42) }, arms: guard }),
    steps: {
      fr: [
        "Glisse le dos contre le mur jusqu’à avoir les cuisses horizontales.",
        "Décolle un pied sans remonter.",
        "Repose-le et change de jambe.",
        "À éviter : basculer le bassin.",
      ],
      en: ["Slide down the wall until your thighs are level.", "Lift one foot without standing up.", "Set it down and alternate.", "Avoid: tilting the hips."],
    },
  },
  {
    id: "ankle-circles",
    fr: "Cercles de cheville",
    en: "Ankle circles",
    area: "calves",
    gear: ["box"],
    main: ["calves", "shins"],
    tempo: "cycle",
    seconds: 3,
    view: { az: 37, el: 8, h: 1.75, y: .74 },
    props: [box(.46, 0, .4)],
    pose: (_, t) =>
      seated(.46, {
        arms: guard,
        legs: {
          l: circleFoot(t),
          r: foot(.15, 7, .41),
        },
      }),
    steps: {
      fr: ["Assieds-toi et soulève un pied.", "Trace un cercle lent avec la pointe.", "Inverse le sens, puis change de pied.", "À éviter : déplacer le genou."],
      en: ["Sit tall and lift one foot.", "Draw a slow circle with your toes.", "Reverse direction and switch feet.", "Avoid: moving the knee."],
    },
  },
  {
    id: "quick-feet",
    fr: "Petits pas rapides sur place",
    en: "Quick feet",
    area: "legs",
    gear: ["bodyweight"],
    main: ["calves", "quads"],
    tempo: "alt",
    seconds: .6,
    view: { az: 38 },
    pose: (d) => ({
      pelvis: [-.045 * d, .855 + .016 * d, 0],
      lean: 15,
      legs: { l: foot(.16, 8, -.045, { tip: 14, foot: [.16, .06 * d, -.045] }), r: foot(.16, 8, -.045, { tip: 14 }) },
      arms: guard,
    }),
    steps: {
      fr: [
        "Fléchis légèrement les jambes, poids sur l’avant des pieds.",
        "Décolle un pied de quelques centimètres.",
        "Repose-le vite et alterne sur place.",
        "À éviter : bondir trop haut.",
      ],
      en: [
        "Bend your knees slightly and stay on your forefeet.",
        "Lift one foot a few centimetres.",
        "Tap it down quickly and alternate in place.",
        "Avoid: bouncing too high.",
      ],
    },
  },
);

// Counter the default toe pivot so that only the ankle moves.
function circleFoot(t: number): Leg {
  const tip = 14 * Math.sin(t * 2 * Math.PI), roll = 16 * Math.cos(t * 2 * Math.PI);
  const a = tip * Math.PI / 180, b = roll * Math.PI / 180;
  const y = -.073 * Math.cos(a) - .118 * Math.sin(a);
  return { tip, roll, foot: [.15 - y * Math.sin(b), .22 + .073 + y * Math.cos(b), .68 - .118 + .118 * Math.cos(a) - .073 * Math.sin(a)] };
}

import { ankleWork, balance, nordic, onHips, rack } from "./leg-kit.ts";
import { hinged, kneeling, onAllFours, plank, standing, supine } from "../postures.ts";
import type { Arm, Muscle, Prop, V3 } from "../types.ts";

function move(
  id: string,
  fr: string,
  en: string,
  main: Muscle,
  pose: NonNullable<Exercise["pose"]>,
  french: string,
  english: string,
  options: Partial<Exercise> = {},
): Exercise {
  return {
    id,
    fr,
    en,
    main: [main],
    gear: ["bodyweight"],
    area: main === "calves" ? "calves" : "legs",
    pose,
    steps: { fr: french.split("|"), en: english.split("|") },
    ...options,
  };
}
const hold: Partial<Exercise> = { area: "stretch", tempo: "hold" };
const mat: Prop = { type: "mat" };
const sideBase = list.find((e) => e.id === "side-lying-hip-adduction")!;
const sideLift = (d: number): Pose => ({
  ...sideBase.pose!(0, 0),
  legs: {
    l: { hip: [2, -6, 0], knee: 4 },
    r: { hip: [1, 6 + 34 * d, 0], knee: 3 },
  },
});
const outer = ankleWork(
  "standing-leg-abduction",
  "Abduction debout jambe tendue",
  "Standing straight leg abduction",
  "abductors",
);
const palm = (hand: V3): Arm => ({
  hand,
  open: true,
  palm: [0, 0, 1],
  elbow: [1, -1, 0],
});
function wallBall(at: "knees" | "ankles" | "none"): Exercise {
  const knees = at === "knees", plain = at === "none";
  return setup(
    {
      ...calves.find((e) => e.id === "calf-raise")!,
      id: "wall-ball-calf-raise" + (plain ? "" : "-" + at),
      fr: "Mollets sur ballon au mur" +
        (plain ? "" : knees ? ", balle aux genoux" : ", balle aux chevilles"),
      en: "Wall ball calf raise" + (plain ? "" : " with ball between " + at),
      gear: ["ball"],
      also: [],
      pose: (d) =>
        standing({
          balance: false,
          pelvis: [0, 0, 0],
          legs: foot(knees ? .105 : .078, 4, .02, { tip: 30 * d }),
          arms: guard,
        }),
      props: [
        box(1.7, -.755, .06, 1),
        { type: "ball", r: .30, pos: [0, .92, -.425] },
        ...plain ? [] : [{
          type: "ball" as const,
          r: .035,
          pos: [0, knees ? .48 : .09, .02] as V3,
        }],
      ],
      view: { az: 62 },
    },
    plain ? "Cale le ballon entre le dos et le mur." : "Dos sur le ballon, serre une balle entre les " +
      (knees ? "genoux." : "chevilles."),
    plain ? "Hold the ball between your back and the wall." : "Lean against the large ball and squeeze a small ball between your " +
      at + ".",
  );
}
const crossGrip = (p: Pose): Pose => ({
  ...p,
  arms: {
    l: {
      hand: [.15, "hand" in p.arms ? p.arms.hand[1] + .03 : .65, .33],
      bar: "x",
      palm: [0, -1, 0],
      elbow: [.6, 0, -1],
    },
    r: hang(),
  },
});
list.push(
  setup(
    { ...outer, gear: ["bodyweight"], props: [] },
    "En appui sur la jambe droite, mains aux hanches.",
    "Balance on your right foot with hands on hips.",
  ),
  move(
    "side-lying-abduction",
    "Abduction couchée sur le côté",
    "Side-lying leg raise",
    "abductors",
    sideLift,
    "Allonge-toi sur le côté gauche.|Monte la jambe droite sans tourner les orteils.|Redescends puis change de côté.",
    "Lie on your left side.|Lift the right leg with toes facing forward.|Lower slowly and switch sides.",
    { props: sideBase.props, view: sideBase.view },
  ),
  move(
    "partner-side-adductor",
    "Adducteurs sur le côté avec partenaire",
    "Partner side adductor stretch",
    "adductors",
    () => sideLift(1),
    "Allonge-toi sur le côté.|Ton partenaire soutient la jambe du dessus en ouverture.|Relâche doucement puis inverse.",
    "Lie on your side.|Have your partner support your upper leg out to the side.|Release gently and switch.",
    {
      ...hold,
      partner: {
        at: [-.52, 0, .53],
        turn: 180,
        pose: () =>
          hinged(64, 78, {
            arms: { l: palm([.14, .86, .54]), r: palm([.15, .62, .53]) },
          }),
      },
      view: { az: 34, el: 17 },
    },
  ),
  move(
    "seated-butterfly",
    "Papillon assis",
    "Seated butterfly pose",
    "adductors",
    () =>
      seated(0, {
        legs: { foot: [.032, .014, .47], roll: -67, knee: [1, .3, 0] },
        arms: guard,
      }),
    "Assieds-toi, plantes des pieds jointes.|Laisse les genoux descendre sans forcer.|Respire puis rapproche les genoux.",
    "Sit with soles together.|Let your knees open under their own weight.|Breathe and bring the knees together.",
    hold,
  ),
  move(
    "partner-calf-stretch",
    "Mollets allongé avec partenaire",
    "Partner calf stretch",
    "calves",
    () => supine(0, { legs: { hip: [38, 4, 0], knee: 3, ankle: -14 } }),
    "Sur le dos, lève les jambes.|Ton partenaire ramène doucement les pointes vers toi.|Relâche la pression avant de descendre.",
    "Lie back and lift both legs.|Your partner gently tips the toes toward you.|Release the pressure before lowering.",
    {
      ...hold,
      partner: {
        at: [0, 0, 1.45],
        turn: 180,
        pose: () => hinged(62, 60, { arms: palm([.15, .77, .57]) }),
      },
      view: { az: 67 },
    },
  ),
  move(
    "single-leg-drop-landing",
    "Saut en contrebas sur un pied",
    "Single-leg drop landing",
    "quads",
    (d) => {
      const s = Math.min(1, d * 1.6),
        f = Math.max(0, (d - .625) / .375),
        y = .24 * (1 - s ** 5) + .12 * Math.sin(Math.PI * s),
        z = .65 * s - .28;
      return {
        pelvis: [.09 * s, .91 + y - .21 * f, z - .12 * f],
        lean: 6 + 23 * f,
        legs: {
          l: { foot: [.12, y, z] },
          r: { hip: [48 + 48 * d, 6, 0], knee: 70 + 30 * d },
        },
        arms: balance(24 + 52 * d),
      };
    },
    "Pars sur un pied au bord du caisson.|Saute légèrement vers l’avant et amortis sur ce pied.|Stabilise-toi avant de remonter.",
    "Stand on one foot at the box edge.|Hop forward and absorb the landing on that foot.|Steady yourself before resetting.",
    { gear: ["box"], props: [box(.24, -.39, .5)], view: { az: 65 } },
  ),
  move(
    "seated-calf-stretch",
    "Étirement assis des mollets",
    "Seated calf stretch",
    "calves",
    () =>
      seated(.015, {
        lean: 22,
        legs: { hip: [113, 4, 0], knee: 3, ankle: -15 },
        arms: balance(62, 8),
      }),
    "Assieds-toi jambes longues.|Ramène les pointes vers toi en inclinant le buste.|Relâche les pieds.",
    "Sit with legs long.|Draw toes back as you lean forward.|Relax your feet.",
    hold,
  ),
  move(
    "knee-circles",
    "Cercles de genoux",
    "Knee circles",
    "quads",
    (_, t) => {
      const a = t * Math.PI * 2;
      return standing({
        bend: 29 + 12 * Math.cos(a),
        lean: 23,
        legs: foot(.095, 0, -.045, { knee: [.02, 1, 1] }),
        pelvis: [.055 * Math.sin(a), 0, 0],
        arms: onHips,
      });
    },
    "Pieds parallèles, fléchis les genoux.|Dessine de petits cercles sans lever les talons.|Change de sens.",
    "Bend both knees with feet parallel.|Trace small circles with heels down.|Reverse direction.",
    { tempo: "cycle", area: "warmup-lower" },
  ),
  move(
    "split-stance-calf-stretch",
    "Mollet en fente sans appui",
    "Unsupported standing calf stretch",
    "calves",
    () => ({
      pelvis: [0, .84, .04],
      lean: 16,
      legs: { l: foot(.13, 0, .33), r: foot(.13, 0, -.38) },
      arms: onHips,
    }),
    "Recule un pied, orteils devant.|Avance le bassin, talon arrière au sol.|Reviens puis inverse.",
    "Step one foot back with toes forward.|Move hips forward keeping the rear heel down.|Reset and switch legs.",
    hold,
  ),
  setup(
    {
      ...seatedDB,
      id: "dumbbell-seated-pronated-calf-raise",
      fr: "Mollet assis avec haltère en pronation",
      en: "Palm-down seated dumbbell calf raise",
      a: crossGrip(seatedDB.a!),
      b: crossGrip(seatedDB.b!),
    },
    "Pose un haltère en travers de la cuisse, paume vers le bas.",
    "Rest a dumbbell across your thigh, palm down.",
  ),
  wallBall("none"),
  wallBall("knees"),
  wallBall("ankles"),
);

const calfPress = calves.find((e) => e.id === "leg-press-calf-raise")!;
const donkey = calves.find((e) => e.id === "donkey-calf-raise")!;
function pressVariation(id: string, fr: string, en: string, lean: number, knee: number, single = false): Exercise {
  const lying = lean === -90;
  const rail: Rail = { push: 90, sole: 90, lean, from: [0, .57, .84 * Math.cos(knee * Math.PI / 360)], w: .13 };
  const plate = footPlate(rail, [.61, .19, .07]);
  if (plate.type === "pad") plate.pos[1] += .10;
  return setup(
    {
      ...calfPress,
      id,
      fr,
      en,
      also: [],
      pose: (d) => {
        const p = onRail(rail, knee), a = 25 * d * Math.PI / 180;
        p.pelvis[2] -= .118 * Math.sin(a) + .073 * (Math.cos(a) - 1);
        if ("hip" in p.legs) p.legs.ankle += 25 * d;
        return { ...p, legs: single ? { l: p.legs, r: { hip: [87, 10, 0], knee: 93 } } : p.legs, arms: grips, neck: [0, 0] };
      },
      props: [
        ...lying ? [] : [calfPress.props![0]],
        calfPress.props![1],
        ...gripBars(),
        plate,
        rod([0, 0, rail.from[2] + .14], [0, .68, rail.from[2] + .14]),
        rod([0, .36, -.45], [0, .36, rail.from[2] + .14]),
      ],
    },
    lying
      ? "Allonge-toi sur le chariot, pointes au bord."
      : single
      ? "Place un seul avant-pied sur la plateforme."
      : "Cale le dos, avant des pieds sur le bord, genoux fléchis.",
    lying
      ? "Lie on the carriage with toes on the edge."
      : single
      ? "Set one forefoot on the plate."
      : "Brace your back with forefeet on the edge and knees bent.",
  );
}
function ankleStretch(turn: number): Exercise {
  const rope = !turn;
  return move(
    rope ? "strap-calf-stretch" : turn > 0 ? "peroneal-stretch" : "tibialis-posterior-stretch",
    rope ? "Mollet assis avec sangle" : turn > 0 ? "Étirement des fibulaires" : "Étirement du tibial postérieur",
    rope ? "Seated strap calf stretch" : turn > 0 ? "Peroneal stretch" : "Posterior tibialis stretch",
    "calves",
    () =>
      seated(.022, {
        lean: 12,
        legs: { l: { foot: [.13, .185, .81], tip: rope ? -86 : -74, roll: turn }, r: { hip: [101, 12, 0], knee: 4 } },
        arms: rope ? { hand: [.12, .47, .42], bar: "x", palm: [0, 1, 0], elbow: [1, -1, -1] } : guard,
      }),
    "Assieds-toi, jambe gauche tendue.|" +
      (rope
        ? "Tire la sangle pour ramener les orteils."
        : turn > 0
        ? "Oriente doucement la plante vers l’intérieur."
        : "Tourne la plante vers l’extérieur en relevant les orteils.") +
      "|Relâche et inverse.",
    "Sit with the left leg extended.|" +
      (rope ? "Draw the toes back using the strap." : turn > 0 ? "Gently turn the sole inward." : "Turn the sole outward and lift the toes.") +
      "|Release and switch.",
    { ...hold, props: rope ? [strap("handL", "footL"), strap("handR", "footL")] : [] },
  );
}
function strap(from: string, to: string): Prop {
  return { type: "rod", cloth: true, r: .012, from, to };
}
function partnerHip(cross: boolean): Exercise {
  return move(
    cross ? "partner-piriformis" : "partner-glute",
    cross ? "Piriforme avec partenaire" : "Fessiers avec partenaire",
    cross ? "Partner piriformis stretch" : "Partner glute stretch",
    "glutes",
    () => supine(0, { legs: { hip: [109, cross ? 25 : 5, cross ? 28 : 0], knee: 98 } }),
    "Sur le dos, plie les jambes.|" +
      (cross ? "Ouvre les genoux, ton partenaire soutient les tibias." : "Laisse ton partenaire rapprocher les genoux de ta poitrine.") +
      "|Relâche sans à-coup.",
    "Lie back and bend both legs.|" +
      (cross ? "Open the knees while your partner supports the shins." : "Have your partner guide your knees toward your chest.") + "|Release slowly.",
    { ...hold, partner: { at: [0, 0, .98], turn: 180, pose: () => hinged(72, 100, { arms: palm([cross ? .24 : .13, .57, .65]) }) }, view: { az: 78 } },
  );
}
function deepSquat(smith: boolean): Exercise {
  const e = squat(
    smith ? "smith-deep-squat" : "barbell-deep-squat",
    smith ? "Squat profond à la Smith" : "Squat profond à la barre",
    smith ? "Deep Smith squat" : "Deep back squat",
    smith ? "smith" : "barbell",
  );
  return { ...e, pose: (d, t) => ({ ...e.pose!(d, t), bend: 6 + (smith ? 108 : 127) * d }) };
}
const toeBand = move(
  "band-single-toe-raise",
  "Pointe de pied avec élastique",
  "Single band toe raise",
  "shins",
  (d) => seated(.43, { legs: { l: { foot: [.15, .06 * d, .5 - .018 * d], tip: -18 * d }, r: foot(.15, 6, .4) }, arms: guard }),
  "Assieds-toi face à la bande, boucle sur le pied.|Relève les orteils en gardant le talon posé.|Freine le retour.",
  "Sit facing the band with the loop over your foot.|Raise toes with heel planted.|Control the return.",
  { gear: ["band", "box"], props: [box(.43, 0), { type: "rod", from: [.15, .015, 1.15], to: "footL", band: true, r: .011 }] },
);
const rotary = pressVariation("rotary-calf", "Mollets à la presse rotative", "Rotary calf press", -15, 18);
const forwardCalf = calves.find((e) => e.id === "machine-standing-calf-raise")!;
list.push(
  setup(
    {
      ...donkey,
      id: "machine-donkey-calf",
      fr: "Mollets penché à la machine",
      en: "Machine donkey calf raise",
      gear: ["machine"],
      also: [],
      props: [...donkey.props!, pad([.37, .11, .25], [0, .956, -.133], "pelvis", -65), { type: "rod", from: [0, 1.2, -.55], to: "pelvis" }],
    },
    "Cale le bassin sous le coussin, mains sur le support.",
    "Brace your hips under the pad with hands on the support.",
  ),
  { ...rotary, props: [...rotary.props!.slice(0, -2), { type: "lever", pivot: [.13, .58, .68], to: "feet" }] },
  pressVariation("bent-knee-calf-press", "Mollets à la presse genoux pliés", "Bent-knee calf press", -22, 46),
  pressVariation("single-horizontal-calf-press", "Mollet unilatéral à la presse horizontale", "Single horizontal calf press", 0, 10, true),
  pressVariation("lying-sled-calf-press", "Mollets couché sur chariot", "Lying sled calf press", -90, 10),
  toeBand,
  ankleStretch(0),
  ankleStretch(22),
  ankleStretch(-22),
  setup(
    {
      ...forwardCalf,
      id: "forward-sled-calf",
      fr: "Mollets incliné vers l’avant sur chariot",
      en: "Forward leaning sled calf raise",
      also: [],
      pose: (d) => standing({ lean: 23, balance: false, pelvis: [0, 0, -.09 + .036 * d], legs: foot(.13, 5, 0, { tip: 32 * d }), arms: forwardCalf.a!.arms }),
      props: forwardCalf.props!.map((p) => p.type === "rod" ? rod([p.from[0] as number, 0, -.34], [p.from[0] as number, 1.65, .32]) : p),
    },
    "Incline-toi sous les appuis du chariot.",
    "Lean forward under the sled pads.",
  ),
  setup(
    {
      ...donkey,
      id: "weighted-donkey-calf",
      fr: "Mollets penché avec charge",
      en: "Loaded donkey calf raise",
      gear: ["plate"],
      also: [],
      props: [...donkey.props!, pad([.29, .07, .19], [0, .956, -.133], "pelvis", -65)],
    },
    "Mains sur le support, fais stabiliser la charge sur le bassin.",
    "Brace on the support and have the load secured over your hips.",
  ),
  partnerHip(false),
  partnerHip(true),
  deepSquat(false),
  move(
    "barbell-suitcase-pull",
    "Soulevé valise à la barre",
    "Barbell suitcase deadlift",
    "glutes",
    (d) => hinged(4 + 45 * d, 8 + 76 * d, { arms: { l: hang(90, { shoulder: [17 + 37 * d, 23, 0], bar: "z", elbow: 4 }), r: balance(40, 85) } }),
    "Tiens la barre à gauche par le milieu.|Plie les jambes en reculant les hanches.|Pousse dans les pieds sans pencher de côté.",
    "Hold the middle of the bar at your left side.|Bend knees and hinge back.|Drive through both feet without leaning sideways.",
    { gear: ["barbell"], props: [{ type: "barbell", side: "l", plates: "small" }], up: false },
  ),
  setup(
    withArms(squat("barbell-front-high-elbows", "Squat avant coudes hauts", "High elbow clean grip squat", "barbell"), smithFront.pose!(0, 0).arms),
    "Pose la barre sur les épaules, doigts dessous et coudes hauts.",
    "Rest the bar across your shoulders with fingers underneath and elbows high.",
  ),
);

import { extra } from "./extra.ts";
import { hyper } from "./leg-kit.ts";
import { pushPose } from "./chest-kit.ts";
const zercher = extra.find((e) => e.id === "barbell-zercher-squat")!;
const floorTwist = extra.find((e) => e.id === "supine-twist")!;
const glute = bridge("glute-bridge", "Pont", "Bridge", "bodyweight");
const benchHyper = hyper(false);
function toeSweep(style: number): Exercise {
  const apart = style === 0, reverse = style === 2;
  return move(
    ["wide-toe-sweep", "clasp-toe-sweep", "reverse-toe-sweep"][style],
    "Cercle vers les pieds " + ["bras ouverts", "mains jointes", "paumes retournées"][style],
    ["Wide arm", "Clasped", "Reverse clasp"][style] + " circular toe reach",
    "hamstrings",
    (_, t) => {
      const a = t * Math.PI * 2, f = .5 - .5 * Math.cos(a);
      return hinged(12 + 72 * f, 14, {
        legs: foot(.26, 10),
        side: 22 * Math.sin(a),
        twist: 17 * Math.sin(a),
        spine: [10 * f, 12 * f],
        arms: apart ? balance(83, 48) : byChest([.031, .14, .56], reverse ? [0, 0, 1] : [-1, 0, 0], [1, -1, 0], "y"),
      });
    },
    "Pieds écartés, " + ["ouvre les bras.", "joins les mains.", "joins les mains, paumes vers l’extérieur."][style] +
      "|Décris un cercle en passant près des pieds.|Redresse-toi et change de sens.",
    "Stand wide and " + ["spread the arms.", "clasp the hands.", "clasp hands with palms facing out."][style] +
      "|Sweep in a circle past your feet.|Rise and reverse direction.",
    { tempo: "cycle", seconds: 6, area: "warmup-lower" },
  );
}
function kickPush(inside: boolean): Exercise {
  return move(
    inside ? "inside-kick-push-up" : "outside-kick-push-up",
    inside ? "Pompe avec coup de pied croisé" : "Pompe avec coup de pied latéral",
    inside ? "Cross kick push-up" : "Side kick push-up",
    "chest",
    (d) => {
      const k = Math.max(0, 2 * d - 1), p = pushPose(Math.sin(Math.PI * d));
      return { ...p, legs: { l: { hip: [-4 - 10 * k, (inside ? -53 : 57) * k, 0], knee: 5 + 15 * Math.sin(k * Math.PI), ankle: 60 }, r: p.legs as Leg } };
    },
    "Pars en planche sur les mains.|Fais une pompe puis tends une jambe " + (inside ? "sous le ventre." : "sur le côté.") + "|Reviens en planche et alterne.",
    "Start in a high plank.|Do a push-up and kick one leg " + (inside ? "across under your torso." : "to the side.") + "|Return to plank and alternate.",
    { tempo: "slow", area: "chest", help: ["glutes", "abs"], view: { az: 130, el: 26 } },
  );
}
const barSide = lateral(true);
list.push(
  { ...zercher, id: "barbell-deep-zercher", fr: "Squat Zercher profond", en: "Deep Zercher squat", also: [], b: { ...zercher.b!, bend: 132 } },
  move(
    "barbell-hack-squat",
    "Hack squat à la barre",
    "Barbell hack squat",
    "quads",
    (d) => hinged(3 + 17 * d, 6 + 93 * d, { arms: { shoulder: [20 - 6 * d, 163, 0], elbow: 4, grip: 180, bar: "x", width: .29 } }),
    "Barre derrière les cuisses, bras tendus.|Plie les genoux en laissant passer la barre derrière les mollets.|Repousse le sol, buste haut.",
    "Hold the bar behind your thighs with long arms.|Bend knees as the bar tracks behind your calves.|Drive up with chest tall.",
    { up: false, gear: ["barbell"], props: [{ type: "barbell" }] },
  ),
  setup(
    {
      ...barSide,
      id: "barbell-lateral-step-lunge",
      fr: "Fente latérale avec pas à la barre",
      en: "Barbell lateral step lunge",
      pose: (d) => {
        const s = Math.min(1, d * 2), f = Math.max(0, 2 * d - 1);
        return {
          pelvis: [.29 * s + .21 * f, .93 - .08 * s - .23 * f, -.04 - .19 * f],
          lean: 6 + 24 * f,
          arms: rack,
          legs: { l: { foot: [.13 + .58 * s, .07 * Math.sin(Math.PI * s), 0], out: 18 }, r: foot(.13, 12, 0) },
        };
      },
    },
    "Barre sur les trapèzes, fais un pas à gauche.",
    "With the bar across your traps step left.",
  ),
  move(
    "kneeling-pop-squat",
    "Saut à genoux vers le squat",
    "Kneeling jump to squat",
    "quads",
    (_, t) => {
      const d = Math.sin(Math.PI * t) ** 2, s = Math.min(1, d * 1.35);
      return {
        pelvis: [0, .51 + .24 * Math.sin(Math.PI * d) + .10 * d, 0],
        lean: 8 + 24 * d,
        legs: { hip: [8 + 117 * s, 7, 0], knee: 90 + 28 * s, ankle: 60 - 76 * s },
        arms: balance(15 + 72 * d, 16),
      };
    },
    "Pars à genoux, hanches hautes.|Lance les bras et ramène les pieds sous toi.|Amortis en squat et replace-toi.",
    "Start tall on both knees.|Swing the arms and tuck feet underneath you.|Land in a squat and reset.",
    { tempo: "cycle", seconds: 3.5 },
  ),
  toeSweep(0),
  toeSweep(1),
  toeSweep(2),
  setup(
    {
      ...floorTwist,
      id: "bent-knee-floor-twist",
      fr: "Rotation allongée genoux fléchis",
      en: "Bent knee floor twist",
      also: [],
      a: { ...floorTwist.a!, legs: { hip: [85, 3, 0], knee: 94, ankle: 20 } },
    },
    "Sur le dos, bras ouverts et genoux pliés ensemble.",
    "Lie back with arms wide and both knees bent together.",
  ),
  move(
    "single-leg-skater-squat",
    "Squat sur un pied jambe arrière libre",
    "Single leg skater squat",
    "quads",
    (d) => ({
      pelvis: [.10, .932 - .30 * d, -.04 - .22 * d],
      lean: 4 + 33 * d,
      arms: balance(27 + 54 * d),
      legs: { l: foot(.12, 6), r: { hip: [15 + 25 * d, 4, 0], knee: 65 + 38 * d } },
    }),
    "Tiens sur le pied gauche.|Descends, genou libre derrière toi.|Remonte sans poser le pied droit.",
    "Stand on the left foot.|Lower with the free knee trailing behind.|Rise without resting the right foot.",
    { up: false },
  ),
  move(
    "floor-swimmer-kicks",
    "Battements ventraux au sol",
    "Prone swimmer kicks",
    "glutes",
    (d) => prone(.018, { legs: { l: { hip: [-5 - 14 * d, 5, 0], knee: 5, ankle: 54 }, r: { hip: [-19 + 14 * d, 5, 0], knee: 5, ankle: 54 } } }),
    "Allonge-toi sur le ventre.|Bats des jambes en partant des hanches.|Inverse sans cambrer.",
    "Lie face down.|Kick from the hips with long legs.|Switch without arching.",
    { tempo: "flow", seconds: 1.3 },
  ),
  { ...benchHyper, id: "bench-reverse-hyper", fr: "Extension inversée sur banc plat", en: "Flat bench reverse hyper", gear: ["bench"] },
  kickPush(false),
  setup(
    {
      ...glute,
      id: "pelvic-tilt-bridge",
      fr: "Pont avec rétroversion du bassin",
      en: "Pelvic tilt to bridge",
      pose: (d, t) => ({ ...glute.pose!(Math.max(0, (d - .25) / .75), t), spine: [9 * Math.min(1, 4 * d), -4 * d] }),
    },
    "Sur le dos, ramène le pubis vers les côtes avant de monter.",
    "Lie back and tuck the pelvis before lifting your hips.",
  ),
);

const highStep = unilateral("dumbbell-supported-deadlift", "Soulevé unilatéral avec appui arrière", "Rear supported dumbbell deadlift", "dumbbell");
function powerBell(snatch: boolean): Exercise {
  return move(
    snatch ? "dumbbell-one-arm-snatch" : "dumbbell-clean",
    snatch ? "Arraché unilatéral avec haltère" : "Épaulé avec haltères",
    snatch ? "One-arm dumbbell snatch" : "Dumbbell clean",
    "glutes",
    (d) => {
      const f = Math.min(1, d * 1.6), g = Math.max(0, (d - .625) / .375);
      const arm: Arm = { shoulder: [56 * (1 - f) + (snatch ? 174 : 32) * g, 17, 0], elbow: 8 + (snatch ? 52 * Math.sin(g * Math.PI) : 116 * g), grip: 90 };
      return hinged(51 - 48 * f, 83 - 73 * f + 10 * Math.sin(g * Math.PI), { arms: snatch ? { l: arm, r: balance(52, 85) } : arm });
    },
    "Pars hanches basses, dos plat.|Pousse fort dans le sol et " + (snatch ? "fixe l’haltère au-dessus de toi." : "réceptionne les haltères aux épaules.") +
      "|Reviens en pliant les jambes.",
    "Start with hips low and a flat back.|Drive through the floor and " + (snatch ? "lock the weight overhead." : "catch the weights at shoulder height.") +
      "|Bend knees to reset.",
    { gear: ["dumbbell"], props: [{ type: "dumbbells", side: snatch ? "l" : undefined }], tempo: "fast" },
  );
}
function hipDrive(machine: boolean): Exercise {
  return move(
    machine ? "machine-hip-extension" : "band-hinged-kickback",
    machine ? "Extension de hanche au levier" : "Extension de hanche inclinée avec bande",
    machine ? "Lever hip extension" : "Bent-over band hip extension",
    "glutes",
    (d) =>
      standing({
        pelvis: [-.08, 0, 0],
        bend: 22,
        lean: 36,
        legs: { r: foot(.13, 5), l: { hip: [31 - 48 * d, 7, 0], knee: 46, ankle: 12 } },
        arms: machine ? { hand: [.21, 1.12, .52], bar: "x", palm: [0, -1, 0] } : guard,
      }),
    machine
      ? "Saisis les poignées, pied gauche au levier.|Repousse le levier derrière toi.|Freine le retour."
      : "Incline le buste, bande aux chevilles.|Recule le pied gauche sans tourner le bassin.|Ramène-le doucement.",
    machine
      ? "Hold the handles with left foot on the lever.|Press the lever behind you.|Control the return."
      : "Hinge with a band around your ankles.|Drive the left heel back with level hips.|Bring it back slowly.",
    {
      gear: [machine ? "machine" : "band"],
      props: machine
        ? [rod([-.27, 1.12, .52], [.27, 1.12, .52], .016), rod([0, 0, .52], [0, 1.12, .52]), { type: "lever", pivot: [.36, .85, 0], side: "l", to: "feet" }]
        : [{ type: "band", from: "feet", to: "ankles" }],
      view: { az: 75 },
    },
  );
}
const supported = squat("supported-deep-squat", "Squat profond avec appui", "Supported deep squat", "bodyweight");
const sumo = pull("dumbbell-sumo-through", "Tirage sumo avec haltère", "Dumbbell sumo pull-through", "dumbbell");
list.push(
  setup(
    {
      ...supported,
      props: [rod([0, 0, .48], [0, 1.4, .48], .025)],
      pose: (d, t) => ({ ...supported.pose!(d, t), bend: 7 + 122 * d, arms: { hand: [.036, 1.12 - .33 * d, .48], bar: "y", palm: [-1, 0, 0] } }),
    },
    "Tiens un montant stable devant toi.",
    "Hold a stable upright in front.",
  ),
  kickPush(true),
  move(
    "decline-rear-bridge",
    "Pont dorsal talons surélevés",
    "Feet raised rear bridge",
    "glutes",
    (d) =>
      supine(0, {
        pelvis: [0, .13 + .31 * d, .2],
        lean: -90 - 37 * d,
        neck: [18 * d, 18 * d],
        legs: { foot: [.14, .33, .98], tip: -33 },
        arms: flat(.31, .24, .015, [1, 0, .4]),
      }),
    "Pose les talons sur le banc.|Monte les hanches en poussant dans les talons.|Repose le bassin lentement.",
    "Set heels on the bench.|Drive through them to raise the hips.|Lower your pelvis slowly.",
    { gear: ["box"], props: [box(.33, 1.04)] },
  ),
  move(
    "spider-crawl-push-up",
    "Pompe en marche araignée",
    "Spider crawl push-up",
    "chest",
    (d) => {
      const p = pushPose(d);
      return { ...p, legs: { l: { hip: [-5 + 63 * d, 71 * d, 0], knee: 7 + 130 * d, ankle: 55 }, r: p.legs as Leg } };
    },
    "Pars en planche.|En descendant, approche un genou du coude.|Repousse le sol et alterne.",
    "Start in plank.|Draw the knee toward the elbow as you lower.|Press up and switch sides.",
    { area: "chest", tempo: "alt" },
  ),
  move(
    "twisting-bridge",
    "Pont fessier en rotation",
    "Twisting hip lift",
    "glutes",
    (d, t) => ({ ...glute.pose!(d, t), twist: 14 * d, roll: 0 }),
    "Sur le dos, plie les jambes.|Monte le bassin en portant une hanche plus haut.|Reviens au centre et alterne.",
    "Lie back with knees bent.|Lift the hips leading with one side.|Return to centre and alternate.",
    { tempo: "alt" },
  ),
  powerBell(true),
  powerBell(false),
  setup(
    {
      ...highStep,
      gear: ["dumbbell", "box"],
      props: [{ type: "dumbbells" }, box(.26, -.53, .32)],
      pose: (d, t) => ({ ...highStep.pose!(d, t), legs: { l: foot(.11, 6), r: { foot: [.14, .26, -.51], tip: 50 } } }),
    },
    "Pose la pointe arrière sur une marche, haltères en main.",
    "Rest the rear toes on a step holding both weights.",
  ),
  setup(
    {
      ...sumo,
      props: [{ type: "dumbbell", hold: "between" }],
      pose: (d) => hinged(5 + 51 * d, 10 + 49 * d, { legs: foot(.31, 29), arms: { shoulder: [20 + 31 * d, -24, 0], elbow: 6, grip: 90 } }),
    },
    "Tiens un haltère à deux mains, pieds larges.",
    "Stand wide with one dumbbell held in both hands.",
  ),
  hipDrive(true),
  hipDrive(false),
  move(
    "machine-seated-good-morning",
    "Good morning assis à la machine",
    "Seated machine good morning",
    "glutes",
    (d) => seated(.44, { lean: 4 + 44 * d, arms: guard, legs: foot(.26, 25, .4) }),
    "Assieds-toi, coussin sur le haut du dos.|Incline le tronc depuis les hanches.|Redresse-toi contre le coussin.",
    "Sit with the pad across your upper back.|Hinge forward from the hips.|Drive back against the pad.",
    { gear: ["machine"], props: [box(.44, 0), pad([.47, .19, .09], [0, 1.31, -.16], "chest"), { type: "rod", from: [0, .6, -.4], to: "chest" }], up: false },
  ),
  move(
    "band-kneeling-thrust",
    "Extension de hanches à genoux avec bande",
    "Kneeling band hip thrust",
    "glutes",
    (d) => {
      const a = (1 - d) * .75;
      return kneeling({
        pelvis: [0, .513 - .43 * (1 - Math.cos(a)), -.43 * Math.sin(a)],
        lean: 25 * (1 - d),
        legs: { hip: [68 * (1 - d), 6, 0], knee: 90 + 43 * (1 - d), ankle: 62 },
        arms: guard,
      });
    },
    "À genoux, bande autour du bassin.|Pousse les hanches en avant.|Recule vers les talons.",
    "Kneel with a band around the hips.|Drive hips forward.|Sit back toward the heels.",
    { gear: ["band"], props: [box(.53, -1, .05, .1), { type: "rod", from: [0, .45, -1], to: "pelvis", band: true, r: .018 }] },
  ),
);

import { list as coreMoves } from "./more-core.ts";
import { heels } from "./leg-kit.ts";
const rollerHip = extra.find((e) => e.id === "roller-it-band")!;
const rolling = coreMoves.find((e) => e.id === "ball-prone-twist")!;
const curlBall = heels(true);
const lyingPress = pressVariation("sled-lying-squat", "Squat couché sur chariot", "Lying sled squat", -90, 10);
const smithHack = squat("smith-hack-squat", "Hack squat à la Smith", "Smith hack squat", "smith");
const sprint = lunge("smith-sprint-lunge", "Fente de sprinteur à la Smith", "Smith sprint lunge", "smith");
const straightBand = list.find((e) => e.id === "band-stiff-leg-deadlift")!;
const railPress: Rail = { push: 90, sole: 67, lean: -90, from: [0, .57, .84], w: .14 };
list.push(
  move(
    "band-squat-row",
    "Squat et tirage élastique",
    "Band squat row",
    "quads",
    (d) => hinged(29 - 25 * d, 104 - 97 * d, { legs: foot(.18, 18), arms: byChest([.24, .15 - .21 * d, .58 - .42 * d], [-1, 0, 0], [.5, -1, -1], "y") }),
    "En squat, tends les bras face à la bande.|Redresse-toi en tirant les coudes en arrière.|Redescends en tendant les bras.",
    "Squat with arms reaching toward the band.|Stand and pull elbows back.|Extend the arms as you sink down.",
    { gear: ["band"], help: ["lats", "glutes"], props: [{ type: "band", from: [0, 1.14, 1.44] }] },
  ),
  setup(
    {
      ...straightBand,
      id: "band-flat-back-stiff-deadlift",
      fr: "Soulevé jambes tendues dos plat avec bande",
      en: "Flat back band stiff-leg deadlift",
      b: { ...straightBand.b!, lean: 77, spine: [-6, -3], bend: 6 },
    },
    "Garde la colonne longue et la bande sous les pieds.",
    "Keep a long spine with the band under both feet.",
  ),
  move(
    "roller-outer-hip",
    "Rouleau sur le côté de la hanche",
    "Outer hip roll",
    "glutes",
    (d, t) => ({ ...rollerHip.pose!(d, t), pelvis: [-.18 + .08 * d, .335, 0] }),
    "Pose le côté de la hanche sur le rouleau.|Fais de petits passages sous le haut de la cuisse.|Inverse le côté.",
    "Set your outer hip on the roller.|Make short passes under the upper thigh.|Change sides.",
    { gear: ["roller"], area: "stretch", props: rollerHip.props, view: rollerHip.view },
  ),
  move(
    "sled-lying-squat",
    lyingPress.fr,
    lyingPress.en,
    "quads",
    (d) => ({ ...onRail(railPress, 12 + 96 * d), arms: grips, neck: [0, 0] }),
    "Allonge-toi sur le chariot, pieds sur le plateau.|Plie les genoux sans décoller le bassin.|Pousse sur tout le pied.",
    "Lie on the carriage with feet on the plate.|Bend knees without lifting the hips.|Press through the whole foot.",
    { gear: ["machine"], up: false, props: lyingPress.props!.map((p, i) => i === 3 ? footPlate(railPress) : p), view: { az: 72 } },
  ),
  deepSquat(true),
  setup(
    { ...smithHack, pose: (d, t) => ({ ...smithHack.pose!(d, t), lean: 5 + 9 * d, pelvis: [0, 0, -.085 - .12 * d] }) },
    "Avance les pieds devant la barre, dos droit.",
    "Step forward of the bar and keep the torso tall.",
  ),
  move(
    "smith-vertical-press",
    "Presse verticale à la Smith",
    "Smith vertical leg press",
    "quads",
    (d) => supine(0, { legs: { hip: [96 + 41 * d, 0, 0], knee: 12 + 82 * d, ankle: -6 - 41 * d }, arms: flat(.29, .25, .012, [1, 0, .4]) }),
    "Allonge-toi sous la barre sécurisée, pieds au centre.|Fléchis les genoux vers le torse.|Pousse la barre avec les pieds.",
    "Lie under the secured bar with feet centred.|Bend knees toward your chest.|Push the bar up through the feet.",
    {
      gear: ["smith"],
      props: [mat, rod([-.6, 0, .29], [-.6, 1.3, .29]), rod([.6, 0, .29], [.6, 1.3, .29]), rod([-.6, 1.3, .29], [.6, 1.3, .29]), {
        type: "rod",
        from: "footL",
        to: "footR",
        r: .029,
      }, pad([1.37, .04, .046], [0, -.018, .06], "shinL")],
      up: false,
      view: { az: 58 },
    },
  ),
  setup(
    {
      ...sprint,
      pose: (d) => ({
        pelvis: [.06, .92 - .26 * d, -.05 - .21 * d],
        lean: 14 + 21 * d,
        arms: rack,
        legs: { l: foot(.11, 6), r: { foot: [.13, .21 * (1 - d), .17 - .90 * d], tip: 51 } },
      }),
    },
    "Sous la barre, recule un pied en inclinant le tronc.",
    "Under the bar reach one foot back with the torso angled forward.",
  ),
  setup(
    {
      ...rolling,
      id: "ball-single-prone-rotation",
      fr: "Rotation ventrale sur ballon sur une jambe",
      en: "Single-leg prone ball rotation",
      also: [],
      props: [{ type: "ball", r: .205, pos: [-.09, 0, 0], follow: "feet" }],
      pose: (d, t) => {
        const p = rolling.pose!(d, t);
        return { ...p, legs: { r: p.legs as Leg, l: { hip: [2, 12, 0], knee: 8, ankle: 50 } } };
      },
    },
    "Pose un tibia sur le ballon, mains au sol, autre jambe en l’air.",
    "Rest one shin on the ball with hands planted and the other leg raised.",
  ),
  move(
    "ball-diagonal-curl",
    "Flexion sur ballon avec battement diagonal",
    "Ball curl with diagonal kick",
    "hamstrings",
    (d, t) => ({
      ...curlBall.pose!(1, t),
      legs: { r: { foot: [.10, .64, .84 - .29 * d], tip: -48 + 36 * d }, l: { hip: [21 + 38 * d, 6 + 22 * d, 0], knee: 9 } },
    }),
    "Sur le dos, un talon sur le ballon, bassin levé.|Ramène le ballon et tends l’autre jambe en diagonale.|Déroule lentement puis change de jambe.",
    "Bridge with one heel on the ball.|Curl the ball in and kick the free leg diagonally.|Roll out slowly and switch legs.",
    { gear: ["ball"], props: [{ type: "ball", r: .30, pos: [-.10, 0, .04], follow: "feet" }] },
  ),
);

import { power } from "./power.ts";

const weightedStep = lunge("dumbbell-swing-lunge", "Fente avec balancé des haltères", "Swinging dumbbell lunge", "dumbbell");
const rearStep = lunge("barbell-reverse-lunge", "", "", "barbell");
const powerJerk = power.find((e) => e.id === "power-jerk")!;
const combination = power.find((e) => e.id === "clean-and-jerk")!;
const standingCurl = kneeMachine("standing-leg-curl", "", "", [], true);
function assistedNordic(style: number): Exercise {
  const raised = style === 0 || style === 2, cable = style > 1;
  const base = nordic(
    ["bench-nordic", "hand-nordic", "pulldown-nordic", "cable-nordic"][style],
    ["Nordique sur banc", "Nordique aidé des mains", "Nordique au poste de tirage", "Nordique assisté à la poulie"][style],
    ["Bench Nordic", "Hand assisted Nordic", "Pulldown station Nordic", "Cable assisted Nordic"][style],
    [],
    false,
    false,
    raised,
  );
  const height = raised ? .68 : 0;
  return setup(
    {
      ...base,
      gear: cable ? ["cable"] : raised ? ["bench"] : ["bodyweight"],
      props: [...base.props!, ...cable ? [{ type: "cable" as const, grip: "rope" as const, from: [0, 2.4, -.79] as V3 }] : []],
      pose: (d) => {
        const a = (cable ? 54 : 53) * d, rad = a * Math.PI / 180;
        return kneeling({
          pelvis: [0, height + .08 + .425 * Math.cos(rad), .425 * Math.sin(rad)],
          lean: a,
          neck: [0, 0],
          legs: { hip: [0, 3, 0], knee: 90 - a, ankle: 72 },
          arms: cable ? byChest([.185, .39, -.06], [-1, 0, 0], [1, 0, .4], "y") : { shoulder: [6 + 63 * d, 14, 0], elbow: 57 - 33 * d, open: true, grip: 170 },
        });
      },
    },
    cable
      ? "Chevilles bloquées, tiens la corde de la poulie haute."
      : raised
      ? "Bloque les chevilles sur le banc."
      : "Cale les chevilles et prépare les mains à amortir.",
    cable
      ? "Anchor the ankles and hold the high pulley rope."
      : raised
      ? "Secure your ankles on the bench."
      : "Secure your ankles and prepare to catch yourself.",
  );
}
function assistedProne(quad: boolean): Exercise {
  return move(
    quad ? "partner-prone-quad" : "partner-prone-hamstring",
    quad ? "Quadriceps sur le ventre avec partenaire" : "Flexion des ischios avec partenaire",
    quad ? "Partner prone quad stretch" : "Partner assisted prone leg curl",
    quad ? "quads" : "hamstrings",
    (d) => prone(.02, { legs: { hip: [0, 5, 0], knee: quad ? 122 : 55 + 38 * d, ankle: 40 } }),
    quad
      ? "Allonge-toi sur le ventre.|Ton partenaire guide les talons vers les fesses.|Relâche en gardant les hanches au sol."
      : "Sur le ventre, plie les genoux.|Ton partenaire accompagne la montée des talons.|Redescends lentement.",
    quad
      ? "Lie face down.|Have your partner guide heels toward the glutes.|Release with hips down."
      : "Lie prone and bend the knees.|Have a partner assist the heel lift.|Lower under control.",
    {
      ...quad ? hold : {},
      partner: {
        at: [0, 0, quad ? -1.03 : -1.35],
        pose: (d) => hinged(75, 111, { arms: palm([.16, quad ? .50 : .48 + .07 * d, quad ? .56 : .49 + .19 * d]) }),
      },
      view: { az: 70 },
    },
  );
}
const standingSingle = move(
  "unloaded-standing-curl",
  "Flexion de jambe debout sans charge",
  "Standing bodyweight hamstring curl",
  "hamstrings",
  (d) => standing({ pelvis: [-.10, 0, 0], arms: onHips, legs: { l: { hip: [3, 7, 0], knee: 19 + 90 * d }, r: foot(.12, 6) } }),
  "Tiens-toi sur le pied droit.|Plie la jambe gauche sans avancer le genou.|Redescends puis inverse.",
  "Balance on the right foot.|Curl the left heel keeping knees level.|Lower and switch.",
);
const stretchLine = [strap("handL", "footL"), strap("handR", "footL")];
const runner: Pose = { pelvis: [0, .67, 0], lean: 33, legs: { l: foot(.14, 3, .44), r: foot(.14, 4, -.71, { tip: 57 }) }, arms: onHips };
const oneBar = unilateral("barbell-pistol-squat", "Squat sur un pied à la barre", "Barbell single leg squat", "barbell");
list.push(
  setup(
    { ...weightedStep, pose: (d, t) => ({ ...weightedStep.pose!(d, t), arms: hang(90, { shoulder: [14 + 61 * d, 14, 0] }) }) },
    "Avance en balançant les haltères légers devant toi.",
    "Step forward swinging light weights in front.",
  ),
  move(
    "weighted-lunge-stretch",
    "Étirement en fente lestée",
    "Weighted lunge stretch",
    "glutes",
    () => ({ ...runner, arms: hang(90, { shoulder: [38, 29, 0] }) }),
    "Prends deux haltères légers.|Installe une fente longue, bassin bas.|Remonte et inverse.",
    "Hold two light weights.|Settle into a long low lunge.|Rise and switch sides.",
    { ...hold, gear: ["dumbbell"], props: [{ type: "dumbbells" }] },
  ),
  assistedProne(false),
  assistedProne(true),
  assistedNordic(0),
  assistedNordic(1),
  assistedNordic(2),
  assistedNordic(3),
  move(
    "seated-kick-out",
    "Extension de jambes en équilibre assis",
    "Seated kick out",
    "abs",
    (d) => seated(.014, { lean: -29 - 13 * d, legs: { hip: [102 - 50 * d, 4, 0], knee: 85 - 76 * d }, arms: flat(.23, -.33, .019) }),
    "Assieds-toi en appui sur les mains.|Tends les jambes devant toi en inclinant le dos.|Ramène les genoux.",
    "Sit with hands braced behind you.|Extend both legs as you lean back.|Draw knees in.",
    { area: "core" },
  ),
  move(
    "runner-lunge-stretch",
    "Fente du coureur",
    "Runner stretch",
    "glutes",
    () => runner,
    "Place un pied loin derrière.|Avance le bassin, buste allongé.|Reviens et inverse.",
    "Step one foot far back.|Ease hips forward with a long spine.|Return and switch.",
    { ...hold, also: ["runners stretch"] },
  ),
  move(
    "seated-straddle-flow",
    "Flexion assise jambes écartées",
    "Seated wide angle flow",
    "adductors",
    (d) => seated(.015, { lean: 5 + 29 * d, legs: { hip: [95 + 29 * d, 43, 0], knee: 3 }, arms: balance(85 - 6 * d, 13) }),
    "Assieds-toi jambes écartées.|Avance le buste entre les cuisses.|Redresse-toi en inspirant.",
    "Sit with legs spread.|Hinge forward between thighs.|Inhale and sit tall.",
    { area: "stretch", tempo: "flow" },
  ),
  move(
    "single-leg-slide",
    "Glissade arrière sur un pied",
    "Single leg platform slide",
    "hamstrings",
    (d) => ({
      pelvis: [.06, .92 - .26 * d, -.04 - .18 * d],
      lean: 5 + 29 * d,
      arms: guard,
      legs: { l: foot(.13, 5), r: foot(.13, 4, -.05 - .68 * d, { tip: 43 * d }) },
    }),
    "Place le pied droit sur une piste glissante.|Fais-le reculer en pliant la jambe gauche.|Ramène le pied sans le soulever.",
    "Place the right foot on a sliding track.|Slide back as the left knee bends.|Draw it forward without lifting.",
    { props: [pad([.19, .009, .93], [-.13, .004, -.27])] },
  ),
  standingSingle,
  setup(
    {
      ...standingCurl,
      id: "machine-kneeling-leg-curl",
      fr: "Flexion à genou à la machine",
      en: "Kneeling machine leg curl",
      props: [...standingCurl.props!, pad([.21, .09, .38], [-.17, .40, -.10])],
      pose: (d, t) => {
        const p = standingCurl.pose!(d, t);
        return { ...p, bend: undefined, pelvis: [-.08, .945, 0], legs: { l: (p.legs as { l: Leg }).l, r: { hip: [11, 0, 0], knee: 90, ankle: 36 } } };
      },
    },
    "Pose le genou droit sur le support, cheville gauche sous le boudin.",
    "Rest the right knee on the support with the left ankle under the pad.",
  ),
  move(
    "dumbbell-prone-leg-curl",
    "Flexion couchée avec haltère",
    "Lying dumbbell hamstring curl",
    "hamstrings",
    (d) => prone(.02, { legs: { hip: [0, 0, 0], knee: 25 + 72 * d, ankle: 35 } }),
    "Sur le ventre, serre un haltère léger entre les pieds.|Ramène les talons vers les fesses.|Freine la descente.",
    "Lie prone and grip a light dumbbell between the feet.|Curl heels toward the hips.|Control the descent.",
    {
      view: { az: 145, el: 17 },
      gear: ["dumbbell"],
      props: [pad([.046, .22, .043], [0, .045, .095], "shinL"), ...[-.06, .15].map((y) => pad([.21, .075, .16], [0, y, .095], "shinL"))],
    },
  ),
  move(
    "strap-big-toe",
    "Jambe au ciel avec sangle",
    "Reclining big toe stretch",
    "hamstrings",
    () => supine(0, { legs: { l: { hip: [95, 4, 0], knee: 5 }, r: foot(.16, 8, .72) }, arms: { hand: [.12, .51, .07], bar: "x", palm: [0, 0, 1] } }),
    "Sur le dos, passe la sangle autour du pied gauche.|Tends la jambe vers le plafond.|Relâche puis alterne.",
    "Loop the strap around your left foot while lying back.|Extend the leg upward.|Release and change sides.",
    { ...hold, props: stretchLine },
  ),
  move(
    "standing-strap-hamstring",
    "Ischios debout avec sangle",
    "Standing strap hamstring stretch",
    "hamstrings",
    () => ({
      pelvis: [-.09, .92, 0],
      lean: 9,
      legs: { l: { hip: [79, 4, 0], knee: 5, ankle: -10 }, r: foot(.15, 6) },
      arms: { hand: [.12, 1.08, .46], bar: "x", palm: [0, 1, 0] },
    }),
    "Debout, sangle autour du pied gauche.|Lève la jambe devant toi en ramenant les orteils.|Relâche puis change de côté.",
    "Stand with strap around the left foot.|Lift the leg forward and draw toes back.|Release and switch legs.",
    { ...hold, props: stretchLine },
  ),
  move(
    "ball-seated-hamstring",
    "Ischios assis sur ballon",
    "Seated ball hamstring stretch",
    "hamstrings",
    () => seated(.51, { lean: 27, legs: { l: { foot: [.21, .1, .69], tip: -38 }, r: foot(.3, 12, .37) }, arms: guard }),
    "Assieds-toi sur le ballon.|Tends une jambe et incline le buste.|Redresse-toi et change de jambe.",
    "Sit on the ball.|Extend one leg and hinge forward.|Sit tall and switch legs.",
    { ...hold, gear: ["ball"], props: [{ type: "ball", pos: [0, 0, -.08], r: .242 }] },
  ),
  setup(
    { ...withArms(oneBar, rack), props: [back] },
    "Barre légère sur les épaules, tends une jambe devant toi.",
    "Rest a light bar across your shoulders and extend one leg forward.",
  ),
  move(
    "barbell-clean-press",
    "Épaulé développé strict",
    "Barbell clean and strict press",
    "quads",
    (_, t) => {
      const p = combination.pose!(0, t);
      if (t < .41 || t > .8) return p;
      const u = (t - .41) / .39;
      return powerJerk.pose!(0, u < .5 ? 1 - .72 * u : .64 + .72 * (u - .5));
    },
    "Pars barre au sol, dos plat.|Épaule puis développe sans impulsion.|Reviens aux épaules avant de reposer.",
    "Start over the bar with a flat back.|Clean then press without a leg drive.|Return to the shoulders and lower.",
    { gear: ["barbell"], props: [{ type: "barbell" }], tempo: "cycle", seconds: 8 },
  ),
  move(
    "barbell-jump-reverse-lunge",
    "Squat sauté et fente arrière à la barre",
    "Barbell jump squat to reverse lunge",
    "quads",
    (_, t) =>
      t < .4
        ? plyo.pose!(0, 2.5 * t)
        : t < .5
        ? hinged(34 - 30 * (10 * t - 4), 96 - 90 * (10 * t - 4), { arms: rack })
        : t < .9
        ? rearStep.pose!(Math.sin((t - .5) * Math.PI * 2.5) ** 2, t)
        : hinged(4 + 30 * (10 * t - 9), 6 + 90 * (10 * t - 9), { arms: rack }),
    "Pars en squat avec une barre légère.|Saute et amortis la réception.|Redresse-toi puis fais une fente arrière.",
    "Start in a squat with a light bar.|Jump and cushion the landing.|Stand then step back into a lunge.",
    { gear: ["barbell"], props: [back], tempo: "cycle", seconds: 6 },
  ),
  setup(
    {
      ...powerJerk,
      id: "barbell-squat-jerk",
      fr: "Jeté en squat profond",
      en: "Squat jerk",
      pose: (d, t) => {
        const p = structuredClone(powerJerk.pose!(d, t)), a = .28 * Math.min(1, Math.max(0, 1.5 - Math.abs(t - .43) / .12));
        p.pelvis![1] -= a;
        if ("hand" in p.arms) p.arms.hand[1] -= a;
        return p;
      },
    },
    "Barre aux épaules, passe en squat sous la barre après l’impulsion.",
    "Start in the front rack and drop into a deep squat under the drive.",
  ),
  move(
    "quadruped-quad-stretch",
    "Quadriceps à quatre pattes",
    "Quadruped heel-to-glute stretch",
    "quads",
    () =>
      onAllFours({
        legs: { r: { hip: [84, 4, 0], knee: 88, ankle: 60 }, l: { hip: [4, 8, 0], knee: 135, ankle: 32 } },
        arms: { r: flat(.2, .26), l: { hand: [.17, .73, -.41], bar: "x", palm: [0, 0, -1] } },
      }),
    "À quatre pattes, lève un pied.|Saisis la cheville et rapproche le talon.|Relâche puis inverse.",
    "Start on all fours and lift one foot.|Hold the ankle and draw heel in.|Release and switch.",
    hold,
  ),
);

const broad = extra.find((e) => e.id === "standing-long-jump")!;
const suspended = lunge("suspended-bulgarian-split-squat", "Fente pied arrière suspendu", "Suspended split squat", "bodyweight");
const stepLunge = step("dumbbell-step-lunge", "Montée avec fente arrière et haltères", "Dumbbell step-up to lunge", "dumbbell");
const alternatePress = sled("machine-alternating-press", "Presse à cuisses alternée", "Alternating leg press", .14, false, true);
const supportedDB = squat("dumbbell-assisted-squat", "Squat avec appui et haltère", "Supported dumbbell squat", "dumbbell");
function unstableSquat(board: boolean): Exercise {
  const e = squat(
    board ? "wobble-board-balance" : "dome-squat",
    board ? "Équilibre sur planche" : "Squat sur demi-ballon",
    board ? "Balance board hold" : "BOSU squat",
    "bodyweight",
  );
  return move(
    e.id,
    e.fr,
    e.en,
    "quads",
    (d) => ({
      pelvis: [0, 1.16 - (board ? .045 : .34) * d, -.04 - (board ? .04 : .23) * d],
      lean: 5 + (board ? 4 : 29) * d,
      legs: { foot: [.135, .22, -.045], out: 14 },
      arms: balance(72, board ? 87 : 30),
    }),
    board
      ? "Monte sur la planche, bras ouverts.|Garde les genoux souples et le regard droit.|Stabilise avant de descendre."
      : "Monte sur la face plane du demi-ballon.|Fléchis en gardant la plateforme horizontale.|Remonte lentement.",
    board
      ? "Stand on the board with arms wide.|Keep soft knees and look ahead.|Steady yourself before stepping off."
      : "Stand on the flat side of the dome.|Squat with the platform level.|Stand up slowly.",
    {
      tempo: board ? "hold" : "slow",
      up: false,
      gear: board ? ["bodyweight"] : ["ball"],
      props: board ? [{ type: "ball", pos: [0, 0, 0], r: .09 }, pad([.58, .04, .39], [0, .2, 0])] : [{ type: "dome", pos: [0, 0, 0], flip: true }],
    },
  );
}
function stepCombo(fixed: boolean): Exercise {
  return move(
    fixed ? "dumbbell-step-split-squat" : stepLunge.id,
    fixed ? "Fente statique et montée avec haltères" : stepLunge.fr,
    fixed ? "Dumbbell step-up split squat" : stepLunge.en,
    "quads",
    (d) => {
      const p = stepLunge.pose!(Math.max(0, 2 * d - 1), 0);
      if (d >= .5) return p;
      const a = 1 - 2 * d;
      return {
        ...p,
        pelvis: [0, .89 - .23 * a, -.16 - .09 * a],
        legs: {
          l: { foot: [.1, .30, .095] },
          r: foot(.1, 6, -.29 - (fixed ? 0 : .45 * a), { tip: 37 * a, foot: [.1, fixed ? 0 : .07 * Math.sin(a * Math.PI), -.29 - (fixed ? 0 : .45 * a)] }),
        },
      };
    },
    "Un pied sur la marche, haltères en main.|" + (fixed ? "Fléchis sur place puis monte sur la marche." : "Recule en fente puis monte sur la marche.") +
      "|Reviens en contrôlant.",
    "Start with one foot on the step and dumbbells at your sides.|" + (fixed ? "Dip in a split stance then step up." : "Lunge back then step onto the box.") +
      "|Step down under control.",
    { gear: stepLunge.gear, props: stepLunge.props, view: { az: 65, h: 2.45, y: 1.04 } },
  );
}
list.push(
  move(
    "backward-hop",
    "Saut en arrière",
    "Backward jump",
    "quads",
    (_, t) => {
      const p = broad.pose!(0, t), leg = p.legs as Extract<Leg, { foot: V3 }>;
      const z = leg.foot[2];
      return { ...p, pelvis: [0, p.pelvis![1], p.pelvis![2] - 1.56 * z], legs: { ...leg, foot: [.13, leg.foot[1], -.56 * z] } };
    },
    "Fléchis les genoux, bras en avant.|Saute vers l’arrière à pieds joints.|Amortis avant de te replacer.",
    "Bend knees with arms in front.|Jump backward from both feet.|Cushion the landing and reset.",
    { tempo: "cycle", seconds: 3.4, view: { az: 76 } },
  ),
  unstableSquat(true),
  unstableSquat(false),
  move(
    "side-lying-quad",
    "Quadriceps couché sur le côté",
    "Side lying quad stretch",
    "quads",
    () => {
      const p = sideLift(0);
      return {
        ...p,
        legs: { l: (p.legs as { l: Leg }).l, r: { hip: [-5, 1, 0], knee: 139, ankle: 38 } },
        arms: { l: (p.arms as { l: Arm }).l, r: { hand: [.04, .29, -.27], palm: [0, 0, -1], bar: "y", elbow: [0, -1, -1] } },
      };
    },
    "Allonge-toi sur le côté.|Saisis le pied du dessus et rapproche le talon.|Garde les genoux proches puis inverse.",
    "Lie on your side.|Take the upper foot and draw heel in.|Keep knees together and switch.",
    { ...hold, view: { az: 151, el: 21 } },
  ),
  setup(
    {
      ...suspended,
      gear: ["rings"],
      props: [box(2.12, -.65, .07, .07), rod([0, 2.1, -.65], [-.11, 2.1, -.55]), { type: "rod", from: [-.11, 2.1, -.55], to: "footR", cloth: true, r: .019 }],
    },
    "Place le pied arrière dans la sangle.",
    "Place the rear foot in the suspension strap.",
  ),
  stepCombo(false),
  stepCombo(true),
  setup(
    {
      ...supportedDB,
      props: [{ type: "dumbbells", side: "l" }, rod([-.41, 0, .32], [-.41, 1.4, .32])],
      pose: (d, t) => ({
        ...supportedDB.pose!(d, t),
        arms: { l: hang(90, { shoulder: [13 + 29 * d, 31, 0] }), r: { hand: [.41, 1.17 - .34 * d, .32], bar: "y", palm: [-1, 0, 0] } },
      }),
    },
    "Tiens un haltère à gauche et le montant à droite.",
    "Hold the dumbbell on the left and the upright on the right.",
  ),
  setup(
    { ...alternatePress, tempo: "alt", also: [] },
    "Pose un pied sur le plateau puis change de jambe à chaque répétition.",
    "Place one foot on the plate and alternate on each repetition.",
  ),
  move(
    "strap-kneeling-hip-flexor",
    "Fléchisseurs et quadriceps avec sangle",
    "Kneeling hip flexor and quad strap stretch",
    "quads",
    () =>
      kneeling({
        pelvis: [0, .485, 0],
        legs: { l: foot(.13, 0, .47), r: { hip: [-19, 4, 0], knee: 122, ankle: 42 } },
        arms: { l: onHips, r: { hand: [.23, .57, -.23], bar: "x", palm: [0, 0, -1], elbow: [1, -1, -1] } },
      }),
    "Pose le genou droit au sol, sangle au pied arrière.|Tire doucement le talon vers toi et avance le bassin.|Relâche avant de changer de jambe.",
    "Kneel on the right knee with a strap around the back foot.|Draw the heel in gently and shift hips forward.|Release before switching.",
    { ...hold, props: [pad([.34, .018, .32], [-.13, .009, -.15]), strap("handR", "footR")], view: { az: -65 } },
  ),
);

import { list as chestExercises } from "./more-chest.ts";

const vestPads = chestExercises.find((e) => e.id === "weighted-drop-push-up")!.props!.filter((p) => p.type === "pad" && p.on === "chest");
const sissy = extra.find((e) => e.id === "sissy-squat")!;
const plateGrip = byChest([.19, .13, .165], [-1, 0, 0], [.6, -1, .1], "z");
const smithToes = calves.find((e) => e.id === "smith-reverse-calf-raise")!;

// The standard dumbbell prop tracks the hands. Build a stationary dumbbell under the forefoot.
const floorBell: Prop[] = [
  rod([-.02, .063, .073], [.26, .063, .073], .016),
  ...[.012, .228].map((x) => ({ type: "box" as const, soft: true, pos: [x, 0, .073] as V3, size: [.072, .126, .126] as V3 })),
];
function edgeCalf(single: boolean): Exercise {
  const height = single ? .079 : .18, rail = single ? .52 : .43;
  return move(
    single ? "single-calf-raise-on-dumbbell" : "stair-calf-raise",
    single ? "Mollet sur un pied en appui sur haltère" : "Mollets au bord d’une marche",
    single ? "Single-leg calf raise on a dumbbell" : "Stair edge calf raise",
    "calves",
    (d) => {
      const leg: Leg = { foot: [.12, height, -.045], tip: (single ? -9 : -14) + (single ? 42 : 47) * d };
      return standing({
        pelvis: [single ? .10 : 0, 0, -.045 + .06 * d],
        balance: false,
        bend: 7,
        legs: single ? { l: leg, r: { hip: [5, 9, 0], knee: 57 } } : leg,
        arms: { l: { hand: [rail, 1.08 + height, .245], bar: "x", palm: [0, -1, 0], elbow: [.5, -1, -1] }, r: onHips },
      });
    },
    (single
      ? "Immobilise un haltère à pans plats et pose l’avant du pied gauche sur la poignée."
      : "Pose l’avant des pieds au bord de la marche, talons libres.") +
      "|Tiens la rampe et monte sur la pointe des pieds.|Redescends lentement sous le niveau de l’appui.|À éviter : rebondir en bas.",
    (single
      ? "Secure a flat-sided dumbbell and centre the ball of the left foot on its handle."
      : "Stand with the balls of both feet on the step edge and heels free.") +
      "|Hold the rail and rise onto your toes.|Lower slowly below the support.|Avoid: bouncing at the bottom.",
    {
      gear: single ? ["dumbbell"] : ["bodyweight", "box"],
      view: { az: 125, el: 10 },
      props: [
        ...single ? floorBell : [box(.18, .217, .34, .76), box(.36, .557, .34, .76)],
        rod([rail + .10, 0, .245], [rail + .10, 1.08 + height, .245], .021),
        rod([rail - .10, 1.08 + height, .245], [rail + .10, 1.08 + height, .245], .017),
      ],
    },
  );
}
list.push(
  setup(
    {
      ...sissy,
      id: "plate-sissy-squat",
      fr: "Sissy squat avec disque",
      en: "Plate-loaded sissy squat",
      also: [],
      gear: ["plate"],
      props: [{ type: "plate" }],
      a: { ...sissy.a!, arms: plateGrip },
      b: { ...sissy.b!, arms: plateGrip },
      view: { az: 68 },
    },
    "Serre le disque contre ta poitrine et soulève les talons.",
    "Hug the plate against your chest and lift your heels.",
  ),
  edgeCalf(false),
  edgeCalf(true),
  setup(
    { ...squat("vest-squat", "Squat avec gilet lesté", "Weighted vest squat", "bodyweight"), gear: ["bodyweight", "plate"], props: vestPads, load: 10 },
    "Ajuste ton gilet lesté et place les pieds à largeur d’épaules.",
    "Fasten the vest snugly and set your feet shoulder-width apart.",
  ),
  move(
    "standing-box-hamstring-stretch",
    "Ischios debout talon sur banc",
    "Standing heel-elevated hamstring stretch",
    "hamstrings",
    () => ({
      pelvis: [-.06, .935, 0],
      lean: 27,
      legs: { l: { foot: [.16, .54, .753], tip: -38 }, r: foot(.14, 5) },
      arms: onHips,
    }),
    "Pose le talon gauche sur le banc, jambe longue, pointe relevée.|Incline-toi depuis les hanches en gardant le dos droit.|Redresse-toi puis change de jambe.",
    "Rest your left heel on the bench with the leg long and toes up.|Hinge forward from the hips with a straight back.|Stand tall and switch legs.",
    { ...hold, gear: ["box"], props: [box(.43, .76, .39, .62)], view: { az: 63, el: 11 } },
  ),
  setup(
    {
      ...smithToes,
      id: "smith-toe-raise-on-block",
      fr: "Relevé de pointes sur cale à la Smith",
      en: "Smith toe raise on a block",
      props: [...smithToes.props!, box(.115, -.106, .17, .5)],
      pose: (d) => {
        const a = 16 * d * Math.PI / 180;
        return standing({
          arms: rack,
          balance: false,
          pelvis: [0, 0, -.08],
          legs: { foot: [.12, .115 + .17 * Math.sin(a), -.045 - .17 * (1 - Math.cos(a))], tip: -16 * d },
        });
      },
    },
    "Pose les talons sur une cale, avant des pieds libre, barre sur les trapèzes.",
    "Set your heels on the block with forefeet free and the bar across your traps.",
  ),
);
