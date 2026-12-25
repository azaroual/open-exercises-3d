// Exercises that need something unusual: a towel, a cambered bar, a bar in one hand, a neck bent sideways.
import type { Arm, Exercise, Leg, Pose, Prop, V3 } from "../types.ts";
import { foot, hang, mix, standing } from "../postures.ts";
import { free, row, supported } from "./back-kit.ts";

const loose = hang(90, { open: true }), R = Math.PI / 180;
/* ---------- Rows with a towel around a post ---------- */
const POST = .52, cloth = (hand: "handL" | "handR", y: number, x: number): Prop => ({ type: "rod", from: hand, to: [x, y, POST - .03], r: .014, cloth: true });
function towelRow(id: string, en: string, fr: string, also: string[], o: { one?: boolean; squat?: boolean }): Exercise {
  const y = o.squat ? .98 : 1.20, w = o.one ? .03 : .085, hand: Arm = { hand: [w, y, .10], bar: [0, 1, .25], palm: [-1, 0, 0], elbow: [.4, -.8, -.6] };
  const pose = (end: boolean): Pose => {
    const arms = o.one ? { l: hand, r: free() } : hand, reach = o.one ? { l: end ? -12 : 5, r: 2 } : end ? -12 : 5;
    if (o.squat) return { pelvis: [0, end ? .56 : .53, end ? -.27 : -.48], lean: end ? 10 : -1, spine: [-2, -2], neck: [0, 0], reach, legs: foot(.15, 14, -.045), arms };
    const s = end ? 85 : 71.5; return { pelvis: [0, .085 + .848 * Math.sin(s * R), -.05 - .848 * Math.cos(s * R)], lean: s - 90, neck: [0, 0], spine: [0, 0], reach, legs: foot(.13, 6, -.05), arms };
  };
  return { id, en, fr, also, area: "back", gear: ["bodyweight"], main: ["upper-back", "lats"], help: ["biceps", "forearms", "rear-delts", ...o.squat ? ["quads" as const] : []], a: pose(false), b: pose(true), view: { az: 62 },
    props: [{ type: "rod", from: [0, 0, POST], to: [0, 2.05, POST], r: .035 }, { type: "pad", size: [.5, .03, .4], pos: [0, .015, POST] }, cloth("handL", y + .03, .03), ...o.one ? [cloth("handL", y + .03, -.03)] : [cloth("handR", y + .03, -.03)]],
    steps: {
      fr: [`Passe une serviette autour d’un poteau solide, ${o.one ? "tiens les deux bouts d’une main" : "un bout dans chaque main"}${o.squat ? ", et descends en squat" : ", et penche-toi en arrière, corps droit"}.`, "Tire les coudes vers les hanches en serrant les omoplates.", "Repars lentement jusqu’au bras tendu.", o.squat ? "À éviter : te relever avec les jambes." : "À éviter : plier les hanches ou utiliser une serviette usée."],
      en: [`Loop a towel around a solid post, ${o.one ? "both ends in one hand" : "one end in each hand"}${o.squat ? ", and sit into a squat" : ", and lean back with a straight body"}.`, "Pull your elbows to your hips and squeeze your shoulder blades.", "Go back slowly to a straight arm.", o.squat ? "Avoid: standing up with your legs." : "Avoid: bending at the hips or using a worn towel."] } };
}
/* ---------- One-arm barbell snatch ---------- */
const W = .175, idle: Arm = { shoulder: [6, 36, 0], elbow: 14, grip: 90, open: true };
/** The bar leaves the floor between the feet and ends above the shoulder. */
const path = (y: number) => .03 + (W - .03) * Math.min(1, Math.max(0, (y - .6) / .6));
const one = (y: number, z: number, lean: number, h: number, back: number, palm: V3 = [0, -1, 0], elbow: V3 = [.6, .2, -1], shrug = 0, legs: Leg = foot(.23, 22, -.045)): Pose => ({ pelvis: [0, h, -back], lean, shrug: { l: shrug, r: 0 }, legs, arms: { l: { hand: [path(y), y, z], bar: "x", palm, elbow }, r: idle } });
/** Height of the bar when the arm is straight overhead, above z. */
const above = (h: number, lean: number, back: number, z: number): number => { const c = Math.cos(lean * R), s = Math.sin(lean * R), y = h + (.312 + .255) * c + .012 * s, d = (.312 + .255) * s - .012 * c - back; return y + Math.sqrt(.604 ** 2 - (W - .166) ** 2 - (z - d) ** 2); };
const up = (h: number, lean: number, back: number, z = .01) => one(above(h, lean, back, z), z, lean, h, back, [0, 0, 1], [1, -.3, .2], 9);
const floor = one(.225, .06, 50, .517, .285), knee = one(.522, .10, 43, .779, .26), thigh = one(.70, .145, 24, .838, .138), drive = one(.95, .125, -4, 1.0, -.02, [0, -1, 0], [.8, .3, -.8], 15, foot(.23, 22, -.045, { tip: 30 }));
const high = one(1.27, .29, -3, .94, .015, [0, -1, 0], [1, .1, -.5], 13), turn = one(1.60, .24, 3, .82, .08, [0, -.1, 1], [1, -.6, 0], 10), middle = one(1.47, .33, 0, .87, .05, [0, -.62, .78], [1, -.1, -.2], 11), low = up(.80, 8, .085), lock = up(.95, 0, .02);
const keys: [number, Pose][] = [[0, floor], [.15, knee], [.22, thigh], [.28, drive], [.325, high], [.35, middle], [.375, turn], [.415, low], [.48, low], [.60, lock], [.70, lock], [.78, one(1.70, .24, -3, .93, .02, [0, 0, 1], [1, -.5, 0])], [.81, one(1.44, .34, 0, .92, .04, [0, -.62, .78], [1, -.2, -.2])], [.85, one(1.08, .25, 0, .92, .05, [0, -1, 0], [1, 0, -.6])], [.90, thigh], [.95, knee], [1, floor]];
/* ---------- Neck ---------- */
/** Point on the right side of the head (d above the base of the neck) when the head bends to the left by a degrees. */
const temple = (a: number, d: number, off: number): V3 => { const s = Math.sin(a * R), c = Math.cos(a * R); return [d * s - off * c, 1.50 + d * c + off * s, .035]; };
const T = 34, at = temple(T, .20, .112), n: V3 = [Math.cos(T * R), -Math.sin(T * R), 0]; // n: from the hand to the head, world
export const special: Exercise[] = [
  towelRow("towel-row", "Standing towel row", "Rowing debout à la serviette", ["bodyweight standing row with towel"], {}),
  towelRow("one-arm-towel-row", "One-arm standing towel row", "Rowing debout à un bras à la serviette", ["bodyweight standing single-arm row with towel"], { one: true }),
  towelRow("squat-towel-row", "Squatting towel row", "Rowing en squat à la serviette", ["bodyweight squatting row with towel"], { squat: true }),
  { ...row(["kettlebell-towel-row", "Rowing à un bras, kettlebell tenu à la serviette", "One-arm kettlebell towel row", "single-arm towel row"], "kettlebell", { one: true }), help: ["forearms", "biceps", "rear-delts"], props: [{ type: "kettlebell", side: "l", towel: .17 }],
    steps: { fr: ["Passe une serviette dans la poignée du kettlebell et serre les deux bouts d’une main.", "Buste penché, dos plat, tire le coude vers la hanche.", "Redescends lentement sans lâcher la serviette.", "À éviter : tourner le buste pour lancer la charge."], en: ["Thread a towel through the kettlebell handle and grip both ends in one hand.", "Hinged with a flat back, pull your elbow to your hip.", "Lower slowly without losing the towel.", "Avoid: twisting your torso to swing the weight."] } },
  { ...supported(["cambered-bar-seal-row", "Rowing allongé sur banc haut, barre cambrée", "Cambered bar seal row", "cambered bar lying row"], { tool: "barbell", flat: true, end: [.34, .07, .175] }), props: [...supported(["x", "x", "x"], { flat: true, tool: "barbell" }).props!.filter(p => p.type !== "barbell"), { type: "barbell", plates: "small", camber: .09 }],
    steps: { fr: ["À plat ventre sur un banc haut, tiens la barre aux deux extrémités du creux.", "Tire les coudes vers le plafond : le creux de la barre passe sous le banc.", "Redescends lentement, bras longs.", "À éviter : décoller la poitrine."], en: ["Lie face down on a high bench and hold the bar on each side of its bend.", "Pull your elbows to the ceiling: the bend lets the bar clear the bench.", "Lower slowly to long arms.", "Avoid: lifting your chest."] } },
  { ...row(["smith-one-arm-row", "Rowing guidé à un bras", "One-arm Smith machine row", "smith single-arm row"], "smith", { one: true, w: .20 }), props: [{ type: "barbell", side: "l" }, { type: "smith", side: "l" }] },
  { id: "barbell-one-arm-snatch", en: "One-arm barbell snatch", fr: "Arraché à la barre à un bras", also: ["barbell single-arm snatch"], area: "full-body", gear: ["barbell"], main: ["glutes", "front-delts"], help: ["quads", "traps", "abs", "forearms"], tempo: "cycle", seconds: 4.8, load: 20, view: { az: 62, el: 9 }, props: [{ type: "barbell", side: "l", plates: "small" }],
    pose: (_, t) => { const i = keys.findIndex(([k]) => t <= k); if (i <= 0) return keys[0][1]; const [a, p] = keys[i - 1], [b, q] = keys[i]; return mix(p, q, (t - a) / (b - a)); },
    steps: { fr: ["Tiens une barre légère d’une main, en son milieu, dos plat.", "Pousse dans le sol, tends vivement les hanches et garde la barre proche.", "Passe dessous, bras tendu en haut, puis redresse-toi.", "À éviter : tirer avec le bras ou charger avant de savoir équilibrer la barre."], en: ["Hold a light bar in one hand, at its middle, back flat.", "Push through the floor, snap your hips and keep the bar close.", "Drop under it with a straight arm, then stand up.", "Avoid: pulling with your arm, or adding weight before you can balance the bar."] } },
  { id: "neck-side-stretch", en: "Side neck stretch", fr: "Étirement latéral du cou", also: ["neck side stretch", "ear to shoulder"], area: "stretch", gear: ["bodyweight"], main: ["traps"], tempo: "hold", view: { az: 14, el: 6, h: .95, y: 1.45 }, a: standing({ tilt: 32, neck: [0, 0], arms: loose, shrug: -4 }),
    steps: { fr: ["Debout ou assis, épaules basses, regard devant toi.", "Penche l’oreille vers l’épaule sans la monter.", "Respire calmement, puis change de côté.", "À éviter : tourner la tête ou forcer."], en: ["Stand or sit with low shoulders, looking ahead.", "Let your ear move toward your shoulder without lifting it.", "Breathe easily, then switch sides.", "Avoid: turning your head or forcing."] } },
  { id: "neck-side-push-stretch", en: "Assisted side neck stretch", fr: "Étirement latéral du cou avec la main", also: ["side push neck stretch"], area: "stretch", gear: ["bodyweight"], main: ["traps"], tempo: "hold", view: { az: 14, el: 6, h: .95, y: 1.45 },
    a: standing({ tilt: T, neck: [0, 0], shrug: { l: -4, r: 0 }, arms: { l: loose, r: { hand: [-at[0], at[1], at[2]], open: true, palm: [-n[0], n[1], n[2]], bar: [0, 0, 1], wrist: 0, elbow: [1, -.2, -.1] } } }),
    steps: { fr: ["Pose une main sur le côté de la tête, épaules basses.", "Pousse doucement la tête vers l’épaule opposée.", "Respire calmement, puis change de côté.", "À éviter : tirer d’un coup ou monter l’épaule."], en: ["Place one hand on the side of your head, shoulders low.", "Gently push your head toward the other shoulder.", "Breathe easily, then switch sides.", "Avoid: jerking or lifting your shoulder."] } },
];
