// Building blocks shared by chest.ts and more-chest.ts (this is not a list of exercises): what you lie on, presses whose forearm
// follows the push, arcs for the flyes, straight push-ups. Points and directions of the hands are given in the chest frame.
import type { Arm, Exercise, Gear, Muscle, Pose, Prop, V3 } from "../types.ts";
import { flat, foot, plank, seated, standing, supine } from "../postures.ts";

const RAD = Math.PI / 180;
export const plus = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const blend = (a: V3, b: V3, d: number): V3 => plus(a, plus(b, a, -1), d);
/** The room seen from a chest that leans by t: up, and level towards the front (towards the feet when lying). */
export const up = (t: number): V3 => [0, Math.cos(t * RAD), -Math.sin(t * RAD)];
export const ahead = (t: number): V3 => [0, Math.sin(t * RAD), Math.cos(t * RAD)];
const SHOULDER: V3 = [.18, .22, 0];
/** Elbow just behind the hand, so that the forearm lies along the push. */
export const behind = (hand: V3, push: V3, out = .09): V3 => plus(plus(plus(hand, push, -.33), SHOULDER, -1), [out, -.3 * out, 0]);

/** Arm moving on an arc, given like a shoulder angle (elevation, plane). The soft elbow always bends towards the middle of the body, as if hugging a barrel. */
export function arc(el: number, pl: number, soft = 20, grip = 0, more: Partial<Extract<Arm, { shoulder: V3 }>> = {}, hug: V3 = [-1, 0, 1]): Arm {
  const e = el * RAD, p = pl * RAD, d: V3 = [Math.sin(e) * Math.sin(p), -Math.cos(e), Math.sin(e) * Math.cos(p)], s = Math.sin(p), c = Math.cos(p);
  const from: V3 = [c * Math.cos(e) * s - s * c, c * Math.sin(e), c * Math.cos(e) * c + s * s], want = plus(hug, d, -dot(hug, d));
  return { shoulder: [el, pl, -Math.atan2(dot(cross(from, want), d), dot(from, want)) / RAD], elbow: soft, grip, ...more };
}

// ---------- what you lie or sit on ----------
export type Place = { t: number; props: Prop[]; gear: Gear[]; pose: (arms: Pose["arms"], reach?: Pose["reach"], more?: Partial<Pose>) => Pose; set: [string, string] };
const lying = { fr: "Ancre les pieds au sol et serre les omoplates contre le banc.", en: "Plant your feet and draw your shoulder blades together against the pad." };
export const bench: Place = { t: -90, gear: ["bench"], props: [{ type: "bench", angle: 0, pos: [0, 0, -.17] }], pose: (arms, reach = -8, more) => supine(.43, { arms, reach, ...more }), set: [lying.fr, lying.en] };
export const incline = (angle = 30): Place => ({ t: angle - 90, gear: ["bench"], props: [{ type: "bench", angle, pos: [0, 0, -.075] }], pose: (arms, reach = -8, more) => seated(.43, { lean: angle - 90, neck: [0, 0], arms, reach, legs: foot(.21, 12, .39), ...more }),
  set: [`Banc incliné à ${angle}°, fesses et omoplates calées contre le dossier.`, `Set the bench to ${angle}°, hips and shoulder blades tight against the pad.`] });
/** Head lower than the hips, knees over one roller and feet hooked under the other. */
export const decline: Place = (() => {
  const A = 18, lean = -90 - A, s = Math.sin(A * RAD), c = Math.cos(A * RAD), h = .60, z = .22, on = (d: number, n: number): V3 => [0, h + d * s + n * c, z + d * c - n * s], P = on(0, .112), knee: V3 = [0, P[1] + .43 * Math.sin((A + 12) * RAD), P[2] + .43 * Math.cos((A + 12) * RAD)], down = (A + 12 - 98) * RAD, ank: V3 = [0, knee[1] + .42 * Math.sin(down), knee[2] + .42 * Math.cos(down)];
  const side = (f: (x: number) => Prop[]) => [-1, 1].flatMap(f), under: V3 = [0, knee[1] - .151, knee[2] - .052], over: V3 = [0, ank[1] + .100, ank[2] + .055], post = under[2] - .03, head = on(-.74, -.07);
  return { t: lean, gear: ["bench"], pose: (arms, reach = -8, more) => ({ pelvis: P, lean, spine: [-3, 3], neck: [0, 0], legs: { hip: [12, 7, 0], knee: 98, ankle: -4 }, arms, reach, ...more }),
    props: [{ type: "pad", size: [.28, .07, 1.06], pos: on(-.36, -.036), tilt: -A }, { type: "pad", size: [.52, .10, .10], pos: under }, { type: "pad", size: [.52, .085, .085], pos: over }, { type: "rod", from: [0, .04, post], to: under, r: .026 }, { type: "rod", from: [0, over[1], over[2]], to: [0, over[1] - .16, post], r: .016 }, { type: "rod", from: [0, .04, head[2]], to: head, r: .026 }, { type: "rod", from: [0, .10, head[2]], to: [0, .10, post], r: .022 }, ...side(x => [{ type: "rod", from: [0, .022, post], to: [x * .24, .022, post], r: .022 }, { type: "rod", from: [0, .022, head[2]], to: [x * .24, .022, head[2]], r: .022 }])],
    set: ["Banc décliné, tête en bas, jambes calées sous les boudins.", "Decline bench, head low, legs locked under the rollers."] };
})();
export const floor: Place = { t: -90, gear: [], props: [{ type: "mat", z: .05 }], pose: (arms, reach = -4, more) => supine(0, { arms, reach, ...more }), set: ["Allonge-toi au sol, genoux pliés, pieds à plat.", "Lie on the floor, knees bent, feet flat."] };
/** Upper back on an exercise ball, feet flat, hips held up. angle: 0 = body level, 40 = hips low, chest inclined. */
export function onBall(angle = 0, one = false): Place {
  const t = angle - 86, r = .29, sink = .035, at = angle ? .36 : .40, u: V3 = [0, Math.cos(t * RAD), Math.sin(t * RAD)], n: V3 = [0, -Math.sin(t * RAD), Math.cos(t * RAD)], y = r + n[1] * (r - sink + .112) - at * u[1], hipZ = .25, kneeZ = hipZ + Math.sqrt(Math.max(.05, .43 ** 2 - (y - .505) ** 2));
  const legs: Pose["legs"] = one ? { l: foot(.13, 6, kneeZ - .02), r: { hip: [angle ? 60 : 8, 2, 0], knee: 4, ankle: 5 } } : foot(.19, 10, kneeZ - .01);
  return { t, gear: ["ball"], props: [{ type: "ball", r, pos: [0, 0, hipZ + at * u[2] - n[2] * (r - sink + .112)] }], pose: (arms, reach = -6, more) => ({ pelvis: [0, y, hipZ], lean: t, neck: angle ? [0, 0] : [-4, -4], legs, arms, reach, ...more }),
    set: angle ? ["Dos calé sur le ballon, fesses basses, pieds à plat et écartés.", "Rest your back on the ball, hips low, feet flat and apart."] : ["Haut du dos sur le ballon, hanches hautes, genoux pliés à 90°.", "Upper back on the ball, hips high, knees bent to 90°."] };
}
/** Free hand: flat on the belly, or on the floor beside the body. */
export const belly: Arm = { hand: [.06, -.155, .132], in: "chest", palm: [0, 0, -1], bar: [-.35, -1, 0], open: true, elbow: [1, -.5, -.7] };
/** Hand on the hip, when standing. */
export const onHip: Arm = { hand: [.185, -.245, .055], in: "chest", palm: [-1, 0, -.35], bar: [.3, -.5, -1], open: true, elbow: [1, .1, -.55] };
export const aside: Arm = flat(.56, .06, .012, [1, -.6, -.1], 48);

// ---------- presses ----------
export type Grip = "over" | "under" | "neutral";
export type PressOpt = { on?: Place; tool?: "barbell" | "smith" | "dumbbell" | "kettlebell" | "cable"; grip?: Grip; w?: number; low?: V3; top?: V3; mode?: "both" | "single" | "alt"; also?: string[]; props?: Prop[]; gear?: Gear[]; main?: Muscle[]; help?: Muscle[]; steps?: { fr: string[]; en: string[] }; view?: Exercise["view"] };
/** Where the hands stop near the chest, for each kind of press. */
function lowPoint(o: Required<Pick<PressOpt, "on" | "tool" | "grip">> & PressOpt): V3 {
  const t = o.on.t, bar = o.tool === "barbell" || o.tool === "smith", y = t > -80 ? .155 : t < -100 ? .055 : .085; // high on an incline bench, low on a decline one
  if (o.on === floor) return o.grip === "neutral" ? [.355, .035, .285] : [.40, .07, .285];
  if (bar) return [o.w ?? (o.grip === "under" ? .30 : .37), o.grip === "under" ? y - .055 : y, o.grip === "under" ? .149 : t > -80 ? .142 : t < -100 ? .152 : .150];
  return o.grip === "neutral" ? [.285, y - .035, .13] : o.grip === "under" ? [.30, y - .055, .15] : [o.w ?? .37, y, .165];
}
export function press(id: string, en: string, fr: string, opt: PressOpt = {}): Exercise {
  const on = opt.on ?? bench, tool = opt.tool ?? (id.split("-")[0] as "barbell"), grip = opt.grip ?? (tool === "cable" ? "neutral" : "over"), mode = opt.mode ?? "both", bar = tool === "barbell" || tool === "smith", o = { ...opt, on, tool, grip };
  const U = up(on.t), low = opt.low ?? lowPoint(o), wide = bar ? low[0] : grip === "neutral" ? .13 : .155, reach = Math.sqrt(.612 ** 2 - (wide - .18) ** 2);
  const top: V3 = opt.top ?? (tool === "smith" ? plus(low, U, on.t > -80 ? .42 : on.t < -100 ? .36 : .435) : plus([wide, .22, 0], U, reach));
  const palm: V3 = grip === "neutral" ? [-1, 0, 0] : plus([0, 0, 0], ahead(on.t), grip === "over" ? 1 : -1);
  const arm = (d: number): Arm => { const hand = blend(top, low, d); if (!bar) hand[0] = low[0] + (top[0] - low[0]) * (1 - d) ** 2.2; return { hand, in: "chest", bar: grip === "neutral" ? ahead(on.t) : "x", palm, elbow: behind(hand, U, bar ? .05 : .07) }; }; // dumbbells come together at the very top only
  const free = on === floor ? aside : belly, props = bar ? [{ type: "barbell" } as Prop, ...(tool === "smith" ? [{ type: "smith" } as Prop] : [])] : tool === "cable" ? [{ type: "cable", grip: "handle", from: on.t > -80 ? [.92, .12, -.78] : [.92, .12, -.24], side: mode === "single" ? "l" : undefined } as Prop] : tool === "kettlebell" ? [{ type: "kettlebell", hold: "rack", side: mode === "single" ? "l" : undefined } as Prop] : [{ type: "dumbbells", side: mode === "single" ? "l" : undefined } as Prop];
  const load = bar ? ["la barre", "the bar"] : tool === "cable" ? ["les poignées", "the handles"] : tool === "kettlebell" ? ["la charge", "the weight"] : mode === "single" ? ["l’haltère", "the dumbbell"] : ["les haltères", "the dumbbells"], spot = on.t > -80 ? ["le haut des pectoraux", "your upper chest"] : on.t < -100 ? ["le bas des pectoraux", "your lower chest"] : ["le milieu des pectoraux", "your mid chest"];
  const held = grip === "under" ? ["paumes vers la tête", "palms towards your head"] : grip === "neutral" ? ["paumes face à face", "palms facing each other"] : ["paumes vers les pieds", "palms towards your feet"];
  const alt = mode === "alt";
  return {
    id, en, fr, also: opt.also, area: "chest", gear: opt.gear ?? [tool, ...on.gear], main: opt.main ?? ["chest"], help: opt.help ?? ["front-delts", "triceps"], ...(alt ? { tempo: "alt" as const } : {}), up: alt,
    pose: alt ? d => on.pose({ l: arm(1 - d), r: arm(1) }) : d => on.pose(mode === "single" ? { l: arm(d), r: free } : arm(d)), props: [...on.props, ...props, ...(opt.props ?? [])],
    view: opt.view ?? (bar ? { az: 46, el: 18, w: 1.98 } : { az: 46, el: 18 }),
    steps: opt.steps ?? (on === floor ? {
      fr: [on.set[0], `Pousse ${load[0]} vers le plafond, ${held[0]}${alt ? ", un bras à la fois" : ""}.`, "Redescends jusqu’à poser doucement le haut du bras au sol.", "À éviter : rebondir sur les coudes."], en: [on.set[1], `Press ${load[1]} to the ceiling, ${held[1]}${alt ? ", one arm at a time" : ""}.`, "Lower until the upper arm rests gently on the floor.", "Avoid: bouncing off the elbows."],
    } : alt ? {
      fr: [on.set[0], `Haltères contre la poitrine, ${held[0]}. Pousse un seul bras vers le plafond.`, "Redescends-le lentement, puis change de bras.", "À éviter : tourner le buste."], en: [on.set[1], `Dumbbells by the chest, ${held[1]}. Press one arm to the ceiling.`, "Lower it slowly, then switch arms.", "Avoid: twisting your trunk."],
    } : {
      fr: [on.set[0], `Descends ${load[0]} vers ${spot[0]}, ${held[0]}, avant-bras verticaux.`, mode === "single" ? "Repousse vers le plafond sans laisser le buste tourner. Change de bras." : "Repousse vers le plafond en soufflant.", grip === "under" ? "À éviter : ouvrir les coudes, casser les poignets." : on.gear[0] === "ball" ? "À éviter : laisser tomber les hanches." : "À éviter : ouvrir les coudes à angle droit, décoller les fesses."],
      en: [on.set[1], `Lower ${load[1]} to ${spot[1]}, ${held[1]}, forearms vertical.`, mode === "single" ? "Press back up without letting your trunk twist. Switch arms." : "Press back to the ceiling and breathe out.", grip === "under" ? "Avoid: flaring the elbows, bending the wrists back." : on.gear[0] === "ball" ? "Avoid: letting the hips drop." : "Avoid: flaring the elbows straight out, lifting the hips."],
    }),
  };
}

// ---------- flyes ----------
export type FlyOpt = { on?: Place; tool?: "dumbbell" | "cable" | "barbell"; mode?: "both" | "single" | "alt"; twist?: boolean; also?: string[]; steps?: Exercise["steps"]; view?: Exercise["view"] };
export function fly(id: string, en: string, fr: string, opt: FlyOpt = {}): Exercise {
  const on = opt.on ?? bench, tool = opt.tool ?? "dumbbell", mode = opt.mode ?? "both", tilt = Math.max(-18, Math.min(30, on.t + 90)), low = on === floor ? 84 : 95, first = opt.twist ? 11 : 7;
  const arm = (d: number) => arc(88 + tilt * .75 * (1 - d) - (tilt < 0 ? 0 : 6) * d, first + (low - first) * d, 24, opt.twist ? 92 - 86 * d : 6);
  const pulley: Prop = { type: "cable", grip: "handle", from: on.t > -80 ? [1.12, .12, -.40] : [1.12, .12, -.27], side: mode === "single" ? "l" : undefined };
  return {
    id, en, fr, also: opt.also, area: "chest", gear: [tool, ...on.gear], main: ["chest"], help: ["front-delts", "biceps"], up: false, ...(mode === "alt" ? { tempo: "alt" as const } : {}),
    pose: d => on.pose(mode === "both" ? arm(d) : { l: arm(d), r: mode === "single" ? on === floor ? aside : belly : arm(0) }), props: [...on.props, tool === "cable" ? pulley : { type: "dumbbells", side: mode === "single" ? "l" : undefined }], view: opt.view ?? { az: 24, el: 27 },
    steps: opt.steps ?? {
      fr: [on.set[0], opt.twist ? "Bras au-dessus de la poitrine, paumes vers les pieds. Ouvre en tournant les paumes vers le plafond." : `Bras au-dessus de la poitrine, coudes souples. Ouvre ${mode === "single" ? "un bras" : "les bras"} en arc de cercle.`, opt.twist ? "Referme par le même chemin, comme pour serrer un arbre dans tes bras." : `Referme ${tool === "cable" ? "les poignées" : "la charge"} par le même arc en serrant les pectoraux.`, on === floor ? "À éviter : laisser tomber les bras sur le sol." : "À éviter : plier et tendre les coudes, descendre trop bas."],
      en: [on.set[1], opt.twist ? "Arms above the chest, palms towards your feet. Open wide while turning the palms to the ceiling." : `Arms above the chest, elbows soft. Open ${mode === "single" ? "one arm" : "both arms"} in a wide arc.`, opt.twist ? "Close along the same path, as if hugging a tree." : `Bring the ${tool === "cable" ? "handles" : "weight"} back along the same arc, squeezing the chest.`, on === floor ? "Avoid: dropping the arms on the floor." : "Avoid: bending and straightening the elbows, going too deep."],
    },
  };
}

// ---------- pullovers ----------
/** Both hands around one dumbbell, moving around the shoulders. r = shoulder to hands. */
export const over = (deg: number, r: number, x = .055): Arm => ({ hand: [x, .22 - r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)], in: "chest", palm: [-1, 0, 0], elbow: [1, .12, -.1] });

// ---------- push-ups ----------
export type Prone = { w?: number; z?: number; h?: number; turn?: number; reach?: number; feet?: number; footZ?: number; apart?: number; hips?: number };
const shoulderY = (angle: number, o: Prone) => { const p = plank(angle, {}, { up: o.feet, z: o.footZ, w: o.apart, hips: o.hips }); return p.pelvis![1] + .505 * Math.sin(angle * RAD); };
/** Slope of a straight body on the toes whose shoulders are at a given height above the hands. */
export function slope(height: number, o: Prone) { let lo = -30, hi = 60; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (shoulderY(m, o) < (o.h ?? 0) + height) lo = m; else hi = m; } return (lo + hi) / 2; }
/** From the chest frame of a straight body (no twist) to the room, and the other way round. */
export const inRoom = (p: V3, pelvis: V3, t: number): V3 => plus(plus(pelvis, [p[0], Math.cos(t * RAD), Math.sin(t * RAD)].map((v, i) => i ? v * (p[1] + .285) : v) as V3), [0, -Math.sin(t * RAD), Math.cos(t * RAD)], p[2]);
export const seen = (p: V3, pelvis: V3, t: number): V3 => { const q: V3 = plus(p, pelvis, -1), c = Math.cos(t * RAD), s = Math.sin(t * RAD); return [p[0], q[1] * c + q[2] * s - .285, -q[1] * s + q[2] * c]; };
/** Elbow above an open hand that rests on something: the forearm stays as upright as the arm allows. */
export const aboveHand = (x: number, z: number, h: number, pelvis: V3, t: number): V3 => { if (x < .1) return [.3, -.3, -1]; const e = seen([x + .02, h + .29, z - .07], pelvis, t); return plus(plus(e, SHOULDER, -1), [.05, -.05, -.02]); };
export const SUPPORT = { top: .545, low: .195 };
export function pushPose(d: number, o: Prone = {}, more: Partial<Pose> = {}): Pose {
  const w = o.w ?? .28, z = o.z ?? .64, h = o.h ?? 0, straight = Math.sqrt((o.reach ?? .575) ** 2 - (w - .18) ** 2), angle = slope(straight + (SUPPORT.low - straight) * d, o), p = plank(angle, {}, { up: o.feet, z: o.footZ, w: o.apart, hips: o.hips });
  return { ...p, neck: [-5, -6], reach: 4 - 11 * d, arms: flat(w, z, h, aboveHand(w, z, h, p.pelvis!, 90 - angle + 2), o.turn ?? 8), ...more };
}
export { flat, foot, plank, seated, standing, supine };
