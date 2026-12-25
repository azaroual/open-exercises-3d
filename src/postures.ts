// Ready-made positions. Start from one of these, then override what the exercise needs.
import type { Arm, Leg, Pose, V3 } from "./types.ts";
export { mirror, mix } from "./timing.ts";
const RAD = Math.PI / 180;
/** Foot flat on the floor. w = distance from the middle, out = toes outwards (deg), z = ankle. */
export const foot = (w = .11, out = 8, z = -.045, more: Partial<Extract<Leg, { foot: V3 }>> = {}): Leg => ({ foot: [w, 0, z], out, ...more });
/** Arms relaxed along the body, holding something or not. grip 90 = palms facing the thighs. */
export const hang = (grip = 90, more: Partial<Extract<Arm, { shoulder: V3 }>> = {}): Arm => ({ shoulder: [9, 75, 0], elbow: 10, grip, ...more });
export const standing = (p: Partial<Pose> = {}): Pose => ({ bend: 5, balance: true, lean: 2, legs: foot(), arms: hang(), ...p });
/** Hips back, flat back: rows, deadlifts, bent-over raises. */
export const hinged = (lean: number, bend = 20, p: Partial<Pose> = {}): Pose => standing({ lean, bend, spine: [-3, -2], legs: foot(.12, 6), ...p });
/** Sitting on a surface at height h; lean < 0 = resting on a backrest. Feet on the floor in front. */
export const seated = (h = .43, p: Partial<Pose> = {}): Pose => ({ pelvis: [0, h + .118, 0], lean: 0, legs: foot(.15, 10, .40), arms: hang(), ...p });
/** On the back, on a surface at height h (0 = floor), head towards -z. Feet flat on the floor, knees up. */
export const supine = (h = .43, p: Partial<Pose> = {}): Pose => ({ pelvis: [0, h + .112, .25], lean: -90, spine: [-3, 3], neck: [0, 0], legs: h > .2 ? foot(.24, 14, .60) : foot(.12, 4, .66), arms: { shoulder: [12, 80, 0], elbow: 6, grip: 90 }, ...p });
/** Face down, on a surface at height h, head towards +z. */
export const prone = (h = 0, p: Partial<Pose> = {}): Pose => ({ pelvis: [0, h + .100, -.2], lean: 90, neck: [-8, -8], legs: { hip: [0, 6, 0], knee: 0, ankle: 55 }, arms: { shoulder: [165, 20, 0], elbow: 10, grip: 180, open: true }, ...p });
/** Straight body on the toes, head towards +z. With the default toes, the shoulders are above z = .72: hands go around z = .66.
 * angle = slope of the body (0 = horizontal); up = height of the toes' support; z = toes. Hands are yours to place. */
export function plank(angle: number, p: Partial<Pose> = {}, o: { up?: number; z?: number; w?: number; hips?: number } = {}): Pose {
  const tip = 72 - angle * .8, up = o.up ?? 0, z = o.z ?? -.80, a = tip * RAD, ay = up + .012 + .073 * Math.cos(a) + .118 * Math.sin(a), az = z + .118 + .073 * Math.sin(a) - .118 * Math.cos(a), th = (angle + (o.hips ?? 0)) * RAD, L = .838;
  return { pelvis: [0, ay + L * Math.sin(th) + .03 * Math.sin(th), az + (L + .03) * Math.cos(th)], lean: 90 - angle, spine: [1, 1], neck: [-7, -7], legs: { foot: [o.w ?? .09, up, z], out: 0, tip }, arms: hang(), ...p };
}
/** Same body line, resting on the forearms (elbows under the shoulders). */
export const forearmPlank = (p: Partial<Pose> = {}, o: { up?: number; z?: number; w?: number; hips?: number } = {}): Pose => plank(8.3, { arms: { hand: [.15, .048, 1.03 + ((o.z ?? -.80) + .80)], palm: [-1, 0, 0], bar: "y", elbow: [.05, -1, .1], wrist: .9 }, ...p }, o);
/** Hands and knees, head towards +z. */
export const onAllFours = (p: Partial<Pose> = {}): Pose => ({ pelvis: [0, .50, -.30], lean: 84, neck: [-6, -6], legs: { hip: [84, 3, 0], knee: 88, ankle: 60 }, arms: flat(.19, .27), ...p });
/** Upright on both knees. */
export const kneeling = (p: Partial<Pose> = {}): Pose => ({ pelvis: [0, .505, 0], lean: 0, legs: { hip: [0, 5, 0], knee: 90, ankle: 62 }, arms: hang(), ...p });
/** Hanging from a bar at height y, hands w apart from the middle; drop = pelvis height below the bar. */
export const hanging = (y: number, w = .28, drop = 1.13, p: Partial<Pose> = {}): Pose => ({ pelvis: [0, y - drop, -.02], lean: 0, spine: [-2, -3], legs: { hip: [4, 2, 0], knee: 12, ankle: 40 }, arms: { hand: [w, y, 0], bar: "x", palm: [0, 0, 1], elbow: [.7, -.6, .25] }, ...p });
/** Straight arms, the bar sliding along the legs: deadlifts, shrugs. w = half the grip width. */
export const along = (w = .27, gap = 0, grip = 180) => ({ drag: gap, width: w, grip });
/** Open hand flat on the floor (or on a surface at height y). */
export const flat = (x: number, z: number, y = 0, elbow: V3 = [.7, -.2, -1], turn = 8): Arm => ({ hand: [x, y + .002, z], palm: [0, -1, 0], open: true, bar: [Math.cos(turn * RAD), 0, -Math.sin(turn * RAD)], wrist: 0, elbow });
/** Hands on a straight bar (barbell…), given in the world. palm: which way the palms face. */
export const onBar = (w: number, y: number, z: number, palm: V3 = [0, 0, 1], elbow?: V3): Arm => ({ hand: [w, y, z], bar: "x", palm, ...(elbow ? { elbow } : {}) });
/** Same, in the chest frame: [out, up, front] from the middle of the chest (the shoulders are at [.18, .22, 0]). */
export const byChest = (hand: V3, palm: V3, elbow?: V3, bar: "x" | "y" | "z" | V3 | undefined = "x"): Arm => ({ hand, in: "chest", palm, ...(bar ? { bar } : {}), ...(elbow ? { elbow } : {}) });
