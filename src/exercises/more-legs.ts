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
