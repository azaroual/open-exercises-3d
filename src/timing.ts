// From time (0…1 over a cycle) to the position in the movement, and the interpolation between two poses.
import type { Exercise, Pose } from "./types.ts";
const c01 = (x: number) => Math.min(1, Math.max(0, x)), ease = (t: number) => { t = c01(t); return t * t * t * (t * (6 * t - 15) + 10); };
export const seconds = (e: Exercise) => e.seconds ?? ({ slow: 4.4, fast: 2.6, hold: 5, flow: 3.2, alt: 6.4, cycle: 2 } as const)[e.tempo ?? "slow"];
/** d: 0 = pose a, 1 = pose b. work: how hard the muscles push right now (0…1). half: 0 = left side, 1 = right side for "alt". */
export function phase(e: Exercise, t: number): { d: number; work: number; half: number; step: number } {
  const tempo = e.tempo ?? "slow", up = e.up ?? true;
  if (tempo === "cycle") return { d: .5 - .5 * Math.cos(2 * Math.PI * t), work: .6, half: t < .5 ? 0 : 1, step: 1 };
  if (tempo === "hold") return { d: 1, work: .55 + .25 * Math.sin(2 * Math.PI * t), half: 0, step: 1 };
  if (tempo === "flow") return { d: .5 - .5 * Math.cos(2 * Math.PI * t), work: .35 + .35 * Math.sin(Math.PI * t) ** 2, half: 0, step: t < .5 ? 1 : 2 };
  let half = 0; if (tempo === "alt") { half = t < .5 ? 0 : 1; t = t * 2 % 1; }
  // a → b, short stop, b → a; the effort is quicker than the way back
  const [w0, go, stop, back] = tempo === "fast" ? (up ? [.10, .22, .06, .44] : [.10, .40, .02, .20]) : up ? [.09, .32, .07, .44] : [.09, .43, .05, .33], t1 = w0 + go, t2 = t1 + stop, t3 = t2 + back;
  const d = t < w0 ? 0 : t < t1 ? ease((t - w0) / go) : t < t2 ? 1 : t < t3 ? 1 - ease((t - t2) / back) : 0, [e0, e1] = up ? [w0, t1 + .02] : [t2 - .02, t3], hard = t > e0 && t < e1 ? Math.sin(Math.PI * c01((t - e0) / (e1 - e0))) : 0;
  return { d, work: .15 + .25 * d + .6 * hard, half, step: t < w0 || t >= t3 ? 0 : t < t1 + stop / 2 ? 1 : 2 };
}
const isSides = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v) && "l" in v && "r" in v;
/** Value of a field left out of a pose: without it, a field given in only one of the two poses would jump at the first image. */
const REST: Record<string, unknown> = { lean: 0, roll: 0, turn: 0, twist: 0, side: 0, tilt: 0, shrug: 0, reach: 0, spine: [0, 0], out: 0, tip: 0, ankle: 0, grip: 90, palm: [0, 0, 1] };
const rest = (k: string, own: any, other: unknown) => k === "elbow" ? Array.isArray(other) ? [.45, -1, -.35] : undefined : k === "wrist" ? own.open ? 0 : .75 : REST[k];
/** Neck of a pose that does not give it: the head keeps looking ahead. */
export const neckOf = (p: Pose): [number, number] => { const lean = p.lean || 0, [l, h] = p.spine || [0, 0], n = Math.abs(lean) > 80 ? 0 : -Math.min(75, Math.max(-60, lean + l + h)) * .32; return p.neck ?? [n, n]; };
function mixAny(a: any, b: any, d: number): any {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * d; if (a === undefined) return b; if (b === undefined) return a;
  if (isSides(a) !== isSides(b)) { if (isSides(a)) b = { l: b, r: b }; else a = { l: a, r: a }; }
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mixAny(x, b[i], d));
  if (typeof a === "object" && typeof b === "object") { for (const [p, q] of [["hand", "shoulder"], ["hand", "drag"], ["shoulder", "drag"], ["foot", "hip"]]) if (p in a && q in b || q in a && p in b) throw new Error(`a and b must use the same kind of ${p === "foot" ? "leg" : "arm"}: both "${p}" or both "${q}"`); const o: Record<string, unknown> = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mixAny(a[k] ?? rest(k, a, b[k]), b[k] ?? rest(k, b, a[k]), d); return o; }
  return d < .5 ? a : b;
}
export const mix = (a: Pose, b: Pose, d: number): Pose => d <= 0 ? a : d >= 1 ? b : a.neck || b.neck || Math.abs(a.lean || 0) > 80 !== Math.abs(b.lean || 0) > 80 ? mixAny({ ...a, neck: neckOf(a) }, { ...b, neck: neckOf(b) }, d) : mixAny(a, b, d);
/** Left ↔ right. */
export const mirror = (p: Pose): Pose => { const s = (v: any) => isSides(v) ? { l: v.r, r: v.l } : v; return { ...p, pelvis: p.pelvis && [-p.pelvis[0], p.pelvis[1], p.pelvis[2]], roll: -(p.roll ?? 0), turn: -(p.turn ?? 0), twist: -(p.twist ?? 0), side: -(p.side ?? 0), tilt: -(p.tilt ?? 0), shrug: s(p.shrug), reach: s(p.reach), legs: s(p.legs), arms: s(p.arms) }; };
export function poseAt(e: Exercise, t: number): { pose: Pose; d: number; work: number; step: number } {
  const f = phase(e, t); if (e.pose) { const p = e.pose(f.d, t); return { ...f, pose: e.tempo === "alt" && f.half ? mirror(p) : p }; }
  const a = e.a!, b = e.b ?? e.a!; return { ...f, pose: e.tempo === "alt" && f.half ? mirror(mix(mirror(a), b, f.d)) : mix(a, b, f.d) };
}
