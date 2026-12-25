import type { Exercise } from "../types.ts";
import { byChest } from "../postures.ts";
import { squat, pull, lunge, step, bridge, sled, kneeMachine, hips, nordic, kick, ankleWork, unilateral, lateral, heels, through, hyper, jump, monster, bandCurl, resisted, overhead, leverage, smithPistol, assisted, swing, pinHinge } from "./leg-kit.ts";

function cleanGrip(...args: Parameters<typeof squat>): Exercise {
  const base = squat(...args);
  const arms = byChest([.345, .28, .075], [0, 1, 0], [.15, .12, 1]);
  return { ...base, pose: (d, t) => ({ ...base.pose!(d, t), arms }) };
}

function ropeHinge(band: boolean): Exercise {
  const base = through(band);
  return { ...base, pose: (d, t) => ({
    ...base.pose!(d, t),
    arms: byChest([.055, -.31 + .06 * d, .15 + .10 * d], [-1, 0, 0], [.6, -.5, -1], [0, .45, 1]),
  }) };
}

export const legs: Exercise[] = [
  squat("bodyweight-squat", "Squat au poids du corps", "Bodyweight squat", "bodyweight", ["air squat"]),
  cleanGrip("barbell-front-squat", "Squat avant à la barre", "Front squat (barbell)", "barbell", ["front barbell squat", "front squat (clean grip)"]),
  squat("dumbbell-goblet-squat", "Goblet squat avec haltère", "Dumbbell goblet squat", "dumbbell"),
  squat("kettlebell-goblet-squat", "Goblet squat avec kettlebell", "Kettlebell goblet squat", "kettlebell", ["goblet squat"]),
  squat("smith-squat", "Squat à la Smith", "Smith machine squat", "smith"),
  squat("dumbbell-squat", "Squat avec haltères", "Dumbbell squat", "dumbbell", ["weighted squat"]),
  squat("kettlebell-front-squat", "Squat avant avec deux kettlebells", "Double kettlebell front squat", "kettlebell", ["front squats with two kettlebells"]),
  squat("band-squat", "Squat avec élastique", "Band squat", "band", ["squats with bands", "squats - with bands"]),

  squat("barbell-wide-squat", "Squat large à la barre", "Wide stance barbell squat", "barbell", [], .296),
  squat("barbell-narrow-squat", "Squat serré à la barre", "Narrow stance squat", "barbell", ["narrow stance squats"], .1),
  squat("dumbbell-plie-squat", "Squat sumo avec haltère", "Plié dumbbell squat", "dumbbell", ["plie dumbbell squat"], .31),
  squat("barbell-box-squat", "Box squat à la barre", "Box squat", "barbell", ["barbell squat to a bench", "speed box squat"], .19, true),
  cleanGrip("barbell-front-box-squat", "Squat avant sur banc", "Front barbell squat to a bench", "barbell", [], .18, true),
  squat("dumbbell-box-squat", "Squat sur banc avec haltères", "Dumbbell squat to a bench", "dumbbell", [], .17, true),
  squat("chair-squat", "Squat sur chaise", "Chair squat", "bodyweight", ["sit to stand"], .17, true),

  pull("barbell-deadlift", "Soulevé de terre classique", "Barbell deadlift", "barbell", ["conventional deadlift"], 92, 65),
  pull("barbell-sumo-deadlift", "Soulevé de terre sumo", "Sumo deadlift", "barbell", [], 104, 48, .34),
  pull("dumbbell-romanian-deadlift", "Soulevé de terre roumain avec haltères", "Dumbbell romanian deadlift", "dumbbell", ["dumbbell RDL"]),
  pull("barbell-stiff-leg-deadlift", "Soulevé de terre jambes tendues", "Stiff-legged barbell deadlift", "barbell", [], 8, 72),
  pull("dumbbell-stiff-leg-deadlift", "Soulevé de terre jambes tendues avec haltères", "Stiff-legged dumbbell deadlift", "dumbbell", [], 8, 72),
  pull("smith-stiff-leg-deadlift", "Soulevé de terre jambes tendues à la Smith", "Smith machine stiff-legged deadlift", "smith", [], 8, 72),
  pull("barbell-good-morning", "Good morning à la barre", "Good morning", "barbell", [], 18, 63),
  pull("band-good-morning", "Good morning avec élastique", "Band good morning", "band", [], 18, 63),
  pull("cable-deadlift", "Soulevé de terre à la poulie basse", "Cable deadlift", "cable", ["cable deadlifts"], 72, 55),

  lunge("bulgarian-split-squat", "Squat bulgare", "Bulgarian split squat", "bodyweight"),
  lunge("dumbbell-bulgarian-split-squat", "Squat bulgare avec haltères", "Bulgarian split squat (dumbbell)", "dumbbell"),
  lunge("barbell-bulgarian-split-squat", "Squat bulgare à la barre", "Barbell Bulgarian split squat", "barbell", ["one leg barbell squat"]),
  lunge("smith-split-squat", "Fente statique à la Smith", "Smith single-leg split squat", "smith"),
  lunge("bodyweight-split-squat", "Fente statique", "Bodyweight split squat", "bodyweight"),
  lunge("dumbbell-lunge", "Fente dynamique avec haltères", "Dumbbell lunge", "dumbbell", ["dumbbell lunges"]),
  lunge("barbell-lunge", "Fente avant à la barre", "Barbell lunge", "barbell"),
  lunge("dumbbell-reverse-lunge", "Fente arrière avec haltères", "Dumbbell reverse lunge", "dumbbell", ["dumbbell rear lunge"]),

  lunge("walking-lunge", "Fente marchée", "Walking lunge", "bodyweight", ["bodyweight walking lunge"]),
  lunge("barbell-walking-lunge", "Fente marchée à la barre", "Barbell walking lunge", "barbell"),
  lunge("dumbbell-walking-lunge", "Fente marchée avec haltères", "Dumbbell walking lunge", "dumbbell"),
  lunge("reverse-lunge", "Fente arrière", "Reverse lunge", "bodyweight"),
  lunge("barbell-reverse-lunge", "Fente arrière à la barre", "Barbell reverse lunge", "barbell"),
  step("step-up", "Montée sur marche", "Step-up", "bodyweight"),
  step("barbell-step-up", "Montée sur banc à la barre", "Barbell step up", "barbell"),
  step("dumbbell-step-up", "Montée sur banc avec haltères", "Dumbbell step up", "dumbbell"),
  step("step-up-knee-raise", "Montée sur marche avec levée de genou", "Step-up with knee raise", "bodyweight", true),

  bridge("glute-bridge", "Pont fessier", "Glute bridge", "bodyweight", ["butt lift (bridge)", "relevé de bassin"]),
  bridge("single-leg-glute-bridge", "Pont fessier sur une jambe", "Single leg glute bridge", "bodyweight", [], true),
  bridge("barbell-glute-bridge", "Pont fessier à la barre", "Barbell glute bridge", "barbell"),
  bridge("barbell-hip-thrust", "Hip thrust à la barre", "Barbell hip thrust", "barbell"),
  bridge("hip-thrust", "Hip thrust au poids du corps", "Hip thrust", "bodyweight"),
  bridge("single-leg-hip-thrust", "Hip thrust unilatéral", "Single-leg hip thrust", "bodyweight", [], true),

  sled("leg-press", "Presse à cuisses", "Leg press", .16, false, false, ["horizontal leg press"]),
  sled("leg-press-narrow", "Presse à cuisses pieds serrés", "Narrow stance leg press", .09),
  sled("leg-press-wide", "Presse à cuisses pieds larges", "Wide stance leg press", .245),
  sled("leg-press-single", "Presse à cuisses unilatérale", "Single-leg press", .12, false, true),
  sled("hack-squat", "Hack squat guidé", "Hack squat", .17, true),
  sled("hack-squat-narrow", "Hack squat pieds serrés", "Narrow stance hack squat", .1, true, false, ["narrow stance hack squats"]),

  kneeMachine("lying-leg-curl", "Flexion des jambes couchée", "Lying leg curl", ["lying leg curls", "Lying curls hamstrings"]),
  kneeMachine("seated-leg-curl", "Flexion des jambes assise", "Seated leg curl", ["Seated curls hamstrings"]),
  kneeMachine("standing-leg-curl", "Flexion de jambe debout", "Standing leg curl", [], true),
  kneeMachine("single-leg-extension", "Extension de jambe unilatérale", "Single-leg leg extension", [], true),
  hips(true),
  hips(false),
  kneeMachine("lying-single-leg-curl", "Flexion unilatérale couchée", "Lying single-leg curl", [], true),
  kneeMachine("seated-single-leg-curl", "Flexion unilatérale assise", "Seated single-leg curl", [], true),

  nordic("nordic-curl", "Curl nordique", "Nordic curl", ["floor glute-ham raise", "natural glute ham raise"]),
  nordic("reverse-nordic-curl", "Nordique inversé", "Reverse Nordic curl", [], true),
  nordic("barbell-kneeling-squat", "Squat à genoux à la barre", "Kneeling squat", [], false, true),
  nordic("glute-ham-raise", "Extension au banc à ischio-jambiers", "Glute ham raise", [], false, false, true),
  kick("glute-kickback", "Extension de hanche à quatre pattes", "Glute kickback", ["donkey kick"]),
  kick("quadruped-leg-lift", "Élévation de jambe tendue à quatre pattes", "Straight leg lift", ["leg lift"], false, true),
  kick("fire-hydrant", "Abduction à quatre pattes", "Fire hydrant", [], true),
  kick("band-quadruped-extension", "Extension de hanche avec élastique", "Band quadruped hip extension", ["hip extension with bands"], false, true, true),

  ankleWork("cable-glute-kickback", "Extension de hanche à la poulie", "Cable glute kickback", "glutes", false, ["one-legged cable kickback"]),
  ankleWork("cable-hip-adduction", "Adduction de hanche à la poulie", "Cable hip adduction", "adductors"),
  ankleWork("cable-hip-abduction", "Abduction de hanche à la poulie", "Cable hip abduction", "abductors"),
  ankleWork("cable-hip-flexion", "Flexion de hanche à la poulie", "Cable hip flexion", "quads"),
  ankleWork("band-hip-flexion", "Flexion de hanche avec élastique", "Hip flexion with band", "quads", true),
  ankleWork("band-hip-abduction", "Abduction debout avec élastique", "Band hip abduction", "abductors", true),
  ankleWork("band-kickback", "Extension debout avec élastique", "Standing band kickback", "glutes", true),

  unilateral("kettlebell-single-leg-deadlift", "Soulevé de terre unilatéral avec kettlebell", "Kettlebell one-legged deadlift", "kettlebell"),
  unilateral("dumbbell-single-leg-deadlift", "Soulevé de terre unilatéral avec haltères", "Dumbbell single-leg deadlift", "dumbbell"),
  unilateral("single-leg-deadlift", "Bascule sur une jambe", "Bodyweight single-leg deadlift", "bodyweight"),
  unilateral("pistol-squat", "Squat pistolet", "Pistol squat", "bodyweight"),
  unilateral("kettlebell-pistol-squat", "Squat pistolet avec kettlebell", "Kettlebell pistol squat", "kettlebell"),
  unilateral("single-leg-box-squat", "Squat unilatéral sur banc haut", "Single-leg high box squat", "box"),
  lateral(true),
  lateral(false),

  heels(true),
  heels(false),
  ropeHinge(false),
  ropeHinge(true),
  hyper(false),
  hyper(true),

  lunge("barbell-elevated-reverse-lunge", "Fente arrière à la barre sur marche", "Elevated back lunge", "barbell"),
  jump(false),
  jump(true),
  monster,
  bandCurl,

  resisted(squat("", "", "", "barbell"), "band-barbell-squat", "Squat à la barre avec élastiques", "Squat with bands"),
  resisted(squat("", "", "", "barbell", [], .19, true), "band-barbell-box-squat", "Box squat à la barre avec élastiques", "Box squat with bands"),
  resisted(pull("", "", "", "barbell", [], 104, 48, .34), "band-sumo-deadlift", "Soulevé de terre sumo avec élastiques", "Sumo deadlift with bands"),
  overhead,
  leverage(true),
  leverage(false),
  smithPistol,

  assisted(squat("", "", "", "barbell"), "reverse-band-squat", "Squat à la barre assisté par élastiques", "Reverse band power squat"),
  assisted(squat("", "", "", "barbell", [], .19, true), "reverse-band-box-squat", "Box squat assisté par élastiques", "Reverse band box squat"),
  assisted(pull("", "", "", "barbell", [], 104, 48, .34), "reverse-band-sumo-deadlift", "Soulevé de terre sumo assisté par élastiques", "Reverse band sumo deadlift"),
  swing(true),
  swing(false),

  pinHinge(),
];
