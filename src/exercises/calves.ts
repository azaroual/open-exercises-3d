import type { Exercise, Gear, Pose, Prop } from "../types.ts";
import { byChest, flat, foot, hang, seated, standing } from "../postures.ts";

import { rack, grips, gripBars, pad, guard } from "./leg-kit.ts";
function raise(id: string, fr: string, en: string, gear: Gear, also: string[] = [], single = false, donkey = false): Exercise {
  const bar = gear === "barbell" || gear === "smith", machine = gear === "machine";
  const props: Prop[] = bar
    ? [{ type: "barbell", at: "back" }, ...(gear === "smith" ? [{ type: "smith" } as const] : [])]
    : gear === "dumbbell"
    ? [{ type: "dumbbells" }]
    : gear === "band"
    ? [{ type: "band", from: "feet" }]
    : [];
  if (machine) {
    for (const s of [-1, 1]) {
      props.push(pad([.03, .04, .20], [s * .205, 1.455, .16], "chest"),{ type: "pad", on: "chest", pos: [s * .17, 1.51, -.03], size: [.14, .085, .29] }, { type: "rod", from: [s * .17, 0, -.22], to: [s * .17, 1.7, -.22] });
    }
  }
  if (donkey) props.push({ type: "box", pos: [0, 0, .72], size: [.68, .79, .32] });
  const pose = (tip: number): Pose =>
    standing({
      bend: 6,
      balance: donkey ? false : tip * .0011,
      pelvis: [single ? .1 : 0, 0, donkey ? -.12 : 0],
      lean: donkey ? 65 : 2,
      legs: single ? { l: foot(.12, 4, -.045, { tip }), r: { hip: [2, 6, 0], knee: 42 } } : foot(.12, 5, -.045, { tip }),
      arms: bar
        ? rack
        : donkey
        ? flat(.24, .69, .79)
        : machine ? byChest([.205, .24, .19], [-1, 0, 0], [.3, -1, .1], "z")
        : gear === "band"
        ? byChest([.36, .16, .17], [-1, 0, 0], [.5, -1, 0], "z")
        : hang(),
    });
  return {
    id,
    fr,
    en,
    also,
    area: "calves",
    gear: [gear],
    main: ["calves"],
    props,
    a: pose(0),
    b: pose(39),
    view: { az: 80 },
    steps: {
      fr: [
        donkey ? "Penche-toi, mains sur un support stable." : single ? "Tiens en équilibre sur un pied, genou souple." : "Place tes pieds sous les hanches, genoux souples.",
        "Monte sur les pointes sans plier les genoux davantage.",
        "Repose les talons lentement.",
        "À éviter : rouler sur le bord externe du pied.",
      ],
      en: [
        donkey ? "Hinge forward with hands on a stable support." : single ? "Balance on one foot with a soft knee." : "Stand with feet hip-width apart and knees soft.",
        "Rise onto the balls of your feet, keeping the knee angle steady.",
        "Ease the heels back down.",
        "Avoid: rolling onto the outside edges.",
      ],
    },
  };
}

const seat: Prop = { type: "box", pos: [0, 0, 0], size: [.43, .41, .42], soft: true };
function sitting(id: string, fr: string, en: string, gear: Gear, also: string[] = []): Exercise {
  const one = gear === "dumbbell", machine = gear === "machine";
  const pose = (tip: number): Pose => {
    const l = foot(.15, 4, .41, { tip });
    return seated(.41, {
      lean: 20,
      legs: one ? { l, r: foot(.15, 4, .41) } : l,
      arms: machine ? guard : { hand: [one ? .15 : .26, (one ? .62 : .604) + tip * .0011, .33], bar: one ? "z" : "x", palm: [0, -1, 0], elbow: [1, 0, -1] },
    });
  };
  const props: Prop[] = [seat];
  if (machine) { for (const s of [-1, 1]) props.push({ type: "pad", pos: [s * .14, .595, .09], on: s > 0 ? "thighL" : "thighR", size: [.19, .15, .09] }); }
  else props.push(one ? { type: "dumbbells", side: "l" } : { type: "barbell", plates: "small" });
  return {
    id,
    fr,
    en,
    also,
    gear: [gear],
    area: "calves",
    main: ["calves"],
    props,
    a: pose(0),
    b: pose(37),
    view: { az: 62 },
    steps: {
      fr: [
        "Assieds-toi, charge en bas des cuisses, juste avant les genoux.",
        "Soulève les talons en gardant les orteils au sol.",
        "Redescends doucement.",
        "À éviter : rebondir en bas.",
      ],
      en: ["Sit with the load across the thighs just shy of the knees.", "Lift the heels while keeping toes down.", "Lower under control.", "Avoid: bouncing at the bottom."],
    },
  };
}
function toes(smith: boolean): Exercise {
  const pose = (angle: number): Pose =>
    standing({
      arms: rack,
      balance: angle < 0 ? -.086 : angle * .002,
      legs: foot(.12, 0, -.045, { tip: angle, foot: [.12, angle < 0 ? -angle * .0033 : 0, -.045 + Math.min(angle, 0) * .001] }),
    });
  return {
    id: smith ? "smith-reverse-calf-raise" : "barbell-rocking-calf-raise",
    en: smith ? "Smith machine reverse calf raises" : "Rocking standing calf raise",
    fr: smith ? "Relevé de pointes à la Smith" : "Bascule talons-pointes à la barre",
    area: "calves",
    gear: [smith ? "smith" : "barbell"],
    main: smith ? ["shins"] : ["calves", "shins"],
    a: pose(smith ? 0 : 30),
    b: pose(-15),
    props: smith ? [{ type: "barbell", at: "back" }, { type: "smith" }] : [{ type: "barbell", at: "back", plates: "none" }],
    view: { az: 70 },
    steps: {
      fr: [
        "Barre légère sur les trapèzes, pieds parallèles.",
        "Passe sur les talons et relève les pointes.",
        "Ramène le poids vers l’avant lentement.",
        "À éviter : perdre le contrôle en arrière.",
      ],
      en: ["Use a light bar across the traps, feet parallel.", "Shift onto the heels and raise your toes.", "Roll the weight forward slowly.", "Avoid: tipping backwards."],
    },
  };
}

const press = (d: number): Pose => {
  // Slide the seat by the change in reach at the ball of the foot.
  const angle = 29 * d, a = angle * Math.PI / 180;
  const travel = .118 * Math.sin(a) + .073 * (Math.cos(a) - 1);
  return seated(.48, { pelvis: [0, .598, -travel], legs: { hip: [95, 2, 0], knee: 10, ankle: angle - 5 }, arms: grips });
};

export const calves: Exercise[] = [
  raise("calf-raise", "Mollets debout", "Calf raise", "bodyweight", ["standing calves extension"]),
  raise("machine-standing-calf-raise", "Mollets debout à la machine", "Standing calf raises", "machine"),
  raise("smith-calf-raise", "Mollets debout à la Smith", "Standing calf raise (smith machine)", "smith", ["Smith machine calf raise"]),
  raise("dumbbell-standing-calf-raise", "Mollets debout avec haltères", "Dumbbell standing calf raise", "dumbbell", ["standing dumbbell calf raise"]),
  raise("barbell-standing-calf-raise", "Mollets debout à la barre", "Standing barbell calf raise", "barbell"),
  raise("band-calf-raise", "Mollets avec élastique", "Band calf raise", "band", ["calf raises with bands", "calf raises - with bands"]),
  raise("single-leg-calf-raise", "Mollet sur un pied", "Single-leg calf raise", "bodyweight", [], true),
  raise("donkey-calf-raise", "Mollets buste penché", "Donkey calf raises", "bodyweight", [], false, true),

  sitting("seated-calf-raise", "Mollets assis à la machine", "Seated calf raise", "machine", ["Seated calves extension"]),
  sitting("barbell-seated-calf-raise", "Mollets assis à la barre", "Barbell seated calf raise", "barbell"),
  sitting("dumbbell-seated-one-leg-calf-raise", "Mollet assis avec haltère", "Dumbbell seated one-leg calf raise", "dumbbell"),
  toes(true),
  toes(false),

  {
    id: "leg-press-calf-raise",
    en: "Calf press",
    fr: "Mollets à la presse",
    also: ["Calf press on the leg press machine"],
    area: "calves",
    gear: ["machine"],
    main: ["calves"],
    pose: press,
    props: [
      { type: "pad", on: "pelvis", size: [.47, .1, .44], pos: [0, .785, .08] },
      { type: "pad", on: "pelvis", size: [.47, .68, .09], pos: [0, 1.18, -.16] },
      ...gripBars(),
      pad([.6, .19, .08], [0, .735, .965]),
      { type: "rod", from: [0, 0, .95], to: [0, .7, .95], r: .05 },
      { type: "rod", from: [0, .39, -.32], to: [0, .39, .95], r: .04 },
    ],
    view: { az: 80 },
    steps: {
      fr: [
        "Pose l’avant des pieds au bord du plateau, jambes presque tendues.",
        "Pousse avec les pointes, genoux fixes.",
        "Laisse les talons revenir lentement.",
        "À éviter : verrouiller les genoux.",
      ],
      en: [
        "Set the balls of your feet on the platform edge, knees soft.",
        "Press through your forefeet without moving the knees.",
        "Ease the heels back slowly.",
        "Avoid: locking the knees.",
      ],
    },
  },
];
