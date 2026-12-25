// Families of shoulder movements, shared by shoulders.ts and more-shoulders.ts. Not a list of exercises: it is not in the catalogue.
import type { Arm, Exercise, Gear, Pose, Prop, V3 } from "../types.ts";
import { along, byChest, flat, foot, hang, hanging, hinged, onBar, seated, standing } from "../postures.ts";

export const seat: Prop = { type: "bench", angle: 80, pos: [0, 0, -.12] };
/** Forearm rotation (at shoulder height) for an arm lifted in this plane: palm to the floor, or thumb to the head. */
export const palmDown = (plane: number) => 180 - plane, thumbUp = (plane: number) => 90 - plane;
/** Post a band is tied to. */
export const post = (x: number, z: number): Prop[] => [{ type: "rod", from: [x, 0, z], to: [x, 2.05, z], r: .025 }, { type: "rod", from: [x - .25, .02, z], to: [x + .25, .02, z], r: .02 }];
/** Hand of an overhead press, from the shoulder (d = 0) to straight arms (d = 1), in the chest frame. */
export function pressArm(d: number, o: { bar?: boolean; w?: number; neutral?: boolean; kettlebell?: boolean; arnold?: boolean; sit?: boolean; band?: boolean } = {}): Arm {
  const top = o.sit ? .12 : o.band ? .10 : .045, arc = Math.sin(d * Math.PI);
  if (o.bar) { const w = o.w ?? .30; return byChest([w, .27 + (o.sit ? .612 : .622) * d - Math.max(0, w - .3) * .5 * d, .15 + (top - .15) * d + .075 * Math.sin(Math.PI * Math.min(1, d * 1.25))], [0, 0, 1], [.55, -1, .3]); }
  const turn = (o.arnold ? 180 * (1 - d) : o.kettlebell ? 74 - 50 * d : o.neutral ? 90 : 0) * Math.PI / 180, [x, y, z] = o.arnold ? [.15, .25, .25] : o.kettlebell ? [.195, .285, .137] : o.neutral ? [.25, .30, .125] : [.35, .29, .075], high = o.sit && o.neutral && !o.kettlebell ? .893 : o.band ? .904 : o.sit ? .899 : .909;
  const front = o.arnold ? .5 - .3 * d : o.kettlebell ? .1 * d : o.neutral ? .5 - .4 * d : .18;
  return byChest([x + (.213 - x) * d + (o.neutral ? .05 : .10) * arc, y + (high - y) * d, z + (top - z) * d], [-Math.sin(turn), 0, Math.cos(turn)], [o.arnold ? .24 + d : o.kettlebell || o.neutral ? .35 + .5 * d : .73, -1, front], [Math.cos(turn), 0, Math.sin(turn)]);
}
export function overhead(id: string, en: string, fr: string, ...also: string[]): Exercise {
  const tool = id.split("-")[0] as Gear, machine = tool === "machine", smith = tool === "smith", kb = tool === "kettlebell";
  const sitting = !id.includes("standing") && (machine || smith || id.includes("seated") || id.includes("arnold"));
  const single = id.includes("single"), alt = id.includes("alternating"), bar = tool === "barbell" || smith;
  const neutral = id.includes("neutral") || kb, arnold = id.includes("arnold");
  const props: Prop[] = sitting ? [seat] : [];
  if (bar) props.push({ type: "barbell", plates: "small" });
  if (smith) props.push({ type: "smith" });
  if (machine) {
    props.push({ type: "lever", pivot: [.48, 1.46, -.62], to: "hands" }, { type: "rod", from: [-.48, 1.46, -.62], to: [.48, 1.46, -.62] }, {
      type: "rod",
      from: [0, 0, -.62],
      to: [0, 1.46, -.62],
    });
  }
  if (kb) props.push({ type: "kettlebell", hold: "rack", side: single ? "l" : undefined });
  if (tool === "dumbbell") props.push({ type: "dumbbells", side: single ? "l" : undefined });
  if (tool === "band") props.push({ type: "band", from: [.04, .02, .42] });
  if (tool === "cable") props.push({ type: "cable", grip: "handle", from: [.58, .1, -.28] });
  // guided bar: straight up and down, just in front of the face
  const arm = (d: number): Arm => smith ? onBar(.30, (sitting ? 1.09 : 1.47) + (sitting ? .580 : .605) * d, sitting ? .06 : .13, [0, 0, 1], [.55, -1, .3]) : pressArm(d, { bar, neutral, kettlebell: kb && !arnold, arnold, sit: sitting, band: tool === "band" });
  function pose(d: number): Pose {
    const arms = single ? { l: arm(d), r: hang() } : alt ? { l: arm(d), r: arm(0) } : arm(d);
    if (sitting) return seated(.43, { lean: -8, arms });
    if (smith) return { pelvis: [0, .953, 0], lean: -2, arms, legs: foot(.16, 8, 0) };
    return standing({ lean: -2, arms, legs: tool === "band" ? { l: foot(0, 0, .30), r: foot(.12, 8, -.24, { tip: 24 }) } : foot(.16) });
  }
  return {
    id,
    en,
    fr,
    also,
    area: "shoulders",
    gear: sitting && !machine ? [tool, "bench"] : [tool],
    main: ["front-delts", "side-delts"],
    help: ["triceps", "traps"],
    props,
    pose,
    tempo: alt ? "alt" : "slow",
    view: { az: 32 },
    steps: {
      fr: [
        sitting ? "Cale le dos contre le dossier et plante les pieds." : "Ancre les pieds et serre les fessiers.",
        arnold ? "Pousse en tournant les paumes vers l’avant." : "Monte la charge au-dessus des épaules, poignets droits.",
        "Redescends lentement en gardant les coudes légèrement en avant.",
        "À éviter : accentuer la cambrure.",
      ],
      en: [
        sitting ? "Set your back against the pad and plant your feet." : "Plant your feet and squeeze your glutes.",
        arnold ? "Press as you turn your palms forward." : "Drive the load overhead with straight wrists.",
        "Lower slowly with elbows slightly forward.",
        "Avoid: arching your lower back.",
      ],
    },
  };
}

export function raise(id: string, en: string, fr: string, plane: number, end = 85, ...also: string[]): Exercise {
  const tool = id.split("-")[0] as Gear, bar = tool === "barbell", plate = tool === "plate";
  const single = id.includes("single"), alt = id.includes("alternating"), sit = id.includes("seated"), incline = id.includes("incline");
  const props: Prop[] = [];
  if (sit || incline) props.push(incline ? { type: "bench", angle: 55, pos: [0, 0, -.08] } : { type: "bench", pos: [0, 0, -.42] });
  if (bar) props.push({ type: "barbell", plates: "small" });
  if (plate) props.push({ type: "plate" });
  if (tool === "dumbbell") props.push({ type: "dumbbells", side: single ? "l" : undefined });
  if (tool === "band") props.push({ type: "band", from: "feet" });
  if (tool === "cable") props.push({ type: "cable", grip: "handle", from: sit ? [.38, .08, -.24] : plane ? [-.64, .1, .42] : [.30, .1, -.55], side: single ? "l" : undefined });
  const neutral = plate || end > 100 && !bar, crossed = tool === "cable" && single; // crossed: the cable passes in front of the thighs
  const arm = (top: boolean): Arm => ({
    shoulder: [top ? end : crossed ? 15 : plane ? 12 : incline ? bar ? 33 : 27 : sit ? 15 : 17, crossed && !top ? 25 : sit && !plane && !top ? 48 : plane, 0], // seated: beside the thighs
    elbow: plane ? 15 : 7,
    grip: neutral ? 90 : plane === 48 ? top ? thumbUp(48) : 90 : plane ? top ? palmDown(plane) : 90 : sit && !top ? 90 : 172,
    ...(bar ? { bar: "x", width: .23 } : {}),
  });
  function pose(top: boolean) {
    const arms = single ? { l: arm(top), r: hang() } : alt ? { l: arm(top), r: arm(false) } : arm(top);
    return sit || incline ? seated(.43, { lean: incline ? -35 : 2, arms }) : standing({ arms, lean: plane ? 5 : 0 });
  }
  return {
    id,
    en,
    fr,
    also,
    area: "shoulders",
    gear: sit || incline ? [tool, "bench"] : [tool],
    main: [plane > 60 ? "side-delts" : "front-delts"],
    help: [plane > 60 ? "front-delts" : "side-delts", "traps"],
    props,
    a: pose(false),
    b: pose(true),
    tempo: alt ? "alt" : "slow",
    ...(bar ? { load: 12 } : {}), // light bar: the body stays upright
    view: { az: plane ? 25 : 55 },
    steps: {
      fr: [
        "Stabilise le buste et déverrouille les coudes.",
        plane
          ? "Élève la charge sur les côtés, légèrement en avant."
          : end > 100
          ? "Monte devant toi puis au-dessus de la tête, côtes basses."
          : "Monte devant toi jusqu’à hauteur des épaules.",
        "Redescends lentement sans relâcher le ventre.",
        "À éviter : prendre de l’élan.",
      ],
      en: [
        "Steady your torso and soften your elbows.",
        plane ? "Lift out to the sides slightly ahead of your body." : end > 100 ? "Raise forward and overhead with ribs down." : "Lift forward to shoulder height.",
        "Lower slowly while staying braced.",
        "Avoid: swinging the load.",
      ],
    },
  };
}

export function reverse(id: string, en: string, fr: string, ...also: string[]): Exercise {
  const tool = id.split("-")[0] as Gear, machine = tool === "machine", sit = id.includes("seated"), low = id.includes("low");
  const lying = id.includes("prone"), single = id.includes("single"), db = tool === "dumbbell", rotate = id.includes("rotation"), apart = id.includes("apart");
  const props: Prop[] = [];
  if (db) props.push({ type: "dumbbells", side: single ? "l" : undefined });
  if (lying) props.push({ type: "bench", height: .61, pos: [0, 0, -.16] });
  if (sit || machine) props.push(machine ? { type: "bench", length: .44 } : { type: "bench", pos: [0, 0, -.42] });
  if (tool === "cable") props.push({ type: "cable", grip: "handle", from: low ? [-.58, .08, .72] : [-.62, 1.42, 1.2] });
  if (tool === "band") props.push({ type: "band", from: [.025, 1.4, 1.1] }, ...post(0, 1.1));
  if (machine) {
    props.push(
      { type: "pad", size: [.25, .36, .075], pos: [0, .9, .16] },
      { type: "lever", pivot: [.19, 1.68, .06], to: "hands" },
      { type: "rod", from: [0, 0, .68], to: [0, 1.68, .68] },
      { type: "rod", from: [0, 1.68, .68], to: [0, 1.68, .06] },
      { type: "rod", from: [-.19, 1.68, .06], to: [.19, 1.68, .06] },
      { type: "rod", from: [0, .88, .18], to: [0, .88, .68] },
    );
  }
  const pose = (d: number): Pose => {
    const plane = (sit ? 16 : 3) + d * (sit ? 76 : apart ? 68 : db || low ? 91 : 79); // the thumbs keep pointing towards the head, so the handles stay parallel to the trunk
    const arm: Arm = { shoulder: [(db || low ? lying ? 88 : sit ? 60 : 68 : 85) * (1 - d) + 81 * d, plane, rotate ? 62 * d : 0], elbow: rotate ? 10 : 15, grip: apart ? palmDown(plane) : thumbUp(plane) - (rotate ? 22 * d : 0) };
    const arms = single ? { l: arm, r: lying ? { shoulder: [84, 4, 0] as V3, elbow: 8, grip: 90 } : hang() } : arm, p = { arms, reach: 5 - 15 * d };
    if (lying) return { ...p, pelvis: [0, .71, -.18], lean: 90, neck: [-6, -6], legs: { hip: [0, 5, 0], knee: 5, ankle: 50 } };
    if (machine || sit) return seated(.43, { ...p, lean: sit ? 61 : 2 });
    return db || low ? hinged(73, 24, { ...p, neck: [-6, -6] }) : standing(p);
  };
  return {
    id,
    en,
    fr,
    also,
    area: "shoulders",
    gear: sit || lying ? [tool, "bench"] : [tool],
    main: ["rear-delts"],
    help: ["upper-back", "traps"],
    props,
    pose,
    view: { az: 145, el: 23 },
    steps: {
      fr: [
        "Stabilise le buste, coudes souples.",
        rotate ? "Ouvre les bras en tournant doucement les pouces vers le haut." : "Écarte les bras en rapprochant les omoplates.",
        "Reviens lentement, sans changer le pli des coudes.",
        "À éviter : hausser les épaules.",
      ],
      en: [
        "Steady your trunk and soften your elbows.",
        rotate ? "Spread your arms as you gently turn your thumbs up." : "Sweep the arms apart and draw your shoulder blades together.",
        "Return slowly with the same elbow bend.",
        "Avoid: shrugging.",
      ],
    },
  };
}

export function shrug(id: string, en: string, fr: string): Exercise {
  const tool = id.split("-")[0] as Gear, behind = id.includes("behind"), machine = tool === "machine";
  const props: Prop[] = [];
  if (tool === "smith" || tool === "barbell") props.push({ type: "barbell" });
  if (tool === "smith") props.push({ type: "smith" });
  if (tool === "dumbbell") props.push({ type: "dumbbells" });
  if (tool === "cable") props.push({ type: "cable", grip: "bar", width: .68, from: [0, .09, .43] });
  if (tool === "band") props.push({ type: "band", from: "feet" });
  if (machine) {
    props.push({ type: "lever", pivot: [.36, .71, -.68], to: "hands" }, { type: "rod", from: [-.36, .71, -.68], to: [.36, .71, -.68] }, {
      type: "rod",
      from: [0, 0, -.68],
      to: [0, .71, -.68],
    });
  }
  const arms = behind
    ? hang(0, { shoulder: [20, 180, 0], elbow: 3, bar: "x", width: .29 })
    : tool === "barbell" || tool === "smith" || tool === "cable"
    ? along(.29, .025)
    : hang(90, { elbow: 4, shoulder: [12, 79, 0] });
  const pose = (shrug: number) => standing({ arms, shrug, lean: behind ? 6 : 1 });
  return {
    id,
    en,
    fr,
    area: "shoulders",
    gear: [tool],
    main: ["traps"],
    help: ["forearms"],
    a: pose(-5),
    b: pose(22),
    props,
    view: { az: behind ? 140 : tool === "cable" ? 62 : 30 },
    steps: {
      fr: [
        "Tiens la charge bras longs, nuque dans l’axe.",
        "Monte les épaules vers les oreilles et marque une pause.",
        "Laisse les épaules redescendre lentement.",
        "À éviter : rouler les épaules.",
      ],
      en: ["Hold the load with long arms and neck neutral.", "Lift your shoulders toward your ears and pause.", "Let your shoulders settle slowly.", "Avoid: rolling the shoulders."],
    },
  };
}

export function pike(d: number): Pose {
  return {
    pelvis: [0, .918 - .118 * d, -.095 + .155 * d],
    lean: 134 + 10 * d,
    neck: [-5, -5],
    legs: foot(.12, 0, -.55, { tip: 52 }),
    arms: flat(.23, .32, 0, [.4, -1, -.35]),
  };
}

export function upright(id: string, en: string, fr: string): Exercise {
  const tool = id.split("-")[0] as Gear, single = id.includes("single"), db = tool === "dumbbell", wide = id.includes("wide");
  const props: Prop[] = [];
  if (db) props.push({ type: "dumbbells", side: single ? "l" : undefined });
  if (tool === "smith" || tool === "barbell") props.push({ type: "barbell", plates: "small" });
  if (tool === "smith") props.push({ type: "smith" });
  if (tool === "cable") props.push({ type: "cable", grip: "bar", from: [0, .09, .54], width: .64 });
  if (tool === "band") props.push({ type: "band", from: "feet" });
  const w = db ? .20 : wide ? .38 : .28;
  const pose = (d: number): Pose => {
    const arm = byChest([w + (db ? .05 * d : 0), -.355 + (wide ? .02 : 0) + .465 * d, .135 + .02 * d + .03 * Math.sin(Math.PI * d)], [0, -.6 * d, d * .6 - 1], [1, .25, -.2], db ? [1, -.28 * d, .18 * d] : "x"); // free dumbbells tilt with the forearms
    if (tool === "smith") return { pelvis: [0, .953, 0], lean: 1, legs: foot(.12, 8, -.02), shrug: 8 * d, arms: onBar(w, .855 + .465 * d, .135, [0, -.6 * d, d * .6 - 1], [1, .25, -.2]) }; // straight rails
    return standing({ arms: single ? { l: arm, r: hang() } : arm, lean: 1, shrug: single ? { l: 8 * d, r: 0 } : 8 * d });
  };
  return {
    id,
    en,
    fr,
    area: "shoulders",
    gear: [tool],
    main: ["side-delts", "traps"],
    help: ["biceps", "front-delts"],
    pose,
    props,
    ...(tool === "cable" ? { view: { az: 62 } } : {}),
    steps: {
      fr: [
        "Tiens la charge devant les cuisses, buste droit.",
        "Guide la montée avec les coudes en les gardant sous les épaules.",
        "Redescends près du corps.",
        "À éviter : tirer jusqu’au menton.",
      ],
      en: [
        "Hold the load in front of your thighs and stand tall.",
        "Lead with the elbows, stopping below shoulder height.",
        "Lower close to the body.",
        "Avoid: pulling all the way to your chin.",
      ],
    },
  };
}

export function pull(id: string, en: string, fr: string, ...also: string[]): Exercise {
  const face = id.includes("face"), bar = id.startsWith("barbell"), band = id.startsWith("band"), low = id.includes("low");
  const pose = (d: number) => {
    const arm = bar // overhand, the elbows open to the sides; on a rope the thumbs face each other so that the strands leave the hands towards the pulley
      ? byChest([.39, .17 - .055 * d, .59 - .41 * d], [0, -1, 0], [1, .12, -.54])
      : byChest([.13 + (face ? .19 : .15) * d, low ? .02 + .16 * d : .20 + (face ? .19 : -.05) * d, .60 - (face ? .44 : .40) * d], face ? [0, d - 1, .15 + .85 * d] : [0, -1, .1], [1, face ? -.45 * d : .1, -.5], [1, 0, face ? -.3 * d * d : .3 * d]);
    const p = { arms: arm, reach: 6 - 17 * d };
    return bar ? hinged(73, 24, p) : standing({ ...p, lean: low ? -8 : -3 });
  };
  return {
    id,
    en,
    fr,
    also,
    area: "shoulders",
    gear: [bar ? "barbell" : band ? "band" : "cable"],
    main: ["rear-delts", "upper-back"],
    help: ["traps", "biceps"],
    pose,
    props: [bar ? { type: "barbell", plates: "small" } : band ? { type: "band", from: [.025, 1.58, 1.2] } : { type: "cable", from: [0, low ? .14 : face ? 1.64 : 1.34, 1.38], grip: "rope" }, ...(band ? post(0, 1.2) : [])],
    view: { az: 130 },
    steps: {
      fr: [
        "Gaine le ventre et garde la nuque dans l’axe.",
        face ? "Écarte les mains vers les tempes, coudes ouverts." : "Tire vers le haut du buste en ouvrant les coudes.",
        "Tends doucement les bras devant toi.",
        "À éviter : avancer le menton.",
      ],
      en: [
        "Brace your core and keep your neck neutral.",
        face ? "Pull the ends apart toward your temples with elbows out." : "Row toward the upper chest with elbows wide.",
        "Extend your arms under control.",
        "Avoid: poking your chin forward.",
      ],
    },
  };
}

export function rotation(tool: "band" | "cable", inward: boolean): Exercise {
  const side = inward ? .92 : -.80, from: V3 = [side, 1.06, .30];
  const pose = (d: number) => standing({ arms: { l: { shoulder: [6, 90, inward ? 32 - 68 * d : -20 + 67 * d], elbow: 90, grip: 90 }, r: hang() } });
  return {
    id: tool + (inward ? "-internal-rotation" : "-external-rotation"),
    en: (tool === "band" ? "Band " : "Cable ") + (inward ? "internal" : "external") + " rotation",
    fr: "Rotation " + (inward ? "interne" : "externe") + (tool === "band" ? " avec élastique" : " à la poulie"),
    area: "shoulders",
    gear: [tool],
    main: [inward ? "front-delts" : "rear-delts"],
    props: [...(tool === "band" ? post(side, .30) : []), tool === "band" ? { type: "band", from, side: "l" } : { type: "cable", grip: "handle", from, side: "l" }],
    pose,
    view: { az: 12, el: 25 },
    steps: {
      fr: [
        "Place le coude près des côtes, plié à angle droit.",
        inward ? "Ramène la main vers le ventre." : "Tourne l’avant-bras vers l’extérieur.",
        "Freine le retour sans déplacer le coude.",
        "À éviter : pivoter le buste.",
      ],
      en: [
        "Keep your elbow beside your ribs, bent at a right angle.",
        inward ? "Draw your hand toward your stomach." : "Rotate your forearm outward.",
        "Resist the return with your elbow in place.",
        "Avoid: twisting your trunk.",
      ],
    },
  };
}

export function protract(tool: "barbell" | "smith" | "dumbbell", en: string, fr: string): Exercise {
  const props: Prop[] = [{ type: "bench", angle: 30, pos: [0, 0, -.075] }, tool === "dumbbell" ? { type: "dumbbells" } : { type: "barbell", plates: "small" }];
  if (tool === "smith") props.push({ type: "smith" });
  const pose = (d: number) => seated(.43, { lean: -60, neck: [0, 0], arms: onBar(.22, 1.40 + d * .06, -.419, [0, .4, 1], [1, -1, 0]), reach: -8 + 24 * d });
  return {
    id: tool + "-incline-shoulder-raise",
    en,
    fr,
    area: "shoulders",
    gear: [tool, "bench"],
    main: ["chest"],
    help: ["front-delts"],
    pose,
    props,
    view: { az: 65 },
    steps: {
      fr: [
        "Sur le banc incliné, tiens la charge à la verticale, bras longs.",
        "Pousse les épaules vers le plafond en écartant les omoplates.",
        "Repose les épaules contre le dossier.",
        "À éviter : plier les coudes.",
      ],
      en: [
        "Lie on an incline with arms extended vertically.",
        "Reach your shoulders toward the ceiling, spreading your shoulder blades.",
        "Settle your shoulders back onto the pad.",
        "Avoid: bending the elbows.",
      ],
    },
  };
}

export function drive(id: string, en: string, fr: string, ...also: string[]): Exercise {
  const base = overhead(id, en, fr, ...also), squat = id.includes("thruster"), jerk = id.includes("jerk"), seesaw = id.includes("seesaw");
  const ramp = (t: number, start: number, end: number) => {
    const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
    return x * x * (3 - 2 * x);
  };
  function pose(d: number, t: number): Pose {
    if (seesaw) return standing({ arms: { l: base.pose!(d, t).arms as Arm, r: base.pose!(1 - d, t).arms as Arm }, side: 8 - 16 * d, legs: foot(.17) });
    const dip = ramp(t, .04, .32) - ramp(t, .32, .5), catchDip = jerk ? ramp(t, .5, .59) - ramp(t, .62, .75) : 0;
    const push = ramp(t, .42, .6) - ramp(t, .77, .99);
    return standing({ arms: base.pose!(push, t).arms, lean: -2 + (squat ? 26 : 5) * dip + 5 * catchDip, bend: 5 + (squat ? 104 : 34) * dip + 31 * catchDip, legs: foot(.19, 18) });
  }
  return {
    ...base,
    pose,
    tempo: "cycle",
    seconds: seesaw ? 5 : squat ? 4 : 3.3,
    main: seesaw ? ["front-delts", "side-delts"] : ["front-delts", "quads"],
    help: seesaw ? ["triceps", "obliques"] : ["glutes", "triceps", "side-delts"],
    steps: seesaw
      ? {
        fr: ["Pars avec un bras haut et l’autre plié.", "Monte une charge pendant que l’autre descend.", "Inverse le mouvement sans à-coup.", "À éviter : exagérer l’inclinaison du buste."],
        en: ["Start with one arm high and one bent.", "Press one weight as the other descends.", "Reverse smoothly.", "Avoid: excessive side bending."],
      }
      : {
        fr: [
          squat ? "Charge aux épaules, descends en squat." : "Charge aux épaules, fléchis légèrement les genoux.",
          jerk ? "Pousse sur les jambes puis fléchis de nouveau sous la charge, bras tendus." : "Pousse sur les jambes puis tends les bras au-dessus de toi.",
          "Stabilise debout puis redescends la charge aux épaules.",
          "À éviter : cambrer en haut.",
        ],
        en: [
          squat ? "Squat with the load at shoulder level." : "Dip slightly with the load at shoulder level.",
          jerk ? "Drive through your legs and dip again to catch overhead on straight arms." : "Drive through the legs and finish by pressing overhead.",
          "Stand tall and steady before lowering to shoulder level.",
          "Avoid: arching at the top.",
        ],
      },
  };
}

export function neckHold(direction: "front" | "back" | "side", en: string, fr: string): Exercise {
  const side = direction === "side", front = direction === "front";
  // side: one palm above the ear; front and back: one hand over the other, fingers pointing up and inwards
  const palm = (up: number): Arm => side
    ? { hand: [.088, 1.70, 0], palm: [-1, 0, 0], elbow: [1, -.6, .6], open: true, bar: [0, .64, .77] }
    : { hand: [.045, (front ? 1.735 : 1.69) + up, (front ? .090 : -.100) + (front ? up : -up) * .5], palm: [0, 0, front ? -1 : 1], elbow: [1, -.3, front ? .6 : .1], open: true, bar: front ? [-.40, -.92, 0] : [.45, .9, 0] };
  return {
    id: "neck-isometric-" + direction,
    en,
    fr,
    area: "neck",
    gear: ["bodyweight"],
    main: ["traps"],
    tempo: "hold",
    a: standing({ lean: 0, arms: side ? { l: palm(0), r: hang() } : { l: palm(.02), r: palm(-.02) } }),
    view: { az: front ? 48 : side ? 24 : 132, y: 1.55, h: .82 },
    steps: {
      fr: [
        "Tiens-toi droit, menton légèrement rentré.",
        "Exerce une pression très légère contre la main sans bouger la tête.",
        "Respire puis relâche progressivement.",
        "À éviter : forcer ou retenir ton souffle.",
      ],
      en: [
        "Stand tall with a slight chin tuck.",
        "Press very gently against your hand without moving your head.",
        "Keep breathing and gradually release.",
        "Avoid: straining or holding your breath.",
      ],
    },
  };
}

export function comboRaise(alt: boolean): Exercise {
  const pose = (_: number, t: number) => {
    const phase = t * 3, lift = Math.min(1, phase, 3 - phase), turn = Math.max(0, Math.min(1, phase - 1));
    const height = alt ? Math.sin(2 * Math.PI * t) ** 2 : lift;
    const arm = (to: number): Arm => { const plane = 40 + (to - 40) * Math.min(1, height * 4), up = Math.min(1, height * 1.4); return { shoulder: [16 + 70 * height, plane, 0], elbow: 11, grip: 125 * (1 - up) + palmDown(plane) * up }; };
    const arms = alt ? { l: arm(t < .5 ? 0 : 77), r: arm(t < .5 ? 77 : 0) } : arm(77 - 77 * turn);
    return standing({ arms });
  };
  return {
    id: alt ? "dumbbell-alternating-delt-raise" : "dumbbell-lateral-to-front",
    en: alt ? "Alternating deltoid raise" : "Lateral to front raise",
    fr: alt ? "Élévations croisées alternées avec haltères" : "Élévations latérales puis frontales avec haltères",
    area: "shoulders",
    gear: ["dumbbell"],
    main: ["side-delts", "front-delts"],
    help: ["traps"],
    pose,
    tempo: "cycle",
    seconds: alt ? 6 : 4,
    props: [{ type: "dumbbells" }],
    steps: {
      fr: [
        "Debout, choisis des haltères légers.",
        alt ? "Monte un bras devant et l’autre sur le côté." : "Monte sur les côtés puis rapproche les bras devant toi.",
        alt ? "Redescends puis inverse les rôles." : "Redescends devant les cuisses.",
        "À éviter : monter au-dessus des épaules.",
      ],
      en: [
        "Stand tall with light dumbbells.",
        alt ? "Lift one arm forward and the other sideways." : "Raise to the sides and sweep forward at shoulder height.",
        alt ? "Lower and switch sides." : "Lower in front of your thighs.",
        "Avoid: raising above shoulder level.",
      ],
    },
  };
}

export function sideRaise(rotation: boolean): Exercise {
  const pose = (d: number): Pose => ({
    pelvis: [0, .167, 0],
    roll: -83,
    lean: 0,
    neck: [0, 0],
    legs: { l: { hip: [10, 3, 0], knee: 19, ankle: 10 }, r: { hip: [10, -9, 0], knee: 19, ankle: 10 } },
    arms: {
      l: rotation ? { shoulder: [6, 90, -55 + 90 * d], elbow: 90, grip: 90 } : { shoulder: [8 + 74 * d, 78, 0], elbow: 12, grip: 90 + 12 * d },
      r: { shoulder: [172, 28, 0], elbow: 5, grip: 180, open: true },
    },
  });
  return {
    id: rotation ? "dumbbell-external-rotation" : "dumbbell-side-lying-raise",
    en: rotation ? "Side-lying dumbbell external rotation" : "Side-lying one-arm lateral raise",
    fr: rotation ? "Rotation externe couché sur le côté" : "Élévation latérale couché sur le côté",
    area: "shoulders",
    gear: ["dumbbell"],
    main: [rotation ? "rear-delts" : "side-delts"],
    pose,
    props: [{ type: "mat", turn: 90 }, { type: "dumbbells", side: "l" }],
    view: { az: 23, el: 17 },
    steps: {
      fr: [
        "Allonge-toi sur le côté, bassin stable.",
        rotation ? "Coude au flanc, tourne l’avant-bras vers le plafond." : "Monte le bras du dessus, coude souple.",
        "Reviens lentement vers le sol.",
        "À éviter : rouler en arrière.",
      ],
      en: [
        "Lie on your side with hips stacked.",
        rotation ? "Keep your elbow tucked and rotate your forearm toward the ceiling." : "Lift your top arm with a soft elbow.",
        "Lower slowly toward the floor.",
        "Avoid: rolling backward.",
      ],
    },
  };
}

export function sumo(d: number): Pose {
  const legs = Math.min(1, d * 1.65), pull = Math.max(0, (d - .52) / .48); // both hands on the handle, slightly turned in: the wrists stay straight when the elbows open
  return standing({ bend: 82 - 76 * legs, lean: 34 - 33 * legs, legs: foot(.32, 29), arms: { ...byChest([.062, -.35 + .47 * pull, .20 + .04 * pull], [0, -.5 * pull, -1], [1, .1 + .3 * pull, -.28], [1, 0, .7 * pull]) as Extract<Arm, { hand: V3 }>, wrist: .75 - .45 * pull } });
}

export function cuban(_: number, t: number): Pose {
  const d = t < .5 ? t / .47 : Math.max(0, (1 - t) / .47); // up during one half of the loop, back during the other
  const e = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lift = e(d * 3), turn = e(d * 3 - 1), press = e(d * 3 - 2);
  // 1 elbows up, forearms hanging; 2 forearms turn up; 3 press. The handles stay across the body, palms back, then down, then forwards.
  const el = 14 + 70 * lift, a = (90 - 180 * turn) * Math.PI / 180, reach = .31, start: V3 = [.24, -.35, .12];
  const elbow: V3 = [.18 + .29 * Math.sin(el * Math.PI / 180), .22 - .29 * Math.cos(el * Math.PI / 180), .03], bent: V3 = [elbow[0] - .02, elbow[1] - reach * Math.sin(a), elbow[2] + reach * Math.cos(a)];
  const mix = (p: V3, q: V3, k: number): V3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k], hand = mix(mix(start, bent, lift), [.213, .905, .045], press);
  return standing({ arms: byChest(hand, [0, -Math.sin(Math.PI * turn), -Math.cos(Math.PI * turn)], mix([1, .3 * lift, -.4 + .3 * lift], [1, -.3, .1], turn)) });
}

export function ironCross(d: number): Pose {
  return standing({ legs: foot(.2, 19), lean: 4 + 25 * d, bend: 6 + 90 * d, arms: { shoulder: [86 + 21 * d, 78 - 76 * d, 0], elbow: 10, grip: palmDown(78 - 76 * d) } });
}

/** One dumbbell held by its head with both hands: it stays in line with the arms. */
export const twoHands = (el: number): Arm => ({ shoulder: [el, 0, 0], elbow: 14, grip: 90, width: .045 });

/** Face down on an incline bench, toes on the floor: chest-supported raises and presses. */
export const onIncline = (arms: Pose["arms"], p: Partial<Pose> = {}): Pose => ({ pelvis: [0, .64, 0], lean: 55, neck: [-6, -6], legs: foot(.24, 8, -.745, { tip: 43 }), arms, ...p });
export const inclinePad: Prop[] = [{ type: "pad", size: [.275, .085, .59], pos: [0, .67, .29], tilt: -35 }, { type: "rod", from: [0, 0, .12], to: [0, .56, .12] }, { type: "rod", from: [-.22, .02, .12], to: [.22, .02, .12] }, { type: "rod", from: [0, .02, .12], to: [0, .02, .60] }, { type: "rod", from: [-.22, .02, .60], to: [.22, .02, .60] }, { type: "rod", from: [0, 0, .44], to: [0, .72, .44] }];
/** Face down on the incline bench, the bar is pushed out in front of the head. */
export function antiGravity(tool: "barbell" | "ez-bar"): Exercise {
  const pose = (d: number) => onIncline(byChest([tool === "barbell" ? .27 : .215, .30 + .49 * d, .25 + .02 * d + .05 * Math.sin(Math.PI * d)], [0, -.5, 1], [tool === "barbell" ? .7 : .5, -1, -.2]), { neck: [-10, -10] });
  return {
    id: tool + "-anti-gravity-press",
    en: tool === "barbell" ? "Barbell anti-gravity press" : "EZ-bar anti-gravity press",
    fr: tool === "barbell" ? "Développé à la barre couché sur banc incliné" : "Développé à la barre EZ couché sur banc incliné",
    area: "shoulders",
    gear: [tool, "bench"],
    main: ["front-delts", "side-delts"],
    help: ["triceps", "traps", "rear-delts"],
    pose,
    props: [...inclinePad, { type: "barbell", plates: "none", ez: tool === "ez-bar", length: tool === "barbell" ? 1.5 : undefined }],
    load: 8,
    view: { az: 62, el: 10 },
    steps: {
      fr: ["Couché sur le ventre sur un banc incliné, barre légère devant le haut de la poitrine.", "Pousse la barre droit devant la tête jusqu’à tendre les bras.", "Ramène-la lentement vers toi.", "À éviter : décoller la poitrine du banc, charger lourd."],
      en: ["Lie face down on an incline bench with a light bar in front of the upper chest.", "Press the bar straight out past your head until the arms are long.", "Bring it back slowly.", "Avoid: lifting the chest off the bench, heavy loads."],
    },
  };
}
