import type { Exercise, Pose, Prop, V3 } from "../types.ts";
import { byChest } from "../postures.ts";
import { arc, behind, bench, blend, decline, flat, floor, fly, foot, incline, inRoom, onHip, over, type Place, plank, plus, press, type Prone, pushPose, seated, standing } from "./chest-kit.ts";

const slant = incline(30);

function pullover(bent: boolean): Exercise {
  return {
    id: bent ? "dumbbell-bent-arm-pullover" : "dumbbell-pullover",
    en: bent ? "Bent-arm dumbbell pullover" : "Dumbbell pullover",
    fr: "Pull-over avec haltère, bras " + (bent ? "fléchis" : "presque tendus"),
    also: bent ? [] : ["Straight-arm dumbbell pullover"],
    area: "chest",
    gear: ["dumbbell", "bench"],
    main: ["chest", "lats"],
    help: ["triceps"],
    pose: (d) => bench.pose(over(88 + (bent ? 74 : 80) * d, bent ? .47 + .03 * d : .597 + .043 * d, .038)),
    up: false,
    props: [...bench.props, { type: "dumbbell", hold: "between" }],
    view: { az: 70 },
    steps: {
      fr: [
        "Tiens un haltère à deux mains au-dessus de la poitrine.",
        "Recule les bras vers les oreilles sans changer le pli des coudes.",
        "Ramène la charge au-dessus du buste.",
        "À éviter : laisser les côtes se soulever.",
      ],
      en: [
        "Cup one dumbbell above your chest with both hands.",
        "Reach back toward your ears with a fixed elbow bend.",
        "Draw the load back over your chest.",
        "Avoid: letting your ribs flare.",
      ],
    },
  };
}

type Support = "floor" | "hands" | "feet" | "ball" | "rings";
function push(id: string, en: string, fr: string, w: number, support: Support = "floor", ...also: string[]): Exercise {
  const narrow = w < .1, o: Prone = support === "hands" ? { w, h: .33, z: .57 } : support === "feet" ? { w, feet: .28 } : narrow ? { w, z: .58, turn: -15 } : { w };
  // shins on the ball: the body turns around the point where it rests
  const ball = (d: number): Pose => { const a = Math.asin((.565 - .318 * d - .60) / 1.185), pelvis: V3 = [0, .60 + .68 * Math.sin(a), -.44 + .68 * Math.cos(a)], p = pushPose(d, o); return { ...p, pelvis, lean: 90 - a * 57.3, legs: { hip: [0, 3, 0], knee: 0, ankle: 62 }, arms: flat(w, .64, 0, [.7, -.55, -.9]) }; };
  const rings = (d: number): Pose => ({ ...pushPose(d, { h: .30, w: .30, z: .47, reach: .60 }), arms: { hand: [w, .30, .47], palm: [-1, 0, 0], bar: [0, .3, .95], elbow: [-.4, -.75, -1] } });
  const props: Prop[] = support === "ball" ? [{ type: "ball", r: .275, pos: [0, 0, -.44] }] : support === "rings" ? [{ type: "rings" }] : support === "hands" ? [{ type: "box", pos: [0, 0, .66], size: [.98, .33, .32] }] : support === "feet" ? [{ type: "box", pos: [0, 0, -.70], size: [.98, .28, .32] }] : [{ type: "mat", z: -.05 }];
  return {
    id,
    en,
    fr,
    also,
    area: "chest",
    gear: support === "floor" ? ["bodyweight"] : ["bodyweight", support === "hands" || support === "feet" ? "box" : support],
    main: narrow ? ["chest", "triceps"] : ["chest"],
    help: narrow ? ["abs", "front-delts"] : ["triceps", "front-delts", "abs"],
    props,
    up: false,
    pose: support === "ball" ? ball : support === "rings" ? rings : (d) => pushPose(support === "feet" ? .92 * d : d, o),
    view: { az: 54, el: 14 },
    steps: {
      fr: [
        narrow ? "Rapproche pouces et index sous le sternum." : support === "ball" ? "Pose les tibias sur le ballon, mains au sol, corps droit." : "Prends appui sur tes mains et tes pointes de pieds, ventre serré.",
        "Descends le buste entre les mains en pliant les coudes vers l’arrière.",
        "Pousse en gardant les hanches alignées.",
        "À éviter : creuser les reins.",
      ],
      en: [
        narrow ? "Bring thumbs and index fingers together below your breastbone." : support === "ball" ? "Rest your shins on the ball, hands on the floor, body straight." : "Brace on hands and toes and tighten your abs.",
        "Lower your chest between the hands with elbows angled back.",
        "Press up with hips in line.",
        "Avoid: sagging through your lower back.",
      ],
    },
  };
}

function cross(id: string, en: string, fr: string, height: number, pressing = false, ...also: string[]): Exercise {
  const band = id.startsWith("band"), single = id.includes("single"), low = !pressing && height < 1, high = height > 1.6;
  const from: V3 = [pressing ? .78 : 1.13, height, pressing ? -.95 : -.62];
  const pose = (d: number) => {
    const hand = blend([.33, .09, .17], [.17, .15, .59], d), arm = pressing ? { hand, in: "chest" as const, bar: "x" as const, palm: [0, -1, 0] as V3, elbow: behind(hand, [0, .05, 1]) } : low ? arc(36 + 62 * d, 80 - 76 * d, 18, 8) : high ? arc(102 - 56 * d, 84 - 80 * d, 20, 8) : arc(84 - 4 * d, 87 - (single ? 102 : 84) * d, 22, 8);
    return standing({ lean: 9, bend: 22, legs: { l: foot(.14, 5, .15), r: foot(.14, 9, -.24) }, arms: single ? { l: arm, r: onHip } : arm });
  };
  return {
    id,
    en,
    fr,
    also,
    area: "chest",
    gear: [band ? "band" : "cable"],
    main: ["chest"],
    help: ["front-delts", pressing ? "triceps" : "biceps"],
    pose,
    props: [band ? { type: "band", from } : { type: "cable", from, grip: "handle", side: single ? "l" : undefined }],
    view: { az: pressing ? 40 : 18 },
    steps: {
      fr: [
        "Décale les pieds et penche légèrement le buste en avant.",
        pressing ? "Pousse les poignées devant le sternum." : "Ramène la charge en arc vers le centre, coude souple.",
        "Freine le retour jusqu’à sentir un léger étirement.",
        "À éviter : basculer le buste.",
      ],
      en: [
        "Stagger your stance and lean forward slightly.",
        pressing ? "Press the handles ahead of your breastbone." : "Sweep the load toward the midline with a soft elbow.",
        "Control the return to a gentle stretch.",
        "Avoid: rocking your torso.",
      ],
    },
  };
}

function machine(angle: number, en: string, fr: string, id: string, ...also: string[]): Exercise {
  const pec = id === "machine-fly", down = id.includes("decline"), high = angle < 70, t = angle - 90, seat: V3 = [0, .548, 0];
  const place: Place = { ...incline(angle), pose: (arms, reach = -8) => seated(.43, { lean: t, neck: high ? [0, 0] : [4, 4], arms, reach, legs: foot(.21, 12, .39) }) };
  const from: V3 = high ? [.35, .13, .165] : down ? [.35, .03, .18] : [.35, .08, .17], to: V3 = high ? [.25, .33, .60] : down ? [.25, -.07, .53] : [.24, .12, .60], way = plus(to, from, -1), aim: V3 = [0, way[1] / Math.hypot(way[1], way[2]), way[2] / Math.hypot(way[1], way[2])];
  // the arm of the machine turns around an axle placed square to the push: under the seat, or behind the head for the incline press
  const a = inRoom(from, seat, t), b = inRoom(to, seat, t), dy = b[1] - a[1], dz = b[2] - a[2], n = Math.hypot(dy, dz), k = high ? -.95 : .78, axle: V3 = pec ? [.19, 1.98, inRoom([0, .22, 0], seat, t)[2]] : [.48, (a[1] + b[1]) / 2 - k * dz / n, (a[2] + b[2]) / 2 + k * dy / n];
  const pose = (d: number) => { const hand = blend(from, to, d); return place.pose(pec ? arc(84 - 2 * d, 92 - 80 * d, 24, 4) : { hand, in: "chest", bar: "x", palm: [0, -aim[2], aim[1]], elbow: behind(hand, aim) }); };
  const frame = [-1, 1].flatMap((s): Prop[] => pec ? [{ type: "rod", from: [s * .19, 0, -.55], to: [s * .19, 1.98, -.55] }, { type: "rod", from: [s * .19, 1.98, -.55], to: [s * .19, 1.98, axle[2]] }, { type: "rod", from: [s * .19, .02, -.55], to: [s * .19, .02, -.1] }] : [{ type: "rod", from: [s * axle[0], 0, axle[2]], to: [s * axle[0], axle[1], axle[2]], r: .024 }, { type: "rod", from: [s * axle[0], .03, axle[2]], to: [s * axle[0], .03, -.55], r: .022 }]);
  return {
    id,
    en,
    fr,
    also,
    area: "chest",
    gear: ["machine"],
    main: ["chest"],
    help: ["front-delts", pec ? "biceps" : "triceps"],
    pose,
    props: [...place.props, { type: "lever", pivot: axle, to: "hands" }, ...frame, { type: "rod", from: [-(pec ? .19 : .48), pec ? 1.98 : .03, -.55], to: [pec ? .19 : .48, pec ? 1.98 : .03, -.55], r: .022 }],
    view: { az: pec ? 4 : 42, el: pec ? 12 : 10 },
    steps: {
      fr: [
        "Règle le siège pour placer les poignées à hauteur de poitrine.",
        pec ? "Rapproche les bras en gardant les coudes souples." : "Pousse les poignées sans verrouiller les coudes.",
        "Reviens lentement, épaules contre le dossier.",
        "À éviter : avancer la tête.",
      ],
      en: [
        "Set the seat so the handles line up with your chest.",
        pec ? "Bring your arms together with elbows softly bent." : "Press the handles away without locking your elbows.",
        "Return slowly with shoulders against the pad.",
        "Avoid: jutting your chin forward.",
      ],
    },
  };
}

function dip(d: number): Pose {
  return {
    pelvis: [0, 1.235 - .235 * d, -.10 + .01 * d],
    lean: 16 + 15 * d,
    neck: [-4, -4],
    legs: { hip: [9, 4, 0], knee: 60, ankle: 28 },
    arms: { hand: [.265, 1.13, 0], bar: "z", palm: [-1, 0, 0], elbow: [.45, -.3, -1] },
  };
}

function barArc(on: Place, combo: boolean): Exercise {
  const low = on === decline, pose = (d: number) => on.pose({ shoulder: combo ? [28 + 132 * d, 0, 0] : low ? [72 + 76 * d, 0, 0] : [88 + 74 * d, 0, 0], elbow: low ? 30 : 10, grip: 180, bar: "x", width: low ? .33 : .24 });
  return {
    id: combo ? "barbell-raise-pullover" : low ? "barbell-decline-pullover" : "barbell-pullover",
    en: combo ? "Barbell front raise and pullover" : low ? "Wide-grip decline barbell pullover" : "Barbell pullover",
    fr: combo ? "Élévation frontale et pull-over barre" : low ? "Pull-over décliné barre prise large" : "Pull-over à la barre",
    area: "chest",
    gear: ["bench", "barbell"],
    main: ["chest", "lats"],
    help: ["triceps", "front-delts"],
    pose,
    up: false,
    props: [...on.props, { type: "barbell", plates: "small" }],
    view: { az: 62, w: 2.2 },
    steps: {
      fr: [
        "Sur le banc, saisis une barre légère en pronation.",
        "Décris un arc vers l’arrière, coudes souples.",
        "Ramène la barre en gardant les côtes basses.",
        "À éviter : forcer l’étirement derrière la tête.",
      ],
      en: ["Lie on the bench holding a light bar overhand.", "Sweep back in an arc with soft elbows.", "Pull the bar back with ribs down.", "Avoid: forcing the stretch behind your head."],
    },
  };
}

/** Low push-up, the chest gliding from one hand to the other. */
function wiper(t: number): Pose {
  const x = .13 * Math.sin(2 * Math.PI * t), p = pushPose(.86, { w: .42, apart: .21 });
  return { ...p, pelvis: [x * .5, p.pelvis![1], p.pelvis![2] - .016], side: x * 48, arms: { l: flat(.42, .635, 0, [.9 - 2 * x, -.5, -.9]), r: flat(.42, .635, 0, [.9 + 2 * x, -.5, -.9]) } };
}

function squeeze(ball: boolean): Exercise {
  const pose = (d: number) => standing({ arms: byChest([ball ? .12 : .193, .135 + .055 * d, .26 + .375 * d], [-1, 0, 0], [.5, -1, -.28], "y") });
  return {
    id: ball ? "medball-squeeze-press" : "plate-chest-press",
    en: ball ? "Medicine ball squeeze press" : "Standing plate press",
    fr: ball ? "Pression et poussée du ballon lesté" : "Développé debout avec disque",
    area: "chest",
    gear: [ball ? "medball" : "plate"],
    main: ["chest", "front-delts"],
    help: ["triceps"],
    pose,
    props: [{ type: ball ? "medball" : "plate" }],
    view: { az: 55 },
    steps: {
      fr: [
        "Tiens la charge entre tes mains devant le sternum.",
        "Presse vers l’intérieur tout en tendant les bras.",
        "Ramène la charge sans desserrer les mains.",
        "À éviter : te pencher en arrière.",
      ],
      en: [
        "Hold the weight between your hands in front of your sternum.",
        "Squeeze inward as you extend your arms.",
        "Draw the load back while maintaining pressure.",
        "Avoid: leaning back.",
      ],
    },
  };
}

/** Straight from the knees to the head, turning around the knees. */
const kneel = (d: number, w = .28, z = .45): Pose => {
  const s = (.505 - .385 * d) / .935, angle = Math.asin(s) * 57.3;
  return { pelvis: [0, .065 + .43 * s, -.36 + .43 * Math.sqrt(1 - s * s)], lean: 90 - angle, neck: [-5, -6], reach: 4 - 11 * d, legs: { hip: [0, 4, 0], knee: angle + 32, ankle: 38 }, arms: flat(w, z, 0, [.7, -.5, -.9]) };
};

export const chest: Exercise[] = [
  press("barbell-incline-bench-press", "Incline bench press", "Développé incliné à la barre", { on: slant, also: ["Barbell incline bench press"] }),
  press("smith-incline-bench-press", "Incline bench press (smith machine)", "Développé incliné guidé", { on: slant }),
  press("smith-bench-press", "Smith machine bench press", "Développé couché guidé"),
  press("barbell-wide-bench-press", "Wide-grip bench press", "Développé couché prise large", { w: .455 }),
  press("dumbbell-bench-press", "Dumbbell bench press", "Développé couché haltères"),
  press("dumbbell-incline-bench-press", "Dumbbell incline bench press", "Développé incliné haltères", { on: slant, also: ["Incline dumbbell press"] }),
  press("dumbbell-neutral-press", "Neutral-grip dumbbell bench press", "Développé couché haltères prise neutre", { grip: "neutral" }),
  press("dumbbell-neutral-incline-press", "Neutral-grip incline dumbbell press", "Développé incliné haltères prise neutre", { on: slant, grip: "neutral", also: ["Hammer grip incline press", "Incline dumbbell bench with palms facing in"] }),
  press("dumbbell-single-bench-press", "Single-arm dumbbell bench press", "Développé couché à un haltère", { mode: "single" }),
  fly("dumbbell-fly", "Dumbbell fly", "Écarté couché avec haltères"),
  fly("dumbbell-incline-fly", "Incline Dumbbell fly", "Écarté incliné avec haltères", { on: slant }),
  fly("dumbbell-fly-single", "Single-arm Dumbbell fly", "Écarté couché avec haltères à un bras", { mode: "single" }),
  fly("dumbbell-incline-fly-twist", "Incline Dumbbell fly with rotation", "Écarté incliné avec haltères avec rotation", { on: slant, twist: true }),
  fly("cable-fly", "Cable fly", "Écarté couché aux poulies", { tool: "cable" }),
  fly("cable-incline-fly", "Incline Cable fly", "Écarté incliné aux poulies", { tool: "cable", on: slant }),
  pullover(false),
  pullover(true),
  push("diamond-push-up", "Diamond push-up", "Pompes diamant", .07),
  push("wide-push-up", "Wide push-up", "Pompes larges", .40),
  push("box-incline-push-up", "Incline push-up", "Pompes mains surélevées", .28, "hands", "Medium incline push-up"),
  push("box-wide-incline-push-up", "Wide incline push-up", "Pompes larges mains surélevées", .39, "hands"),
  push("box-decline-push-up", "Decline push-up", "Pompes pieds surélevés", .28, "feet", "Feet elevated push-up"),
  push("ball-push-up", "Push-up with feet on ball", "Pompes pieds sur ballon", .28, "ball"),
  push("rings-push-up", "Ring push-up", "Pompes aux anneaux", .31, "rings", "Suspended push-up"),
  cross("cable-crossover", "Cable crossover", "Vis-à-vis aux poulies", 1.35, false, "Cable iron cross"),
  cross("cable-low-crossover", "Low cross over", "Vis-à-vis aux poulies basses", .15, false, "Low cable crossover"),
  cross("cable-high-crossover", "High cable crossover", "Vis-à-vis aux poulies hautes", 2),
  cross("cable-single-crossover", "Single-arm cable crossover", "Écarté unilatéral à la poulie", 1.35),
  cross("band-crossover", "Band crossover", "Écarté debout aux élastiques", 1.35),
  cross("cable-chest-press", "Standing cable chest press", "Développé debout aux poulies", .95, true, "Cable chest press"),
  cross("band-chest-press", "Standing band chest press", "Développé debout aux élastiques", .95, true),
  machine(82, "Chest press (machine)", "Développé à la machine", "machine-chest-press", "Machine bench press", "Leverage chest press"),
  machine(55, "Incline machine chest press", "Développé incliné à la machine", "machine-incline-chest-press", "Leverage incline chest press"),
  machine(82, "Pec deck fly", "Écarté à la machine", "machine-fly", "Butterfly"),
  press("barbell-decline-press", "Decline barbell bench press", "Développé décliné barre", { on: decline }),
  press("smith-decline-press", "Smith machine decline press", "Développé décliné guidé", { on: decline, also: ["Decline Smith press"] }),
  press("dumbbell-decline-press", "Decline dumbbell bench press", "Développé décliné haltères", { on: decline }),
  press("barbell-wide-decline-press", "Wide-grip decline press", "Développé décliné prise large", { on: decline, w: .455 }),
  fly("dumbbell-decline-fly", "Decline Dumbbell fly", "Écarté décliné avec haltères", { on: decline }),
  press("kettlebell-single-floor-press", "One-arm kettlebell floor press", "Développé au sol à une kettlebell", { on: floor, grip: "neutral", mode: "single", main: ["chest", "triceps"], help: ["front-delts"] }),
  press("kettlebell-alternating-floor-press", "Alternating kettlebell floor press", "Développé alterné au sol avec kettlebells", { on: floor, grip: "neutral", mode: "alt", main: ["chest", "triceps"], help: ["front-delts"] }),
  press("barbell-banded-press", "Banded bench press", "Développé couché barre avec élastiques", { also: ["Bench press with bands"], gear: ["barbell", "bench", "band"], props: [{ type: "band", from: [.70, .02, -.30] }] }),
  press("cable-incline-press", "Incline cable chest press", "Développé incliné aux poulies", { on: slant }),
  press("cable-bench-press", "Cable bench press", "Développé couché aux poulies"),
  machine(82, "Decline machine chest press", "Développé décliné à la machine", "machine-decline-press", "Leverage decline chest press"),
  barArc(bench, false),
  barArc(decline, false),
  barArc(bench, true),
  {
    id: "dip-bars-chest-dip",
    en: "Forward-leaning chest dip",
    fr: "Dips buste penché",
    also: ["Chest dips"],
    area: "chest",
    gear: ["dip-bars"],
    main: ["chest", "triceps"],
    help: ["front-delts"],
    pose: dip,
    up: false,
    props: [{ type: "dipbars", x: .265, y: 1.13 }],
    view: { az: 55 },
    steps: {
      fr: [
        "En appui sur les barres, incline le buste en avant.",
        "Plie les coudes jusqu’à approcher l’angle droit.",
        "Repousse les barres en gardant les épaules basses.",
        "À éviter : descendre au-delà de ton amplitude confortable.",
      ],
      en: [
        "Support yourself on parallel bars and lean forward.",
        "Bend your elbows toward a right angle.",
        "Press the bars down with shoulders away from your ears.",
        "Avoid: dropping past your comfortable range.",
      ],
    },
  },
  squeeze(true),
  squeeze(false),
  {
    id: "single-arm-push-up",
    en: "Single-arm push-up",
    fr: "Pompe à un bras",
    area: "chest",
    gear: ["bodyweight"],
    main: ["chest", "triceps"],
    help: ["obliques", "front-delts"],
    up: false,
    pose: (d) => plank(18 - 11 * d, { arms: { l: flat(.095, .61, 0, [.4, -.36, -1]), r: { shoulder: [16, 140, 0], elbow: 8, grip: 90 } } }, { w: .26 }),
    view: { az: 40, el: 17 },
    steps: {
      fr: [
        "Écarte les pieds et place une main sous le buste.",
        "Descends en gardant les hanches face au sol.",
        "Pousse dans la paume pour remonter.",
        "À éviter : laisser le bassin tourner.",
      ],
      en: ["Spread your feet and plant one hand beneath your chest.", "Lower with your hips facing the floor.", "Drive through the palm to rise.", "Avoid: twisting at the hips."],
    },
  },
  {
    id: "push-up-wiper",
    en: "Isometric push-up wipers",
    fr: "Pompes en essuie-glace",
    also: ["Isometric wipers"],
    area: "chest",
    gear: ["bodyweight"],
    main: ["chest"],
    help: ["abs", "triceps", "front-delts"],
    pose: (_, t) => wiper(t),
    tempo: "cycle",
    seconds: 5,
    view: { az: 15, el: 27 },
    steps: {
      fr: ["Mains écartées, reste en bas de la pompe.", "Déplace le buste vers une main.", "Glisse vers l’autre main à la même hauteur.", "À éviter : creuser le dos."],
      en: ["Hold a wide push-up near the bottom.", "Shift your chest toward one hand.", "Glide across at the same height.", "Avoid: letting your back sag."],
    },
  },
  {
    id: "dumbbell-around-the-world",
    en: "Dumbbell around the world",
    fr: "Tour du monde couché avec haltères",
    area: "chest",
    gear: ["dumbbell", "bench"],
    main: ["chest"],
    help: ["front-delts"],
    props: [...bench.props, { type: "dumbbells" }],
    pose: (d) => bench.pose({ shoulder: [20 + 138 * d, 81, 0], elbow: 10, grip: 0 }),
    view: { az: 25, el: 52 },
    steps: {
      fr: [
        "Allonge-toi, haltères légers près des hanches, paumes vers le haut.",
        "Trace un grand arc sur les côtés vers la tête.",
        "Reviens par le même chemin.",
        "À éviter : descendre les bras sous le banc.",
      ],
      en: [
        "Lie down with light weights near your hips and palms up.",
        "Trace wide arcs out to the sides toward your head.",
        "Reverse the arcs to return.",
        "Avoid: dropping the arms below the bench.",
      ],
    },
  },
  {
    ...push("knee-push-up", "Knee push-up", "Pompes sur les genoux", .28),
    pose: (d) => kneel(d),
    steps: {
      fr: [
        "Pose les genoux sur un tapis, bassin aligné avec les épaules.",
        "Fléchis les coudes et rapproche le sternum du tapis.",
        "Repousse le sol en gardant le ventre serré.",
        "À éviter : reculer les fesses.",
      ],
      en: [
        "Kneel on a mat and line your hips up with your shoulders.",
        "Bend your elbows to lower your chest toward the mat.",
        "Push away with your abs tight.",
        "Avoid: sitting back toward your heels.",
      ],
    },
  },
];
