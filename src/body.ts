// The mannequin: loads the mesh, solves a Pose into bones (inverse / forward kinematics), paints the muscles.
import * as THREE from "three";
import type { Arm, Drag, Leg, Muscle, Pose, Sides, V3 } from "./types.ts";
import { neckOf } from "./timing.ts";
type Vec = THREE.Vector3; type Quat = THREE.Quaternion;
export const RAD = Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a: number, b: number, t: number) => a + (b - a) * t, smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const vec = (x: number | V3 = 0, y = 0, z = 0) => Array.isArray(x) ? new THREE.Vector3(...x) : new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion(), AX = vec(1), AY = vec(0, 1), AZ = vec(0, 0, 1), rot = (ax: Vec, deg: number) => Q().setFromAxisAngle(ax, deg * RAD);
export const rx = (d: number) => rot(AX, d), ry = (d: number) => rot(AY, d), rz = (d: number) => rot(AZ, d);
const ONE = vec(1, 1, 1);

/** The muscle order baked in body.bin. */
export const MUSCLES: Muscle[] = ["chest", "front-delts", "side-delts", "rear-delts", "biceps", "triceps", "forearms", "abs", "obliques", "traps", "upper-back", "lats", "lower-back", "glutes", "quads", "adductors", "hamstrings", "calves", "shins", "abductors"];
export const GRIP = vec(0, .078, .031), PALM = vec(0, .070, .014), BALL = vec(0, -.073, .118); // grip centre and palm in the hand frame, ball of the foot from the ankle
const MASS: [string, string, number][] = [["head", "head", .08], ["chest", "chest", .22], ["spine", "spine", .13], ["pelvis", "pelvis", .15], ["uarmL", "elbowL", .027], ["uarmR", "elbowR", .027], ["farmL", "wristL", .023], ["farmR", "wristR", .023], ["thighL", "kneeL", .10], ["thighR", "kneeR", .10], ["shinL", "ankleL", .06], ["shinR", "ankleR", .06]];
const frame = (dir: Vec, n: Vec) => { const a = dir.clone().normalize(), b = n.clone().addScaledVector(a, -n.dot(a)).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a, b, a.clone().cross(b))); };
const perp = (v: Vec, ax: Vec) => v.clone().addScaledVector(ax, -v.dot(ax));
export const side = <T>(v: Sides<T>, i: number): T => (v && typeof v === "object" && ("l" in (v as object) || "r" in (v as object)) ? (i ? (v as { r: T }).r : (v as { l: T }).l) : v) as T;

export type HandState = { p: Vec; q: Quat; grip: Vec; axis: Vec; palm: Vec; fingers: Vec; open: boolean; miss: number };
export type FootState = { p: Vec; q: Quat; miss: number; toe: number }; // toe: how much the toes bend to stay flat on the ground (deg)

export class Rig {
  rest: Record<string, Vec> = {}; st: Record<string, { p: Vec; q: Quat }> = {}; hands: HandState[] = []; feet: FootState[] = []; names: string[]; angles: Record<string, number> = {}; pelvisUsed = vec();
  constructor(public head: { joints: Record<string, V3>; bones: string[] }) {
    for (const [k, [x, y, z]] of Object.entries(head.joints)) { this.rest[k + "L"] = vec(x, y, z); this.rest[k + "R"] = vec(-x, y, z); this.rest[k] = vec(x, y, z); }
    const piv: Record<string, string> = { clav: "clav", shHalf: "sh", uarm: "sh", elHalf: "elbow", farm: "elbow", farmTw: "elbow", hipHalf: "hip", thigh: "hip", kneeHalf: "knee", shin: "knee" };
    this.names = head.bones; for (const b of head.bones) { const j = piv[b.slice(0, -1)]; if (j) this.rest[b] = this.rest[j + b.slice(-1)]; }
  }
  /** Closed hands on a bar: which way the thumb points. `prefer`: stay close to these orientations (see track.ts); `way`: try one (1) or the other (-1), its discomfort goes in `cost`. */
  prefer: (Quat | null)[] | null = null; way = 0; cost = [0, 0];
  set(b: string, p: Vec, q: Quat) { this.st[b] = { p, q }; }
  /** Where a point of the resting body goes once bone `b` has moved. */
  at(b: string, r: Vec) { const s = this.st[b]; return r.clone().sub(this.rest[b]).applyQuaternion(s.q).add(s.p); }
  private two(up: string, lo: string, h: Vec, target: Vec, pole: Vec, rj: [Vec, Vec, Vec], rp: Vec) {
    const l1 = rj[0].distanceTo(rj[1]), l2 = rj[1].distanceTo(rj[2]), ax = target.clone().sub(h), D = ax.length(), d = clamp(D, Math.abs(l1 - l2) + .02, (l1 + l2) * .9995); ax.normalize();
    let pp = perp(pole, ax); if (pp.lengthSq() < 1e-6) pp = perp(vec(.01, .3, 1), ax); pp.normalize();
    const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), k = h.clone().addScaledVector(ax, l1 * c).addScaledVector(pp, l1 * Math.sqrt(1 - c * c)), e = h.clone().addScaledVector(ax, d), n = pp.clone().cross(ax);
    const rd1 = rj[1].clone().sub(rj[0]).normalize(), rd2 = rj[2].clone().sub(rj[1]).normalize(), rn = rp.clone().cross(rd1).normalize();
    this.set(up, h, frame(k.clone().sub(h), n).multiply(frame(rd1, rn).invert())); this.set(lo, k, frame(e.clone().sub(k), n).multiply(frame(rd2, rn).invert()));
    return { k, e, miss: Math.abs(D - d) };
  }
  private leg(L: Leg, i: number, qp: Quat, body: Quat) {
    const s = i ? "R" : "L", m = i ? -1 : 1, r = (j: string) => this.rest[j + s], hip = this.at("pelvis", r("hip"));
    if ("foot" in L) {
      const h = ry(this.turn).multiply(ry((L.out || 0) * m)), qf = h.clone().multiply(rz((L.roll || 0) * m)).multiply(rx(L.tip || 0));
      const a0 = vec(L.foot[0] * m, L.foot[1] + .085, L.foot[2]).applyQuaternion(ry(this.turn)), ball = BALL.clone().applyQuaternion(h).add(a0), ankle = BALL.clone().applyQuaternion(qf).negate().add(ball); // the heel lifts around the ball of the foot
      const pole = L.knee ? vec(L.knee[0] * m, L.knee[1], L.knee[2]).applyQuaternion(ry(this.turn)) : AZ.clone().applyQuaternion(h);
      if (!L.knee) { // foot far behind or in front: "forwards" no longer tells where the knee goes, the hinge axis does
        const d = ankle.clone().sub(hip).normalize(), k = smooth((Math.abs(d.dot(pole)) - .3) / .4); if (k) pole.lerp(d.clone().cross(AX.clone().applyQuaternion(h)).normalize(), k);
      }
      const { e, miss } = this.two("thigh" + s, "shin" + s, hip, ankle, pole, [r("hip"), r("knee"), r("ankle")], AZ); this.feet[i] = { p: e, q: qf, miss, toe: clamp(L.tip || 0, 0, 80) };
    } else {
      const [f, ab, ro] = L.hip, q = qp.clone().multiply(rx(-f)).multiply(rz(ab * m)).multiply(ry(ro * m)), rd = r("knee").clone().sub(r("hip")).normalize(), up = q.clone().multiply(Q().setFromUnitVectors(rd, vec(0, -1, 0)));
      this.set("thigh" + s, hip, up); const k = this.at("thigh" + s, r("knee")), lo = q.clone().multiply(rx(L.knee)), rs = r("ankle").clone().sub(r("knee")).normalize();
      this.set("shin" + s, k, lo.clone().multiply(Q().setFromUnitVectors(rs, vec(0, -1, 0)))); this.feet[i] = { p: this.at("shin" + s, r("ankle")), q: lo.multiply(rx(L.ankle || 0)), miss: 0, toe: 0 };
    }
    this.set("hipHalf" + s, hip, qp.clone().slerp(this.st["thigh" + s].q, .5)); this.set("kneeHalf" + s, this.st["shin" + s].p, this.st["thigh" + s].q.clone().slerp(this.st["shin" + s].q, .5)); void body;
    this.angles["knee" + s] = this.bend(hip, this.st["shin" + s].p, this.feet[i].p);
  }
  private bend(a: Vec, b: Vec, c: Vec) { return b.clone().sub(a).angleTo(c.clone().sub(b)) / RAD; }
  /** Shoulder elevation that puts the bar just in front of the legs. */
  private dragged(D: Drag, i: number, qc: Quat): Arm {
    const s = i ? "R" : "L", inv = ry(-this.turn), P = (v: Vec) => v.clone().applyQuaternion(inv), h = P(this.st["thigh" + s].p), k = P(this.st["shin" + s].p), a = P(this.feet[i].p), sh = P(this.at("clav" + s, this.rest["sh" + s])), q = inv.clone().multiply(qc), L = .29 + .25 * Math.cos((D.elbow ?? 3) * RAD) + .075;
    const front = (y: number) => y > k.y ? lerp(k.z + .062, h.z + .098, clamp((y - k.y) / Math.max(.05, h.y - k.y), 0, 1.3)) : lerp(a.z + .050, k.z + .062, clamp((y - a.y) / Math.max(.05, k.y - a.y))); let lo = -30, hi = 150;
    for (let n = 0; n < 26; n++) { const m = (lo + hi) / 2, d = vec(0, -Math.cos(m * RAD), Math.sin(m * RAD)).applyQuaternion(q), g = sh.clone().addScaledVector(d, L); if (g.z < front(g.y) + .016 + D.drag) lo = m; else hi = m; }
    return { shoulder: [(lo + hi) / 2, 0, 0], elbow: D.elbow ?? 3, grip: D.grip ?? 180, bar: "x", width: D.width };
  }
  /** Rotation of the forearm (deg). 0 = palm up, 90 = thumb up, 180 = palm down. It turns ≈ 70° at most the other way: beyond, it is the long way round. */
  private gripOf(q: Quat, fd: Vec, fingers: Vec, palm: Vec, m: number) { const p0 = perp(AZ.clone().applyQuaternion(q), fd).normalize(), p1 = perp(palm.clone().applyQuaternion(Q().setFromUnitVectors(fingers, fd)), fd).normalize(), t = Math.atan2(p0.clone().cross(p1).dot(fd), p0.dot(p1)) * m / RAD; return t < -70 ? t + 360 : t; }
  private arm(A0: Arm | Drag, i: number, qc: Quat, shrug: number, reach: number) {
    if ("drag" in A0) this.set("clav" + (i ? "R" : "L"), this.at("chest", this.rest["clav" + (i ? "R" : "L")]), qc); const A = "drag" in A0 ? this.dragged(A0, i, qc) : A0;
    const s = i ? "R" : "L", m = i ? -1 : 1, r = (j: string) => this.rest[j + s], own = (v: V3) => vec(v[0] * m, v[1], v[2]), J: [Vec, Vec, Vec] = [r("sh"), r("elbow"), r("wrist")];
    const inv = qc.clone().invert(), clav = (dir: Vec) => { // shoulder blade follows the arm: up when it rises, forwards when it reaches
      const d = dir.clone().applyQuaternion(inv).normalize(), el = Math.acos(clamp(-d.y, -1, 1)) / RAD, up = clamp((el - 55) / 125) * 30 + shrug, fw = clamp(d.z * Math.sin(el * RAD), -.6, 1) * 9 * clamp(el / 70) + reach;
      this.set("clav" + s, this.at("chest", r("clav")), qc.clone().multiply(ry(-fw * m)).multiply(rz(up * m))); return this.at("clav" + s, r("sh")); };
    const barAxis = A.bar ? (typeof A.bar === "string" ? { x: AX, y: AY, z: AZ }[A.bar].clone() : own(A.bar)).normalize() : null, soft = A.wrist ?? (A.open ? 0 : .75), local = A.open ? PALM : GRIP;
    let sh: Vec, e: Vec, miss = 0, qh: Quat, fingers: Vec, palm: Vec;
    const hand = (f: Vec, pa: Vec) => { const n = perp(pa, f).normalize(); return { q: Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.clone().cross(n), f, n)), n }; };
    const viaIK = (target: Vec, pole: Vec, pa0: Vec, hint?: Vec) => {
      sh = clav(target.clone().sub(this.at("chest", r("sh")))); let f: Vec; const dir = hint || target.clone().sub(sh).normalize();
      if (barAxis) { const p = perp(pa0, barAxis); if (p.lengthSq() < 1e-6) p.copy(perp(AZ, barAxis)); p.normalize(); f = p.clone().cross(barAxis); if (A.open && Array.isArray(A.bar)) f.multiplyScalar(m); else if (f.dot(dir) < 0) f.negate(); pa0 = p; } else { f = perp(dir, pa0.clone().normalize()); if (f.lengthSq() < 1e-4) f = perp(AY, pa0.clone().normalize()); f.normalize(); }
      let h = hand(f, pa0), f0 = f.clone(); const fit = () => f.dot(e!.clone().sub(this.st["farm" + s].p).normalize()), solve = () => { const w = target.clone().sub(local.clone().applyQuaternion(h.q)); const o = this.two("uarm" + s, "farm" + s, sh, w, pole, J, vec(0, 0, -1)); e = o.e; miss = o.miss; };
      const settle = (start: Vec) => { f = start; f0 = f.clone(); h = hand(f, pa0); solve();
      for (let k = 0; k < 4 && soft; k++) { // the wrist is loose: the hand lines up with the forearm, turning around the bar when there is one
        let d = e!.clone().sub(this.st["farm" + s].p).normalize(); if (barAxis) { d = perp(d, barAxis); if (d.lengthSq() < .02) break; d.normalize(); if (A.open && d.dot(f0) < -.2) break; }
        f = f0.clone().lerp(d, soft).normalize(); if (barAxis) { const g = h.q; const gx = AX.clone().applyQuaternion(g); h = hand(f, gx.clone().cross(f)); } else h = hand(f, pa0); solve();
      } return fit(); };
      const f1 = f.clone(); // closed hand on a bar: the thumb can point either way along it. Keep the way asked by `palm`, unless the forearm cannot turn that far
      const cost = (start: Vec) => { const bend = Math.acos(clamp(settle(start.clone()), -1, 1)) / RAD, F = this.st["farm" + s], fd = e!.clone().sub(F.p).normalize(), g = this.gripOf(F.q, fd, f, h.n, m); return bend + 2 * Math.max(0, -g, g - 180) + 45 * (1 - start.dot(fd)); };
      if (barAxis && !A.open) { const back = f1.clone().negate(), want = this.prefer?.[i], way = this.way; let first: boolean;
        if (way) { this.cost[i] = cost(way > 0 ? f1 : back); first = way > 0; } else if (want) { settle(f1.clone()); const a = h.q.angleTo(want); settle(back.clone()); first = a < h.q.angleTo(want); } else first = cost(f1) < cost(back);
        if (first) settle(f1.clone()); else if (way) settle(back.clone()); } else { this.cost[i] = 0; settle(f1.clone()); }
      qh = h.q; fingers = f; palm = h.n;
    };
    if ("hand" in A) {
      const ch = A.in === "chest", target = ch ? this.at("chest", own(A.hand).add(vec(0, this.rest.chest.y, this.rest.chest.z))) : own(A.hand).applyQuaternion(ry(this.turn));
      const pole = own(A.elbow || [.45, -1, -.35]).applyQuaternion(qc), pa = A.palm ? own(A.palm) : vec(0, 0, 1); if (A.palm && ch) pa.applyQuaternion(qc); else pa.applyQuaternion(ry(this.turn));
      if (barAxis) barAxis.applyQuaternion(ch ? qc : ry(this.turn));
      viaIK(target, pole, pa, A.open ? AY.clone().applyQuaternion(qc) : undefined);
    } else {
      const [el, pl, ro] = A.shoulder, down = vec(0, -1, 0), az = vec(Math.sin(pl * RAD) * m, 0, Math.cos(pl * RAD)), ax = down.clone().cross(az).normalize(), q0 = qc.clone().multiply(rot(ax, el)), d = down.clone().applyQuaternion(q0);
      const flex = Q().setFromAxisAngle(d, -ro * m * RAD).multiply(q0), toward = AZ.clone().applyQuaternion(flex); // toward: where the forearm goes when the elbow bends
      sh = clav(d); const l1 = J[0].distanceTo(J[1]), l2 = J[1].distanceTo(J[2]), k = sh.clone().addScaledVector(d, l1), fd = d.clone().multiplyScalar(Math.cos(A.elbow * RAD)).addScaledVector(toward, Math.sin(A.elbow * RAD)), w = k.clone().addScaledVector(fd, l2);
      const n0 = toward.clone().multiplyScalar(Math.cos(A.elbow * RAD)).addScaledVector(d, -Math.sin(A.elbow * RAD)), pa = n0.applyAxisAngle(fd, (A.grip ?? 90) * m * RAD); // palm: 0 = same side as the biceps
      const h = hand(fd, pa), g = w.clone().add(local.clone().applyQuaternion(h.q));
      if (A.width != null) g.sub(vec(0)).setX(A.width * m);
      if (barAxis || A.width != null) viaIK(g, toward.clone().negate().addScaledVector(d, .001), pa, fd); else {
        const o = this.two("uarm" + s, "farm" + s, sh, w, toward.clone().negate(), J, vec(0, 0, -1)); e = o.e; qh = h.q; fingers = fd; palm = h.n; }
    }
    const H = this.st["farm" + s]; this.hands[i] = { p: e!, q: qh!, grip: e!.clone().add(local.clone().applyQuaternion(qh!)), axis: AX.clone().applyQuaternion(qh!), palm: palm!, fingers: fingers!, open: !!A.open, miss };
    this.set("shHalf" + s, sh!, this.st["clav" + s].q.clone().slerp(this.st["uarm" + s].q, .5)); this.set("elHalf" + s, H.p, this.st["uarm" + s].q.clone().slerp(H.q, .5));
    const fd = e!.clone().sub(H.p).normalize(), t2 = this.gripOf(H.q, fd, fingers!, palm!, m) * m * RAD; this.angles["elbow" + s] = this.bend(sh!, H.p, e!);
    const about = (k: number) => Q().setFromAxisAngle(fd, t2 * k).multiply(H.q), q1 = about(.28), q2 = about(.8);
    this.angles["grip" + s] = t2 * m / RAD; this.angles["wrist" + s] = Math.acos(clamp(fingers!.dot(fd), -1, 1)) / RAD; this.set("farm" + s, H.p, q1); this.set("farmTw" + s, H.p, q2); // spread along the forearm, or the skin pinches in the middle
  }
  turn = 0;
  private once(P: Pose, pel: Vec) {
    this.turn = P.turn || 0; const lean = P.lean || 0, base = ry(this.turn), tw = P.twist || 0, sd = P.side || 0, qp = base.clone().multiply(rz(-(P.roll || 0))).multiply(rx(lean)); this.set("pelvis", pel, qp); this.pelvisUsed = pel;
    const [l, th] = P.spine || [0, 0], qs = qp.clone().multiply(rx(l)).multiply(rz(-sd * .5)).multiply(ry(tw * .4)); this.set("spine", this.at("pelvis", this.rest.spine), qs);
    const qc = qs.clone().multiply(rx(th)).multiply(rz(-sd * .5)).multiply(ry(tw * .6)); this.set("chest", this.at("spine", this.rest.chest), qc);
    const [n1, n2] = neckOf(P);
    const nt = -(P.tilt || 0), qn = qc.clone().multiply(rz(nt * .55)).multiply(rx(n1)); this.set("neck", this.at("chest", this.rest.neck), qn); this.set("head", this.at("neck", this.rest.head), qn.clone().multiply(rz(nt * .45)).multiply(rx(n2)));
    for (const i of [0, 1]) { this.leg(side(P.legs, i), i, qp, base); this.arm(side(P.arms, i), i, qc, side(P.shrug ?? 0, i), side(P.reach ?? 0, i)); }
  }
  com(load?: { p: Vec; kg: number }) { const c = vec(); let k = 0; for (const [b, j, w] of MASS) { const a = this.st[b].p, e = b === "head" ? this.at("head", vec(0, 1.70, 0)) : b === "chest" ? this.at("chest", vec(0, 1.34, -.02)) : b === "spine" ? this.at("spine", vec(0, 1.13, 0)) : b === "pelvis" ? this.at("pelvis", vec(0, .94, -.01)) : j.startsWith("ankle") ? this.feet[j.endsWith("R") ? 1 : 0].p : j.startsWith("wrist") ? this.hands[j.endsWith("R") ? 1 : 0].p : this.at(b, this.rest[j]); c.addScaledVector(a.clone().add(e).multiplyScalar(.5), w); if (["head", "chest", "spine", "pelvis"].includes(b)) c.addScaledVector(e.clone().sub(a).multiplyScalar(.5), w); k += w; } if (load) { const w = load.kg / 75; c.addScaledVector(load.p, w); k += w; } return c.multiplyScalar(1 / k); }
  /** Solves the whole body. `load` gives the weight carried once the body is placed, for the balance. */
  solve(P: Pose, load?: (r: Rig) => { p: Vec; kg: number } | undefined) {
    const p = P.pelvis ? vec(P.pelvis) : vec(0, .955, 0); this.angles = {};
    if (P.bend == null && !P.balance && P.balance !== 0) { this.once(P, p.applyQuaternion(ry(P.turn || 0))); return this; }
    const l1 = this.rest.hipL.distanceTo(this.rest.kneeL), l2 = this.rest.kneeL.distanceTo(this.rest.ankleL), d = P.bend == null ? 0 : Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(Math.max(1.5, P.bend) * RAD));
    for (let k = 0; k < 9; k++) {
      this.once(P, p.clone().applyQuaternion(ry(P.turn || 0)));
      if (P.bend != null) { // pelvis height: the most loaded leg (lowest reach) has the asked knee flexion
        const y = [0, 1].filter(i => "foot" in side(P.legs, i)).map(i => { const h = this.st["thigh" + (i ? "R" : "L")].p, f = side(P.legs, i) as { foot: V3; out?: number; tip?: number }, a = this.feet[i], goal = a.miss ? a.p.clone().add(a.p.clone().sub(h).normalize().multiplyScalar(a.miss)) : a.p, hor = Math.hypot(h.x - goal.x, h.z - goal.z); void f; return goal.y + Math.sqrt(Math.max(.0004, d * d - hor * hor)) - h.y; });
        if (y.length) p.y += Math.min(...y);
      }
      if (P.balance != null && P.balance !== false) { const f = [0, 1].filter(i => "foot" in side(P.legs, i) && (side(P.legs, i) as { foot: V3 }).foot[1] < .02), q = ry(-(P.turn || 0)), goal = typeof P.balance === "number" ? P.balance : f.reduce((a, i) => a + (side(P.legs, i) as { foot: V3 }).foot[2], 0) / (f.length || 1) + .045; p.z += goal - this.com(load?.(this)).applyQuaternion(q).z; }
    }
    this.once(P, p.applyQuaternion(ry(P.turn || 0))); return this;
  }
}

// ---------- mesh ----------
type Head = { joints: Record<string, V3>; bones: string[]; nV: number; nI: number; lo: V3; hi: V3; at: Record<string, number>; big: boolean };
export type Look = { skin: number; shoe: number; sole: number; main: number; help: number; shorts?: number; rough?: number };
export const LOOK: Look = { skin: 0xdedbd5, shoe: 0x23252a, sole: 0xf0efe9, main: 0xff4a26, help: 0xffab7d, shorts: 0x2a2d33, rough: .42 };
export const readHead = (buf: ArrayBuffer) => { const n = new DataView(buf).getUint32(0, true); return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base: 4 + n }; };

export class Body {
  rig: Rig; group = new THREE.Group(); mesh: THREE.SkinnedMesh; bones: Record<string, THREE.Bone> = {}; fists: THREE.Mesh[] = []; palms: THREE.Mesh[] = []; shoes: THREE.Mesh[] = []; heads: THREE.Mesh[] = [];
  private toes = [{ value: 0 }, { value: 0 }]; private mm: Uint8Array; private act: THREE.BufferAttribute; uni: Record<string, { value: unknown }>; private rough: number;
  constructor(body: ArrayBuffer, parts: ArrayBuffer, look: Look = LOOK) {
    this.rough = look.rough ?? .58; this.uni = { uMain: { value: new THREE.Color(look.main) }, uHelp: { value: new THREE.Color(look.help) }, uShorts: { value: new THREE.Color(look.shorts ?? look.skin) }, uWork: { value: 1 } };
    const { head: h, base } = readHead(body) as { head: Head; base: number }, g = new THREE.BufferGeometry(), nV = h.nV; this.rig = new Rig(h);
    const pq = new Uint16Array(body, base + h.at.pos, nV * 3), pos = new Float32Array(nV * 3); for (let i = 0; i < pos.length; i++) pos[i] = h.lo[i % 3] + pq[i] / 65535 * (h.hi[i % 3] - h.lo[i % 3]);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(body, base + h.at.nrm, nV * 3), 3, true));
    g.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint8Array(body, base + h.at.sk, nV * 4), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(new Uint8Array(body, base + h.at.sw, nV * 4), 4, true));
    g.setAttribute("aOc", new THREE.BufferAttribute(new Uint8Array(body, base + h.at.oc, nV * 2), 2, true)); this.mm = new Uint8Array(body, base + h.at.mm, nV * 4); this.act = new THREE.BufferAttribute(new Uint8Array(nV * 2), 2, true); g.setAttribute("aAct", this.act);
    g.setIndex(new THREE.BufferAttribute(h.big ? new Uint32Array(body, base + h.at.idx, h.nI) : new Uint16Array(body, base + h.at.idx, h.nI), 1));
    const bones = h.bones.map(b => { const o = new THREE.Bone(); o.name = b; o.matrixAutoUpdate = false; return this.bones[b] = o; }), inv = h.bones.map(b => new THREE.Matrix4().makeTranslation(this.rig.rest[b].clone().negate()));
    const m = this.mesh = new THREE.SkinnedMesh(g, this.mat(look.skin, true)); m.add(...bones); m.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.group.add(m); this.parts(parts, look);
  }
  private mat(color: number, muscles: boolean, sole?: number, toe?: { value: number }) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: this.rough, metalness: 0 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.uni, { uSole: { value: new THREE.Color(sole ?? 0) }, uToe: toe ?? { value: 0 } });
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec2 aOc; varying vec2 vOc; varying vec3 vLoc; uniform float uToe; ${muscles ? "attribute vec2 aAct; varying vec2 vAct;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvOc=aOc; vLoc=position; ${muscles ? "vAct=aAct;" : ""}${toe ? "{ float w=-uToe*smoothstep(.088,.140,position.z), c=cos(w), s=sin(w); vec2 q=vec2(position.y+.073,position.z-.114); transformed.y=q.x*c-q.y*s-.073; transformed.z=q.x*s+q.y*c+.114; }" : ""}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vOc; varying vec3 vLoc; uniform vec3 uMain,uHelp,uSole,uShorts; uniform float uWork; ${muscles ? "varying vec2 vAct;" : ""}`)
        .replace("#include <color_fragment>", muscles ? "float pr=smoothstep(.44,.56,vAct.x), se=smoothstep(.44,.56,vAct.y); float sh=smoothstep(.758,.7605,vLoc.y)*(1.-smoothstep(1.0085,1.011,vLoc.y))*step(abs(vLoc.x),.30); diffuseColor.rgb=mix(mix(mix(diffuseColor.rgb,uShorts,sh),uHelp,se),uMain,pr)*mix(1.,.76,vOc.y)*mix(.38,1.,vOc.x);"
          : `${sole == null ? "" : "diffuseColor.rgb=mix(diffuseColor.rgb,uSole,1.-smoothstep(-.0005,.0005,vLoc.y+.0625-.008*clamp((vLoc.z-.13)/.06,0.,1.)));"} diffuseColor.rgb*=mix(.35,1.,vOc.x);`)
        .replace("#include <emissivemap_fragment>", muscles ? "totalEmissiveRadiance+=uMain*pr*(.06+.30*uWork)+uHelp*se*(.02+.07*uWork);" : "");
    };
    m.customProgramCacheKey = () => muscles + "/" + (sole ?? "") + "/" + !!toe; return m;
  }
  private parts(buf: ArrayBuffer, look: Look) {
    const { head: h, base } = readHead(buf);
    for (const [k, l, m] of [["fist", this.fists, this.mat(look.skin, false)], ["palm", this.palms, this.mat(look.skin, false)], ["head", this.heads, this.mat(look.skin, false)], ["shoe", this.shoes, null]] as [string, THREE.Mesh[], THREE.Material | null][]) for (const s of k === "head" ? [1] : [1, -1]) {
      const q = h[k], pq = new Uint16Array(buf, base + q.at.pos[0], q.at.pos[1]), nq = new Int8Array(buf, base + q.at.nrm[0], q.at.nrm[1]), pos = new Float32Array(pq.length), nr = new Float32Array(nq.length), ix = Uint16Array.from(new Uint16Array(buf, base + q.at.idx[0], q.at.idx[1]));
      for (let i = 0; i < pos.length; i++) { const f = i % 3 ? 1 : s; pos[i] = f * (q.lo[i % 3] + pq[i] / 65535 * (q.hi[i % 3] - q.lo[i % 3])); nr[i] = f * nq[i] / 127; }
      if (s < 0) for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nr, 3)); g.setAttribute("aOc", new THREE.BufferAttribute(new Uint8Array(buf, base + q.at.oc[0], q.at.oc[1]), 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
      const o = new THREE.Mesh(g, m ?? this.mat(look.shoe, false, look.sole, this.toes[s < 0 ? 1 : 0])); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; l.push(o); this.group.add(o);
    }
  }
  /** Colours the muscles: main = strong, help = light. */
  paint(main: Muscle[], help: Muscle[] = []) {
    const id = (l: Muscle[]) => new Set(l.map(m => MUSCLES.indexOf(m) + 1)), a = id(main), b = id([...help, ...main]), o = this.act.array as Uint8Array, m = this.mm, w = (s: Set<number>, p: number) => Math.min(255, (s.has(m[p]) ? m[p + 1] : 0) + (s.has(m[p + 2]) ? m[p + 3] : 0));
    for (let i = 0, n = o.length / 2; i < n; i++) { o[i * 2] = w(a, i * 4); o[i * 2 + 1] = w(b, i * 4); } this.act.needsUpdate = true;
  }
  /** Copies the solved rig to the meshes. */
  apply(work = 1) {
    const r = this.rig; this.uni.uWork.value = work; for (const b of r.names) { const o = this.bones[b], s = r.st[b]; o.matrix.compose(s.p, s.q, ONE); o.matrixWorldNeedsUpdate = true; }
    this.heads[0].position.copy(r.at("head", vec(0))); this.heads[0].quaternion.copy(r.st.head.q);
    for (const i of [0, 1]) { const h = r.hands[i], f = r.feet[i]; for (const [l, on] of [[this.fists, !h.open], [this.palms, h.open]] as [THREE.Mesh[], boolean][]) { l[i].visible = on; l[i].position.copy(h.p); l[i].quaternion.copy(h.q); } this.shoes[i].position.copy(f.p); this.shoes[i].quaternion.copy(f.q); this.toes[i].value = f.toe * RAD; }
    this.mesh.updateMatrixWorld(true);
  }
}
