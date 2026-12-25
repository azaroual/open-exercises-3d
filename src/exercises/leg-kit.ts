// Leg machines and movements shared by the leg exercise files. Not a list of exercises: do not register it in the catalogue.
import type { Arm, Exercise, Gear, Leg, Muscle, Pose, Prop, V3 } from "../types.ts";
import { along, byChest, flat, foot, hang, hinged, kneeling, onAllFours, prone, seated, standing, supine } from "../postures.ts";

const RAD = Math.PI / 180;
export const rack = byChest([.385, .264, -.098], [0, -.25, 1], [.35, -1, -.35]);
/** Front rack: the bar lies on the front of the shoulders, elbows high (use a barbell held in the hands). */
export const front = byChest([.28, .285, .09], [0, 1, 0], [.1, -.55, 1]);
/** Empty hands joined in front of the chest. */
export const guard = byChest([.036, .13, .24], [-1, 0, 0], [.55, -1, .1], [0, .8, -.6]);
/** One dumbbell held upright against the chest. */
export const goblet = byChest([.065, .16, .245], [-1, 0, 0], [.6, -1, .3], "y");
/** One kettlebell held by the handle with both hands, hanging in front of the chest. */
export const horns = (lean: number): Arm => byChest([.062, .15, .235], [-1, 0, 0], [.45, -1, .1], [0, Math.cos((35 + lean) * RAD), -Math.sin((35 + lean) * RAD)]);
/** Kettlebells at the shoulders, fists near the collarbones. */
export const kettleRack = byChest([.14, .20, .17], [-1, 0, 0], [.25, -1, .2], "z");
export const onHips: Arm = { hand: [.175, -.23, .03], in: "chest", palm: [-1, 0, -.3], open: true, bar: [0, .5, 1], elbow: [1, 0, -.6] };
/** Arms out for balance, hands open. */
export const balance = (lift = 60, plane = 45): Arm => ({ shoulder: [lift, plane, 0], elbow: 10, grip: 170, open: true });
/** Handles beside the seat of a machine: they move with the seat. */
export const grips: Arm = { hand: [.30, -.38, .10], in: "chest", bar: "z", palm: [-1, 0, 0], elbow: [.4, -.3, -1] };
export const gripBars = (on = "pelvis"): Prop[] => [...[-1, 1].map((s): Prop => ({ type: "pad", size: [.028, .028, .16], pos: [s * .30, .83, .07], on })), { type: "pad", size: [.60, .03, .03], pos: [0, .83, -.01], on }];
/** Fixed handles beside a fixed seat. */
export const sideGrips: Arm = { hand: [.27, .55, .03], bar: "z", palm: [-1, 0, 0], elbow: [.4, -.4, -1] };
export const back: Prop = { type: "barbell", at: "back" };
export const bells: Prop = { type: "dumbbells" };
export const box = (height: number, z: number, depth = .4, width = .53): Prop => ({ type: "box", size: [width, height, depth], pos: [0, 0, z] });
export const squatSteps = {
  fr: [
    "Écarte les pieds, pointes légèrement ouvertes, ventre ferme.",
    "Plie les jambes, genoux dans l’axe des pieds.",
    "Repousse le sol avec tout le pied.",
    "À éviter : décoller les talons ou arrondir le dos.",
  ],
  en: [
    "Set your stance with toes slightly out and brace.",
    "Sit down and back, tracking knees over toes.",
    "Drive up through the whole foot.",
    "Avoid: lifting your heels or rounding your back.",
  ],
};
export function squat(id: string, fr: string, en: string, gear: Gear, also: string[] = [], w = .18, bench = false): Exercise {
  const isFront = id.includes("front"),
    isGoblet = id.includes("goblet"),
    db = gear === "dumbbell",
    kb = gear === "kettlebell",
    band = gear === "band",
    bw = gear === "bodyweight";
  const props: Prop[] = bw
    ? []
    : db
    ? [isGoblet ? { type: "dumbbell", hold: "goblet" } : id.includes("plie") ? { type: "dumbbell", hold: "between" } : bells]
    : kb
    ? [isGoblet ? { type: "kettlebell", side: "both" } : { type: "kettlebell", hold: "rack" }]
    : band
    ? [{ type: "band", from: "feet" }]
    : [isFront ? { type: "barbell" } : back];
  if (gear === "smith") props.push({ type: "smith" });
  if (bench) props.push(box(.466, -.34, .4));
  const pose = (d: number): Pose => {
    const lean = 3 + (isFront || isGoblet || kb ? 25 : 34) * d;
    const arms: Pose["arms"] = bw
      ? guard
      : isGoblet
      ? kb ? horns(lean) : goblet
      : kb
      ? kettleRack
      : band
      ? byChest([.38, .19, .10], [-1, 0, 0], [.5, -1, .1], "z")
      : db
      ? id.includes("plie") ? { ...along(.05, .025, 90), elbow: 14 } : { shoulder: [lean + 12, 32, 0], elbow: 5, grip: 90 }
      : isFront
      ? front
      : rack;
    return standing({
      lean,
      ...(gear === "smith" ? { balance: false, pelvis: [0, 0, -.335 * d] as V3 } : {}),
      bend: 6 + (bench ? 99 : w > .24 ? 99 : 110) * d,
      legs: foot(w, w > .24 ? 36 : w < .14 ? 9 : 21),
      arms,
    });
  };
  return {
    id,
    fr,
    en,
    gear: bench ? [gear, "box"] : [gear],
    also,
    area: "legs",
    main: ["quads", "glutes"],
    help: ["adductors", "lower-back"],
    pose,
    props,
    up: false,
    steps: bench
      ? {
        fr: [squatSteps.fr[0], "Effleure le banc avec les fesses sans relâcher le ventre.", ...squatSteps.fr.slice(2)],
        en: [squatSteps.en[0], "Touch the bench lightly, staying braced.", ...squatSteps.en.slice(2)],
      }
      : squatSteps,
    view: { az: 53 },
  };
}

export function pull(id: string, fr: string, en: string, gear: Gear, also: string[] = [], bend = 20, lean = 73, w = .12): Exercise {
  const morning = id.includes("morning"), sumo = w > .25, db = gear === "dumbbell", floor = bend > 45;
  const props: Prop[] = gear === "band"
    ? [{ type: "band", from: "feet" }]
    : morning
    ? [back]
    : db
    ? [bells]
    : gear === "cable"
    ? [{ type: "cable", grip: "bar", from: [0, .12, 1.05] }]
    : gear === "smith"
    ? [{ type: "barbell" }, { type: "smith" }]
    : [{ type: "barbell" }];
  const pose = (d: number) =>
    hinged(3 + (lean - 3) * d, 5 + (bend - 5) * d, {
      balance: gear === "smith" ? .072 * d : true,
      legs: foot(w, sumo ? 37 : 7),
      arms: morning ? gear === "band" ? byChest([.22, .24, .13], [-1, 0, 0], [.4, -1, .2], "z") : rack : along(sumo ? .19 : .27, db ? .035 : .021, db ? 115 : 180),
    });
  return {
    id,
    fr,
    en,
    gear: [gear],
    also,
    area: "legs",
    main: ["hamstrings", "glutes"],
    help: floor ? ["quads", sumo ? "adductors" : "lower-back"] : ["lower-back"],
    a: pose(floor ? 1 : 0),
    b: pose(floor ? 0 : 1),
    up: floor,
    props,
    view: floor && !["cable", "dumbbell"].includes(gear) ? { az: 55, y: .82, h: 2.25 } : { az: 55 },
    steps: floor
      ? {
        fr: [
          sumo ? "Pieds larges, pointes ouvertes, saisis la barre entre les genoux." : "Rapproche les tibias de la barre, tends les bras et gaine le dos.",
          "Pousse le sol et redresse les hanches et les épaules ensemble.",
          "Recule les hanches puis plie les genoux pour reposer la charge.",
          "À éviter : tirer avec le dos arrondi.",
        ],
        en: [
          sumo ? "Take a wide stance, toes out, and grip inside the knees." : "Set shins near the bar, arms long and back braced.",
          "Push the floor away, raising hips and shoulders together.",
          "Hinge then bend the knees to set the weight down.",
          "Avoid: pulling with a rounded back.",
        ],
      }
      : {
        fr: [
          morning ? "Charge aux épaules, genoux souples." : "Garde la charge près des cuisses, genoux souples.",
          "Recule les hanches, dos neutre, jusqu’à sentir les ischios.",
          "Serre les fessiers pour revenir debout.",
          "À éviter : chercher à descendre en arrondissant le dos.",
        ],
        en: [
          morning ? "Set the load at shoulder height, knees soft." : "Keep the weight close to the thighs, knees soft.",
          "Hinge back with a neutral spine until the hamstrings stretch.",
          "Squeeze the glutes to stand.",
          "Avoid: rounding to reach lower.",
        ],
      },
  };
}

export function lunge(id: string, fr: string, en: string, gear: Gear, also: string[] = []): Exercise {
  const elevated = id.includes("elevated"),
    high = id.includes("bulgarian"),
    reverse = id.includes("reverse"),
    walk = id.includes("walking"),
    fixed = high || id.endsWith("split-squat"),
    bar = gear === "smith" || gear === "barbell";
  const props: Prop[] = bar ? [back] : gear === "dumbbell" ? [bells] : [];
  if (gear === "smith") props.push({ type: "smith" });
  if (elevated) props.push(box(.085, .04, .39));
  if (high) props.push(box(.32, -.47, .34));
  const stride = (d: number): Pose => {
    const s = fixed ? 1 : Math.min(1, d * 2.2), down = fixed ? d : Math.max(0, (d - .455) / .545), lift = .09 * Math.sin(s * Math.PI);
    const z = fixed ? 0 : reverse ? -.25 : .45;
    return {
      pelvis: [.03 * s, .950 + (elevated ? .085 * (1 - s) : 0) - .072 * s - .337 * down, z * s - (gear === "smith" ? .093 : .035) * down],
      lean: 4 + 10 * down,
      arms: bar ? rack : gear === "bodyweight" ? guard : hang(90, { shoulder: [9 + 10 * down, 49, 0] }),
      legs: {
        l: foot(.1, 5, 0, { foot: [.1, elevated ? .085 : reverse ? 0 : lift, -.045 + (reverse ? 0 : fixed ? .30 : .73) * s] }),
        r: foot(.1, 3, 0, {
          foot: [.1, high ? .32 : reverse ? lift + (elevated ? .085 * (1 - s) : 0) : 0, -.045 - (fixed ? .48 : reverse ? .73 : 0) * s],
          tip: (high ? 62 : 37) * s + 19 * down,
        }),
      },
    };
  };
  // Each walking stride passes through a feet-together position, recentered like a treadmill.
  const pose = (d: number, t: number): Pose => {
    if (!walk) return stride(d);
    const u = t * 2 % 1, p = stride(1 - Math.abs(2 * u - 1));
    if (u > .5) {
      const s = Math.min(1, (2 - 2 * u) * 2.2);
      p.pelvis![2] += .73 * (1 - s);
      const legs = p.legs as { l: Extract<Leg, { foot: V3 }>; r: Extract<Leg, { foot: V3 }> };
      legs.l.foot[2] = .685;
      legs.r.foot[2] += .73 * (1 - s);
      legs.r.foot[1] = legs.l.foot[1];
      legs.l.foot[1] = 0;
    }
    p.pelvis![2] -= .73 * u;
    if ("l" in p.legs) { for (const leg of [p.legs.l, p.legs.r]) if ("foot" in leg) leg.foot[2] -= .73 * u; }
    return p;
  };
  return {
    id,
    fr,
    en,
    gear: high || elevated ? [gear, "box"] : [gear],
    also,
    area: "legs",
    main: ["quads", "glutes"],
    help: ["adductors", "hamstrings"],
    props,
    up: false,
    pose,
    tempo: walk ? "alt" : "slow",
    seconds: walk ? 8 : 4.6,
    view: { az: 62, z: fixed || walk ? 0 : reverse ? -.3 : .34 },
    steps: {
      fr: [
        high
          ? "Pose la pointe arrière sur un banc stable."
          : fixed
          ? "Décale les pieds, talon arrière levé."
          : reverse
          ? "Fais un grand pas en arrière."
          : "Fais un grand pas en avant.",
        "Plie les deux jambes en gardant le pied avant à plat.",
        walk ? "Pousse sur la jambe avant et avance l’autre pied." : "Pousse dans le pied avant pour revenir au départ.",
        "À éviter : laisser le genou avant rentrer.",
      ],
      en: [
        high ? "Rest the rear toes on a stable bench." : fixed ? "Stagger the feet with the rear heel up." : reverse ? "Take a long step back." : "Take a long step forward.",
        "Bend both knees, keeping the front foot flat.",
        walk ? "Drive through the front foot and bring the other foot forward." : "Push through the front foot to return to the start.",
        "Avoid: letting the front knee collapse inward.",
      ],
    },
  };
}

export function step(id: string, fr: string, en: string, gear: Gear, knee = false): Exercise {
  const pose = (d: number): Pose => ({
    pelvis: [.09 * d, .89 + .355 * d, -.16 + .29 * d],
    lean: 21 - 18 * d,
    legs: {
      l: { foot: [.1, .30, .095], out: 4 },
      r: {
        foot: [
          .1,
          .30 * d + .15 * Math.sin(Math.PI * d) + (knee ? .42 * d : 0),
          -.29 + (.385 + (knee ? .39 : 0)) * Math.max(0, (d - (knee ? .24 : .46)) / (knee ? .76 : .54)),
        ],
        tip: 12 * Math.sin(Math.PI * d),
      },
    },
    arms: gear === "barbell" ? rack : gear === "dumbbell" ? { shoulder: [24 - 15 * d, 36, 0], elbow: 6, grip: 90 } : guard,
  });
  return {
    id,
    fr,
    en,
    also: [en + "s"],
    area: "legs",
    gear: [gear, "box"],
    main: ["glutes", "quads"],
    help: ["abductors"],
    props: [box(.30, .16, .41), ...gear === "barbell" ? [back] : gear === "dumbbell" ? [bells] : []],
    pose,
    view: { az: 62 },
    steps: {
      fr: [
        "Pose un pied entier sur une marche stable.",
        knee ? "Pousse sur ce pied et monte le genou opposé." : "Monte en poussant dans le pied surélevé.",
        "Contrôle la descente jusqu’au sol.",
        "À éviter : bondir avec le pied arrière.",
      ],
      en: [
        "Plant one foot fully on a solid step.",
        knee ? "Drive up and lift the opposite knee." : "Stand up through the raised foot.",
        "Control the descent back to the floor.",
        "Avoid: springing off the trailing leg.",
      ],
    },
  };
}

export function bridge(id: string, fr: string, en: string, gear: Gear, also: string[] = [], one = false): Exercise {
  const raised = id.includes("thrust"), bar = gear === "barbell", legs = foot(.135, 7, raised ? .69 : .64);
  const pose = (d: number): Pose => {
    const lean = raised ? -53 - 37 * d : -90 - 33 * d;
    const angle = lean * Math.PI / 180;
    return {
      pelvis: [0, (raised ? .50 : .126) - .49 * Math.cos(angle), -.24 - .49 * Math.sin(angle)],
      lean,
      neck: raised ? [14, 12] : [20 * d, 16 * d],
      legs: one ? { l: legs, r: { hip: [(raised ? 62 : 54) * (1 - d) + 7 * d, 3, 0], knee: 14 } } : legs,
      arms: bar ? byChest([.29, -.255, .148], [0, 0, -1], [1, -.4, -1]) : raised ? guard : flat(.30, .30, .012, [1, 0, .4]),
    };
  };
  const props: Prop[] = raised ? [box(.38, -.39, .32, .94)] : [{ type: "mat" }];
  if (bar) props.push({ type: "barbell", at: "hips" });
  return {
    id,
    fr,
    en,
    gear: raised ? [gear, "box"] : [gear],
    also,
    area: "glutes",
    main: ["glutes"],
    help: ["hamstrings", "abs"],
    props,
    pose,
    view: { az: 66 },
    steps: {
      fr: [
        raised ? "Cale le haut du dos sur un banc stable, pieds à plat." : "Allonge-toi sur le dos et rapproche les talons des fesses.",
        one ? "Pousse sur un pied, bassin de niveau." : "Pousse dans les pieds et serre les fessiers pour lever le bassin.",
        "Redescends lentement en gardant les côtes basses.",
        "À éviter : finir en cambrant les lombaires.",
      ],
      en: [
        raised ? "Brace your upper back against a stable bench, feet flat." : "Lie on your back and draw the heels toward your hips.",
        one ? "Push through one foot, keeping the hips level." : "Drive through the feet and squeeze the glutes to lift the hips.",
        "Lower slowly with ribs down.",
        "Avoid: arching the lower back at the top.",
      ],
    },
  };
}

export const pad = (size: V3, pos: V3, on?: string, tilt = 0): Prop => ({ type: "pad", size, pos, on, tilt });
export const rod = (from: V3, to: V3, r = .03): Prop => ({ type: "rod", from, to, r });
/** Where the body and the foot plate go on a machine that slides in a straight line.
 * push = direction of the push, in degrees from straight down towards the front; sole = direction the soles face; from = middle of the ankles. */
export type Rail = { push: number; sole: number; lean: number; from: V3; w?: number };
const dir = (deg: number): V3 => [0, -Math.cos(deg * RAD), Math.sin(deg * RAD)];
const plus = (a: V3, ...more: [number, V3][]): V3 => more.reduce<V3>((p, [k, v]) => [p[0] + k * v[0], p[1] + k * v[1], p[2] + k * v[2]], a);
/** Legs pushing on a fixed plate, the body slides. */
export function onRail({ push, sole, lean, from, w = .16 }: Rail, knee: number): { pelvis: V3; lean: number; legs: Leg } {
  const out = Math.atan((w - .09) / .81), long = .84 * Math.cos(knee / 2 * RAD) * Math.cos(out), c = Math.cos(lean * RAD), s = Math.sin(lean * RAD);
  const hip: V3 = [0, -.03 * c - .005 * s, -.03 * s + .005 * c];
  return { pelvis: plus(from, [-long, dir(push)], [-1, hip]), lean, legs: { hip: [push + knee / 2 + lean, out / RAD, 0], knee, ankle: push - knee / 2 - sole } };
}
/** The foot plate for these legs: its surface touches the soles. */
export const footPlate = ({ sole, from }: Rail, size: V3 = [.72, .56, .06]): Prop => pad(size, plus(from, [.085 + size[2] / 2, dir(sole)], [.04, dir(sole + 90)]), undefined, 90 - sole);

export function sled(id: string, fr: string, en: string, w = .16, hack = false, one = false, also: string[] = []): Exercise {
  const rail: Rail = hack ? { push: 38, sole: 16, lean: -38, from: [0, .30, .50], w } : { push: 90, sole: 67, lean: -15, from: [0, .62, .86], w };
  const props: Prop[] = hack
    ? [pad([.41, .74, .08], [0, 1.18, -.18], "pelvis"), footPlate(rail, [.66, .46, .05])]
    : [
      pad([.46, .08, .36], [0, .80, .03], "pelvis", 15),
      pad([.44, .72, .08], [0, 1.19, -.18], "pelvis"),
      footPlate(rail),
      rod([0, 0, .97], [0, .42, .97], .045),
      ...gripBars(),
    ];
  for (const s of [-1, 1]) {
    if (hack) {
      const u = dir(218), back = plus([s * .15, .30, .50], [.30, dir(-52)]);
      props.push(rod(plus(back, [.02, u]), plus(back, [1.72, u]), .02), rod([s * .15, 0, plus(back, [1.62, u])[2]], plus(back, [1.62, u]), .02));
      props.push(pad([.12, .085, .30], [s * .155, 1.515, -.03], "chest"), pad([.028, .028, .17], [s * .20, 1.455, .165], "chest"));
    } else props.push(rod([s * .17, .30, -.55], [s * .17, .30, .96]), rod([s * .17, 0, -.45], [s * .17, .30, -.45]));
  }
  const pose = (d: number): Pose => {
    const p = onRail(rail, 12 + (hack ? 86 : 94) * d);
    return {
      ...p,
      neck: hack ? [10, 8] : undefined,
      legs: one ? { l: p.legs, r: { hip: [75, 6, 0], knee: 90 } } : p.legs,
      arms: hack ? byChest([.20, .245, .20], [-1, 0, 0], [.3, -1, .1], "z") : grips,
    };
  };
  return {
    id,
    fr,
    en,
    also,
    area: "legs",
    gear: ["machine"],
    main: ["quads", "glutes"],
    help: ["adductors"],
    props,
    pose,
    up: false,
    view: hack ? { az: 66, el: 9 } : { az: 60, el: 14 },
    steps: {
      fr: [
        hack ? "Dos au chariot, épaules sous les coussins." : "Dos au dossier, pied actif à plat sur le plateau.",
        "Fléchis les genoux tant que le bassin reste en appui.",
        "Repousse en gardant les talons en contact.",
        "À éviter : bloquer les genoux en extension.",
      ],
      en: [
        hack ? "Set your back on the sled and shoulders under the pads." : "Brace against the backrest with the working foot flat on the plate.",
        "Bend the knees while keeping the pelvis supported.",
        "Push away, maintaining heel contact.",
        "Avoid: locking out the knees.",
      ],
    },
  };
}

export const seat: Prop[] = [
  pad([.48, .1, .47], [0, .505, .12]),
  pad([.45, .72, .08], [0, .93, -.255], undefined, -14),
  rod([0, 0, .1], [0, .47, .1], .045),
  rod([-.32, .03, .1], [.32, .03, .1]),
  rod([-.27, .55, -.06], [-.27, .55, .12], .014),
  rod([.27, .55, -.06], [.27, .55, .12], .014),
  rod([-.27, .50, -.04], [.27, .50, -.04], .014),
  rod([-.27, .50, -.04], [-.27, .55, -.04], .014),
  rod([.27, .50, -.04], [.27, .55, -.04], .014),
];
export function kneeMachine(id: string, fr: string, en: string, also: string[], one = false): Exercise {
  const lying = id.includes("lying"), stand = id.includes("standing"), extend = id.includes("extension");
  const props: Prop[] = lying
    ? [pad([.43, .11, 1.19], [0, .495, .015]), rod([0, 0, .1], [0, .45, .1], .05), rod([-.24, .49, .5], [.24, .49, .5], .014)]
    : stand
    ? [
      pad([.40, .24, .08], [-.08, 1.12, .30]),
      rod([-.08, 0, .34], [-.08, 1.1, .34]),
      rod([-.40, .03, .30], [.24, .03, .30]),
      ...[-.36, .20].flatMap((x) => [rod([x, 1.02, .34], [x, 1.22, .34], .014), rod([x, 1.02, .34], [-.08, 1.02, .34], .014)]),
    ]
    : [...seat];
  for (const s of one ? [1] : [1, -1]) props.push(pad([.18, .095, .095], [s * .14, .16, extend ? .065 : -.11], s === 1 ? "shinL" : "shinR"));
  if (!lying && !stand && !extend) props.push(pad([.44, .08, .13], [0, .772, .28]), ...[-.25, .25].map((x) => rod([x, .50, .28], [x, .80, .28], .014)));
  const pose = (d: number): Pose => {
    const knee = extend ? 94 - 84 * d : 9 + 96 * d;
    const leg = (k: number): Leg => ({ hip: [lying ? 0 : stand ? 11 : 76, 4, 0], knee: k, ankle: stand ? -15 : 0 });
    const legs = one ? { l: leg(knee), r: stand ? foot(.12) : leg(extend ? 94 : 9) } : leg(knee);
    if (lying) return prone(.55, { legs, arms: { hand: [.25, .49, .5], palm: [-1, 0, 0], elbow: [1, -1, -1] } });
    if (stand) return standing({ lean: 11, legs, arms: { l: { hand: [.20, 1.13, .34], bar: "y", palm: [-1, 0, 0], elbow: [.4, -1, -.3] }, r: { hand: [.36, 1.13, .34], bar: "y", palm: [-1, 0, 0], elbow: [.4, -1, -.3] } }, pelvis: [-.08, 0, 0], balance: false });
    return seated(.556, { lean: -14, legs, arms: sideGrips });
  };
  return {
    id,
    fr,
    en,
    also,
    area: "legs",
    gear: ["machine"],
    main: extend ? ["quads"] : ["hamstrings"],
    props,
    pose,
    view: { az: 62 },
    steps: {
      fr: [
        extend ? "Place le rouleau devant le tibia." : "Cale le rouleau derrière la cheville.",
        extend ? "Tends un genou sans déplacer la cuisse." : "Ramène le talon vers la fesse, bassin fixe.",
        "Reviens lentement sans lâcher la charge.",
        "À éviter : décoller les hanches.",
      ],
      en: [
        extend ? "Set the pad in front of the shin." : "Set the pad just above the back of the heel.",
        extend ? "Straighten one knee with the thigh still." : "Curl the heel toward the glutes, pelvis still.",
        "Return slowly under tension.",
        "Avoid: lifting the hips.",
      ],
    },
  };
}
export function hips(out: boolean): Exercise {
  const props = [...seat];
  for (const s of [-1, 1]) props.push(pad([.075, .18, .21], [s * (out ? .215 : .005), .59, 0], s === 1 ? "thighL" : "thighR"));
  const pose = (d: number): Pose => seated(.556, { lean: -14, arms: sideGrips, legs: { hip: [76, 5 + 34 * (out ? d : 1 - d), 0], knee: 90 } });
  return {
    id: out ? "machine-hip-abduction" : "machine-hip-adduction",
    fr: out ? "Abducteurs à la machine" : "Adducteurs à la machine",
    en: out ? "Hip abductor machine" : "Hip adductor machine",
    also: [out ? "thigh abductor" : "thigh adductor"],
    area: "legs",
    gear: ["machine"],
    main: out ? ["abductors"] : ["adductors"],
    props,
    pose,
    view: { az: 25, el: 22, y: .72, h: 1.85 },
    steps: {
      fr: [
        "Assieds-toi au fond, cuisses contre les coussins.",
        out ? "Écarte les genoux sans bouger le bassin." : "Rapproche les genoux sans élan.",
        "Contrôle le retour.",
        "À éviter : forcer l’écartement.",
      ],
      en: [
        "Sit back with thighs against the pads.",
        out ? "Spread your knees with hips still." : "Bring the knees together smoothly.",
        "Resist the return.",
        "Avoid: forcing the stretch.",
      ],
    },
  };
}

export function nordic(id: string, fr: string, en: string, also: string[], reverse = false, squat = false, machine = false): Exercise {
  const h = machine ? .68 : reverse || squat ? .035 : 0;
  const pose = (d: number): Pose => {
    const tilt = (reverse ? -26 : squat ? -47 : 51) * d, a = tilt * Math.PI / 180;
    return kneeling({
      pelvis: [0, h + .08 + .425 * Math.cos(a), .425 * Math.sin(a)],
      lean: squat ? 29 * d : tilt,
      arms: squat ? rack : guard,
      neck: [0, 0],
      legs: { hip: [squat ? 76 * d : 0, 3, 0], knee: 90 - tilt, ankle: 72 },
    });
  };
  const props: Prop[] = machine ? [box(h, -.19, .67)] : h ? [pad([.6, h, .75], [0, h / 2, -.18])] : [{ type: "mat" }];
  if (squat) props.push(back);
  if (!reverse && !squat) props.push(pad([.51, .1, .14], [0, h + .18, -.34]), rod([-.24, h, -.34], [-.24, h + .18, -.34]), rod([.24, h, -.34], [.24, h + .18, -.34]));
  return {
    id,
    fr,
    en,
    also,
    area: "legs",
    gear: [machine ? "machine" : squat ? "barbell" : "bodyweight"],
    main: [squat ? "glutes" : reverse ? "quads" : "hamstrings"],
    props,
    pose,
    up: false,
    view: { az: 68 },
    steps: {
      fr: [
        reverse || squat ? "À genoux sur un tapis, serre le ventre." : "À genoux, bloque les chevilles sous un support solide.",
        squat ? "Recule les fesses vers les talons." : reverse ? "Incline le corps en arrière, hanches tendues." : "Freine la chute vers l’avant, hanches tendues.",
        "Reviens à genoux sans élan.",
        "À éviter : dépasser l’amplitude que tu contrôles.",
      ],
      en: [
        reverse || squat ? "Kneel on padding and brace." : "Kneel with ankles secured under a solid anchor.",
        squat ? "Sit back toward the heels." : reverse ? "Lean back with hips extended." : "Resist the forward lean, keeping hips extended.",
        "Return to tall kneeling smoothly.",
        "Avoid: going beyond the range you can control.",
      ],
    },
  };
}
export function kick(id: string, fr: string, en: string, also: string[], side = false, straight = false, band = false): Exercise {
  const pose = (d: number) =>
    onAllFours({
      legs: {
        r: { hip: [84, 4, 0], knee: 88, ankle: 68 },
        l: { hip: [side ? 84 : straight ? 16 - 25 * d : 74 - 81 * d, side ? 5 + 49 * d : 5, 0], knee: straight ? 6 : 90, ankle: side ? 60 : straight ? 15 : 35 * (1 - d) },
      },
    });
  return {
    id,
    fr,
    en,
    also,
    area: "glutes",
    gear: [band ? "band" : "bodyweight"],
    main: [side ? "abductors" : "glutes"],
    help: ["abs"],
    props: band ? [{ type: "band", from: "feet", to: "ankles" }] : [{ type: "mat" }],
    pose,
    view: { az: 115 },
    steps: {
      fr: [
        "À quatre pattes, mains sous les épaules.",
        side ? "Ouvre un genou sur le côté." : "Pousse le talon vers l’arrière et le haut.",
        "Redescends lentement, bassin stable.",
        "À éviter : tourner les hanches ou creuser le dos.",
      ],
      en: [
        "Start on all fours, hands under shoulders.",
        side ? "Open one knee to the side." : "Drive the heel back and up.",
        "Lower slowly with hips square.",
        "Avoid: rotating the pelvis or arching the back.",
      ],
    },
  };
}

export function ankleWork(id: string, fr: string, en: string, main: Muscle, band = false, also: string[] = []): Exercise {
  const out = main === "abductors", ad = main === "adductors", kick = main === "glutes", flex = main === "quads";
  const props: Prop[] = band
    ? [{ type: "band", from: "feet", to: "ankles" }]
    : [{ type: "cable", grip: "ankle", side: "l", from: out ? [-1, .1, .15] : ad ? [1, .1, .16] : [.16, .11, flex ? -1 : .80] }, ...kick ? [rod([-.24, 1.08, .55], [.24, 1.08, .55], .016), rod([-.10, 1.08, .55], [-.10, 1.08, .88], .016)] : []];
  const pose = (d: number): Pose =>
    standing({
      pelvis: [-.105, 0, 0],
      bend: 9,
      lean: kick ? 21 : 4,
      arms: kick && !band ? { hand: [.19, 1.08, .55], bar: "x", palm: [0, -1, 0], elbow: [.5, -1, -.4] } : onHips,
      legs: {
        r: foot(.12, 2, -.045),
        l: { hip: [kick ? 24 - 39 * d : flex ? 11 + 56 * d : 22, out ? 7 + 33 * d : ad ? 32 - 39 * d : 7, 0], knee: flex ? 23 + 42 * d : 17, ankle: -14 },
      },
    });
  return {
    id,
    fr,
    en,
    also,
    area: "legs",
    gear: [band ? "band" : "cable"],
    main: [main],
    props,
    pose,
    view: { az: kick || flex ? 70 : 18 },
    steps: {
      fr: [
        band ? "Passe une boucle autour des chevilles." : "Fixe la sangle à la cheville et prends appui sur l’autre jambe.",
        out
          ? "Écarte la jambe sans incliner le tronc."
          : ad
          ? "Ramène la jambe devant le pied d’appui."
          : kick
          ? "Pousse le talon en arrière, bassin fixe."
          : "Monte le genou devant toi.",
        "Reviens doucement sous tension.",
        "À éviter : balancer le bassin.",
      ],
      en: [
        band ? "Loop the band around your ankles." : "Fasten the ankle cuff and stand on the opposite leg.",
        out
          ? "Lift the leg sideways with the trunk still."
          : ad
          ? "Draw the leg across in front of the supporting foot."
          : kick
          ? "Push the heel back, pelvis still."
          : "Raise the knee in front of you.",
        "Return slowly under tension.",
        "Avoid: swinging the hips.",
      ],
    },
  };
}

export function unilateral(id: string, fr: string, en: string, gear: Gear, also: string[] = []): Exercise {
  const hinge = id.includes("deadlift"), high = id.includes("box"), kb = gear === "kettlebell", db = gear === "dumbbell";
  const props: Prop[] = high ? [box(.5, -.4, .42)] : kb ? [{ type: "kettlebell", side: hinge ? "r" : "both" }] : db ? [bells] : [];
  const pose = (d: number): Pose => {
    const lean = 5 + (hinge ? 65 : 34) * d;
    const arms: Arm = { shoulder: [lean + 4, 10, 0], elbow: 6, grip: 90 };
    return standing({
      pelvis: [kb && hinge ? .14 : .1, 0, 0],
      lean,
      bend: 10 + (hinge ? 11 : high ? 86 : 104) * d,
      legs: { l: foot(.1, 6), r: { hip: [hinge ? 3 : 33 + lean + 44 * d, 7, 0], knee: hinge ? 26 - 16 * d : 10, ankle: hinge ? -19 : 0 } },
      arms: hinge ? db || kb ? arms : { ...arms, open: true } : kb ? horns(lean) : { shoulder: [85 + lean, 5, 0], elbow: 9, grip: 160, open: true },
    });
  };
  return {
    id,
    fr,
    en,
    gear: [gear],
    also,
    area: "legs",
    main: hinge ? ["hamstrings", "glutes"] : ["quads", "glutes"],
    help: ["abductors"],
    props,
    pose,
    up: false,
    view: { az: 62 },
    steps: {
      fr: [
        "Prends appui sur un pied, bassin de face.",
        hinge ? "Bascule le buste en avançant les épaules et en tendant la jambe libre derrière." : "Descends sur une jambe, jambe libre devant.",
        "Pousse dans le pied pour te redresser.",
        "À éviter : tourner le bassin ou laisser le genou rentrer.",
      ],
      en: [
        "Balance on one foot, hips square.",
        hinge ? "Hinge forward and reach the free leg behind you." : "Sit down on one leg with the other leg in front.",
        "Press through the foot to stand.",
        "Avoid: rotating the pelvis or letting the knee cave in.",
      ],
    },
  };
}
export function lateral(bar: boolean): Exercise {
  const pose = (d: number): Pose => standing({ pelvis: [.35 * d, 0, 0], lean: 5 + 29 * d, bend: 6, legs: foot(.40, 20), arms: bar ? rack : guard });
  return {
    id: bar ? "barbell-side-split-squat" : "lateral-squat",
    fr: bar ? "Fente latérale à la barre" : "Fente latérale statique",
    en: bar ? "Barbell side split squat" : "Lateral squat",
    also: bar ? [] : ["side lunge"],
    area: "legs",
    main: ["quads", "adductors"],
    help: ["glutes"],
    gear: [bar ? "barbell" : "bodyweight"],
    view: bar ? { az: 35, w: 2.9 } : { az: 35 },
    props: bar ? [back] : [],
    pose,
    up: false,
    steps: {
      fr: ["Prends un appui très large.", "Assieds-toi sur une hanche, jambe opposée tendue.", "Repousse le sol pour te recentrer.", "À éviter : laisser le talon se lever."],
      en: ["Take a wide stance.", "Sit back over one hip while the other leg stays long.", "Push back to center.", "Avoid: letting the heel lift."],
    },
  };
}

export function heels(ball: boolean): Exercise {
  const pose = (d: number): Pose => {
    const tilt = ball ? 1 + 23 * d : 7 + 22 * d;
    return supine(0, {
      pelvis: [0, .124 + .49 * Math.sin(tilt * Math.PI / 180), -.34 + .49 * Math.cos(tilt * Math.PI / 180)],
      lean: -90 - tilt,
      neck: [tilt * .58, tilt * .55],
      arms: ball ? flat(.30, .16, .012, [1, 0, .4]) : flat(.30, .16, .012, [1, 0, .4]),
      legs: { foot: [.095, ball ? .652 : .108 * (1 - d), ball ? .77 : .97 - .44 * d], tip: ball ? -46 : -38 * (1 - d), out: 0 },
    });
  };
  return {
    id: ball ? "ball-hip-bridge" : "sliding-leg-curl",
    fr: ball ? "Pont fessier sur ballon" : "Flexion des jambes glissée",
    en: ball ? "Physioball hip bridge" : "Sliding hamstring curl",
    also: ball ? ["Swiss ball bridge"] : ["platform hamstring slides"],
    gear: [ball ? "ball" : "bodyweight"],
    area: "legs",
    main: ball ? ["glutes", "hamstrings"] : ["hamstrings"],
    props: ball ? [{ type: "ball", r: .27, pos: [0, 0, .92] }] : [{ type: "mat" }],
    pose,
    view: { az: 72 },
    steps: {
      fr: [
        ball ? "Pose les talons sur le ballon, dos au sol." : "Sur le dos, pose les talons sur une surface glissante.",
        ball ? "Appuie dans le ballon pour soulever le bassin." : "Ramène les talons en soulevant le bassin.",
        "Reviens lentement, ventre serré.",
        "À éviter : creuser les lombaires.",
      ],
      en: [
        ball ? "Lie back with heels on the ball." : "Lie back with heels on a sliding surface.",
        ball ? "Press down on the ball to lift your hips." : "Draw the heels in as the hips rise.",
        "Return slowly, staying braced.",
        "Avoid: arching your lower back.",
      ],
    },
  };
}
export function through(band: boolean): Exercise {
  const pose = (d: number) => hinged(5 + 64 * d, 12 + 21 * d, { legs: foot(.31, 29), arms: byChest([.05, -.31 + .06 * d, .15 + .10 * d], [-1, 0, 0], [.05, -1, .3], "y") });
  return {
    id: band ? "band-pull-through" : "cable-pull-through",
    fr: band ? "Extension de hanches à l’élastique bas" : "Extension de hanches à la poulie basse",
    en: band ? "Band pull through" : "Cable pull through",
    also: band ? ["band good morning (pull through)"] : ["pull through"],
    area: "glutes",
    gear: [band ? "band" : "cable"],
    main: ["glutes", "hamstrings"],
    props: band ? [{ type: "band", from: [.05, .14, -1.3] }] : [{ type: "cable", grip: "rope", from: [0, .14, -1.3] }],
    pose,
    up: false,
    view: { az: 63 },
    steps: {
      fr: [
        "Dos à l’ancrage, saisis la résistance entre les jambes.",
        "Pousse les hanches en arrière, genoux souples.",
        "Serre les fesses pour te redresser.",
        "À éviter : tirer avec les bras.",
      ],
      en: [
        "Face away from the anchor and grip between your legs.",
        "Push your hips back with soft knees.",
        "Stand by squeezing your glutes.",
        "Avoid: pulling with your arms.",
      ],
    },
  };
}
export function hyper(flutter: boolean): Exercise {
  const pose = (d: number): Pose =>
    prone(.81, {
      neck: [-7, -7],
      arms: { hand: [.26, .75, .41], palm: [-1, 0, 0], elbow: [1, -1, -1] },
      legs: { l: { hip: [flutter ? 20 - 26 * d : 56 - 56 * d, 5, 0], knee: 6, ankle: 30 }, r: { hip: [flutter ? -6 + 26 * d : 56 - 56 * d, 5, 0], knee: 6, ankle: 30 } },
    });
  return {
    id: flutter ? "prone-flutter-kicks" : "reverse-hyperextension",
    fr: flutter ? "Battements ventraux sur banc" : "Extension inversée sur banc",
    en: flutter ? "Prone flutter kicks" : "Reverse hyperextension",
    also: flutter ? ["flutter kicks"] : [],
    area: "glutes",
    gear: [flutter ? "bench" : "machine"],
    main: ["glutes", "hamstrings"],
    help: ["lower-back"],
    props: [pad([.46, .12, .8], [0, .75, .18]), rod([0, 0, .2], [0, .7, .2], .06), rod([-.27, .75, .41], [.27, .75, .41], .016)],
    pose,
    view: { az: 115 },
    tempo: flutter ? "flow" : "slow",
    steps: {
      fr: [
        "Pose le ventre sur le banc, hanches au bord.",
        flutter ? "Bats des jambes en alternance depuis les hanches." : "Lève les jambes dans l’axe du corps.",
        "Redescends avec contrôle.",
        "À éviter : cambrer pour aller plus haut.",
      ],
      en: [
        "Lie face down with hips at the edge.",
        flutter ? "Alternate small kicks from the hips." : "Raise both legs into line with the body.",
        "Lower under control.",
        "Avoid: arching to lift higher.",
      ],
    },
  };
}

export function jump(weighted: boolean): Exercise {
  const pose = (_: number, t: number): Pose => {
    const phase = Math.abs(2 * t - 1), flight = Math.max(0, 1 - (phase / .26) ** 2), dip = Math.min(1, Math.max(0, (phase - .26) / .53));
    return standing({
      bend: 7 + 89 * dip,
      lean: 3 + 31 * dip,
      legs: foot(.16, 12, 0, { foot: [.16, .135 * flight, -.045], tip: 24 * Math.max(0, 1 - phase / .38) }),
      arms: weighted ? rack : { shoulder: [118 - 94 * dip, 29, 0], elbow: 14, grip: 90 },
    });
  };
  return {
    id: weighted ? "barbell-jump-squat" : "jump-squat",
    fr: weighted ? "Squat sauté avec barre légère" : "Squat sauté",
    en: weighted ? "Weighted jump squat" : "Jump squat",
    also: weighted ? [] : ["freehand jump squat"],
    area: "legs",
    gear: [weighted ? "barbell" : "bodyweight"],
    main: ["quads", "glutes"],
    help: ["calves"],
    tempo: "cycle",
    seconds: 1.55,
    pose,
    props: weighted ? [{ type: "barbell", at: "back", plates: "none" }] : [],
    view: { az: 53 },
    steps: {
      fr: [
        weighted ? "Maintiens une barre très légère contre les trapèzes." : "Place tes pieds un peu plus larges que les hanches.",
        "Fléchis puis pousse vite pour sauter.",
        "Amortis en pliant les genoux et les hanches.",
        "À éviter : atterrir jambes raides.",
      ],
      en: [
        weighted ? "Hold a very light bar snug against the traps." : "Stand just wider than hip width.",
        "Dip and push fast to jump.",
        "Land softly through knees and hips.",
        "Avoid: landing on stiff legs.",
      ],
    },
  };
}
export const monster: Exercise = {
  id: "band-monster-walk",
  fr: "Marche diagonale avec élastique",
  en: "Monster walk",
  area: "legs",
  gear: ["band"],
  main: ["abductors", "glutes"],
  props: [{ type: "band", from: "feet", to: "ankles" }],
  tempo: "cycle",
  seconds: 3,
  pose: (_, t) => {
    const stride = (u: number): Leg => {
      const f = u % 1, h = Math.max(0, Math.sin(2 * Math.PI * f));
      return { foot: [.19 + .105 * h, .066 * h, f < .5 ? -.21 + .7 * f : .49 - .7 * f], out: 12 };
    };
    return standing({ bend: 39, lean: 19, arms: guard, pelvis: [-.13 * Math.sin(2 * Math.PI * t), 0, 0], legs: { l: stride(t), r: stride(t + .5) } });
  },
  steps: {
    fr: [
      "Élastique aux chevilles, reste en demi-squat.",
      "Avance un pied en diagonale vers l’extérieur.",
      "Alterne en maintenant la tension.",
      "À éviter : rapprocher les genoux.",
    ],
    en: ["Loop a band at the ankles and hold a shallow squat.", "Step forward and outward.", "Alternate while keeping the band taut.", "Avoid: letting knees drift inward."],
  },
};
export const bandCurl: Exercise = {
  id: "seated-band-leg-curl",
  fr: "Flexion assise avec élastique",
  en: "Seated band hamstring curl",
  area: "legs",
  gear: ["band", "box"],
  main: ["hamstrings"],
  props: [box(.46, 0, .42), { type: "band", from: "feet", to: "ankles" }],
  pose: (d) => seated(.46, { arms: guard, legs: { l: { hip: [90, 5, 0], knee: 36 + 69 * d }, r: { hip: [90, 5, 0], knee: 9 } } }),
  view: { az: 63 },
  steps: {
    fr: [
      "Assieds-toi avec une boucle aux chevilles, une jambe tendue.",
      "Tire le talon opposé sous le siège.",
      "Reviens en freinant.",
      "À éviter : déplacer la jambe qui tient l’élastique.",
    ],
    en: ["Sit with a loop around the ankles, one leg extended.", "Pull the other heel under the seat.", "Ease back under control.", "Avoid: moving the anchor leg."],
  },
};

export function resisted(base: Exercise, id: string, fr: string, en: string): Exercise {
  const sumo = id.includes("sumo");
  return {
    ...base,
    id,
    fr,
    en,
    also: [],
    gear: [...base.gear, "band"],
    props: sumo ? [...base.props!, { type: "band", from: "feet" }] : [...base.props!, { type: "band", from: [.52, .05, 0] }, ...[-.52, .52].flatMap((x) => [box(.05, 0, .30, .12), rod([x, .05, -.10], [x, .05, .10], .016)].map((q) => q.type === "box" ? { ...q, pos: [x, 0, 0] as V3 } : q))],
    steps: sumo
      ? {
        fr: ["Bloque les bandes sous les pieds et tiens-les contre la barre.", ...base.steps.fr.slice(1)],
        en: ["Secure bands under both feet and grip their ends against the bar.", ...base.steps.en.slice(1)],
      }
      : {
        fr: ["Fixe une bande au sol de chaque côté et tiens-la contre la barre.", ...base.steps.fr.slice(1)],
        en: ["Anchor a band to the floor on each side and hold it against the bar.", ...base.steps.en.slice(1)],
      },
  };
}
export const overhead: Exercise = {
  id: "kettlebell-overhead-squat",
  fr: "Squat avec kettlebell au-dessus de la tête",
  en: "One-arm overhead kettlebell squat",
  also: ["one-arm overhead kettlebell squats"],
  area: "legs",
  gear: ["kettlebell"],
  main: ["quads", "glutes"],
  help: ["abs", "front-delts"],
  props: [{ type: "kettlebell", side: "l", hold: "rack" }],
  up: false,
  pose: (d) => {
    const lean = 4 + 21 * d, l = lean * RAD;
    return standing({
      lean,
      bend: 8 + 94 * d,
      legs: foot(.22, 26),
      arms: { l: byChest([.20, .24 + .595 * Math.cos(l), -.595 * Math.sin(l)], [0, Math.sin(l), Math.cos(l)], [1, 0, -.3]), r: { shoulder: [72, 76, 0], elbow: 11, grip: 170, open: true } },
    });
  },
  steps: {
    fr: ["Stabilise la kettlebell au-dessus de l’épaule, bras tendu.", ...squatSteps.fr.slice(1)],
    en: ["Steady the bell directly above your shoulder with a long arm.", ...squatSteps.en.slice(1)],
  },
};
export function leverage(machine: boolean): Exercise {
  const pose = (d: number) => hinged(4 + 46 * d, 7 + 74 * d, { arms: { shoulder: [12 + 39 * d, machine ? 45 - 20 * d : 12, 0], elbow: 5, grip: 90 }, legs: foot(.135, 11) });
  return {
    id: machine ? "leverage-deadlift" : "dumbbell-deadlift",
    fr: machine ? "Soulevé de terre à leviers" : "Soulevé de terre avec haltères",
    en: machine ? "Leverage deadlift" : "Dumbbell deadlift",
    area: "legs",
    gear: [machine ? "machine" : "dumbbell"],
    main: ["glutes", "quads"],
    help: ["hamstrings", "lower-back"],
    a: pose(1),
    b: pose(0),
    view: { az: 55 },
    props: machine
      ? [{ type: "lever", pivot: [.34, .27, -1.05], to: "hands", r: .028 }, rod([-.35, .27, -1.05], [.35, .27, -1.05]), rod([0, 0, -1.05], [0, .27, -1.05], .06)]
      : [bells],
    steps: {
      fr: [
        "Fléchis les jambes et saisis les poignées, paumes face à face.",
        "Pousse le sol en gardant les bras longs.",
        "Recule les hanches et fléchis les genoux pour redescendre.",
        "À éviter : arrondir les lombaires.",
      ],
      en: [
        "Bend your legs and grip the handles with palms facing in.",
        "Push the floor away with arms long.",
        "Hinge and bend the knees to lower.",
        "Avoid: rounding the lower back.",
      ],
    },
  };
}
export const smithPistol: Exercise = {
  ...unilateral("smith-pistol-squat", "Squat pistolet guidé", "Smith machine pistol squat", "smith"),
  props: [back, { type: "smith" }],
  pose: (d) =>
    standing({
      balance: false,
      pelvis: [.10, 0, -.12 * d],
      lean: 4 + 12 * d,
      bend: 6 + 92 * d,
      arms: rack,
      legs: { l: foot(.1, 6, .036), r: { hip: [40 + 52 * d, 6, 0], knee: 9 } },
    }),
};

export function assisted(base: Exercise, id: string, fr: string, en: string): Exercise {
  const dead = id.includes("deadlift"), x = dead ? .50 : .39, z = dead ? .34 : 0, X = dead ? .58 : .51;
  const props: Prop[] = [...base.props!, rod([-X, 2.1, z], [X, 2.1, z]), { type: "band", from: [x, 2.1, z] }];
  for (const s of [-1, 1]) {
    props.push(rod([s * X, 0, -.52], [s * X, 2.1, -.52]), rod([s * X, 2.1, -.52], [s * X, 2.1, z]), rod([s * X, .03, -.52], [s * X, .03, .52]));
  }
  return {
    ...base,
    id,
    fr,
    en,
    also: [],
    props,
    gear: [...base.gear, "band"],
    steps: {
      fr: ["Fixe deux bandes identiques en haut de la cage et à la barre, près des mains.", ...base.steps.fr.slice(1)],
      en: ["Secure equal bands to the rack overhead and to the bar close to your grip.", ...base.steps.en.slice(1)],
    },
  };
}
export function swing(single: boolean): Exercise {
  const pose = (d: number): Pose => {
    const lean = 58 - 55 * d;
    const a = (22 + 58 * d) * Math.PI / 180;
    const arm = byChest([single ? .085 : .049, .22 - .574 * Math.cos(a), .574 * Math.sin(a)], [0, -Math.sin(a), -Math.cos(a)], [.6, -1, -1]);
    return hinged(lean, 37 - 31 * d, { legs: foot(.25, 23), arms: single ? { l: arm, r: { shoulder: [36 + 28 * d, 128 - 80 * d, 0], elbow: 16, grip: 90 } } : arm });
  };
  return {
    id: single ? "kettlebell-one-arm-swing" : "kettlebell-swing",
    fr: single ? "Swing kettlebell à un bras" : "Swing kettlebell à deux mains",
    en: single ? "One-arm kettlebell swing" : "Kettlebell swing",
    also: single ? ["one-arm kettlebell swings"] : [],
    area: "legs",
    gear: ["kettlebell"],
    main: ["glutes", "hamstrings"],
    help: ["abs", "forearms"],
    props: [{ type: "kettlebell", side: single ? "l" : "both" }],
    pose,
    tempo: "flow",
    seconds: 1.75,
    view: { az: 61 },
    steps: {
      fr: [
        "Pieds écartés, laisse la charge passer entre les cuisses.",
        "Étends vivement les hanches, bras souples.",
        "Attends le retour de la charge pour reculer les hanches.",
        "À éviter : tirer avec les épaules ou se pencher en arrière.",
      ],
      en: [
        "Stand wide and guide the bell back between the thighs.",
        "Snap the hips forward with relaxed arms.",
        "Wait for the bell to fall before hinging again.",
        "Avoid: lifting with the shoulders or leaning back.",
      ],
    },
  };
}

export function pinHinge(): Exercise {
  const e = pull("barbell-good-morning-pins", "Good morning sur taquets", "Good morning off pins", "barbell", [], 18, 63);
  for (const x of [-.49, .49]) e.props!.push(rod([x, 0, -.44], [x, 1.56, -.44]), rod([x, 1.215, -.44], [x, 1.215, .38], .024), rod([x, .03, -.52], [x, .03, .43]));
  return {
    ...e,
    a: e.b,
    b: e.a,
    up: true,
    steps: {
      fr: [
        "Règle les taquets à une hauteur où tu peux placer la barre sur tes trapèzes, dos neutre.",
        "Gaine le ventre puis pousse les hanches en avant.",
        "Recule les hanches et repose doucement la barre sur les taquets.",
        "À éviter : démarrer dos rond.",
      ],
      en: [
        "Set the pins high enough to get your traps under the bar with a neutral spine.",
        "Brace and drive the hips forward.",
        "Hinge back and settle the bar gently onto the pins.",
        "Avoid: starting with a rounded back.",
      ],
    },
  };
}
