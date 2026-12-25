// What makes a gym machine look like one: a light steel frame, joints, and a weight stack that rises with the effort (or discs on the arms).
// It is added by itself to every exercise with the gear "machine": the exercise only says where the seat, the pads and the arms are.
import * as THREE from "three";
import { RAD, type Rig, vec } from "./body.ts";
import { between, block, cyl, type Live, make, MAT, plate, point, posts, rod, tube } from "./props.ts";
import type { Exercise, Prop, V3 } from "./types.ts";
type Vec = THREE.Vector3; type Of<T extends Prop["type"]> = Extract<Prop, { type: T }>;
const FRAME = new THREE.MeshStandardMaterial({ color: 0xc3c9d2, roughness: .36, metalness: .28 }), WEIGHT = new THREE.MeshStandardMaterial({ color: 0x5b616b, roughness: .5, metalness: .35 });
const DARK = MAT.dark.color.getHex(), SIDE = [1, -1];

/** Same shapes, painted like a gym machine. */
function paint(l: Live) { l.group.traverse(o => { if (!(o instanceof THREE.Mesh)) return; if (o.material === MAT.dark) o.material = FRAME; else if (o.material instanceof THREE.MeshStandardMaterial && o.material.color.getHex() === DARK) { o.material.color.copy(FRAME.color); o.material.roughness = FRAME.roughness; o.material.metalness = FRAME.metalness; } }); return l; }
const still = (p: Prop): p is Of<"rod"> => p.type === "rod" && typeof p.from !== "string" && typeof p.to !== "string";
/** Thin tubes become beams; a solid block under a seat becomes a seat on legs. Handles (12 mm or less) stay thin. */
function sturdy(p: Prop): Prop { if (p.type === "rod" && !p.band && (p.r ?? .02) > .014) return { ...p, r: Math.max(.025, p.r ?? .02) }; if (p.type === "lever") return { ...p, r: Math.max(.022, p.r ?? .018) }; return p; }
function seat(p: Of<"box">): Live {
  const group = new THREE.Group(), [w, h, d] = p.size, [x, y, z] = p.pos, top = block([w, .085, d], MAT.pad, .022); top.position.set(x, y + h - .0425, z); group.add(top);
  const leg = block([.07, h - .08, .07], FRAME), foot = block([w * .95, .045, .07], FRAME), beam = block([.07, .045, d * .9], FRAME); leg.position.set(x, y + (h - .08) / 2, z); foot.position.set(x, .023, z - d * .4); beam.position.set(x, .023, z); const foot2 = foot.clone(); foot2.position.z = z + d * .4; group.add(leg, foot, foot2, beam);
  return { group, update() {}, solids: make(p).solids };
}
const joint = (r = .048) => { const g = new THREE.Group(), a = tube(r, .05, FRAME, 30), b = tube(r * .55, .056, MAT.accent, 26); g.add(a, b); return g; };

/** Tower with guide rods and plates; `lift` 0…1 raises the upper half. `to`: where the user is. */
export function stack(at: Vec, to: Vec, top: number): Live {
  const group = new THREE.Group(), all: THREE.Mesh[] = [], q = new THREE.Quaternion().setFromAxisAngle(vec(0, 1, 0), Math.atan2(to.x - at.x, to.z - at.z)), n = 12, k = 6, gap = .039, y0 = .085;
  const put = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.copy(vec(x, y, z).applyQuaternion(q).add(vec(at.x, 0, at.z))); m.quaternion.copy(q); group.add(m); all.push(m); return m; };
  for (const s of SIDE) { put(block([.05, top, .08], FRAME), s * .185, top / 2, 0); put(cyl(.008, top - .1, MAT.steel, 12), s * .075, top / 2, 0); put(block([.05, .05, .42], FRAME), s * .185, .025, .04); }
  put(block([.42, .07, .09], FRAME), 0, top - .035, 0); put(block([.42, .05, .08], FRAME), 0, .03, 0);
  const plates = Array.from({ length: n }, (_, i) => put(block([.29, gap - .006, .11], WEIGHT, .006), 0, y0 + gap * i, 0)), pin = put(block([.05, .014, .03], MAT.accent, .005), 0, y0 + gap * (n - k), .062), line = put(rod(.005, MAT.cable, 8), 0, 1, 0), travel = Math.max(.1, Math.min(.42, top - .16 - (y0 + gap * n)));
  const see = posts(all); return { group, fade: see, update: (_, lift = 0) => { const up = lift * travel; plates.forEach((m, i) => { m.position.y = y0 + gap * i + (i >= n - k ? up : 0); }); pin.position.y = y0 + gap * (n - k) + up; const h = y0 + gap * (n - .5) + up; between(line, vec(at.x, h, at.z), vec(at.x, top - .07, at.z)); } };
}

/** Equipment of an exercise, ready to draw. The first items match `ex.props` one to one. */
export function equip(ex: Exercise): Live[] {
  const P = ex.props ?? []; if (!ex.gear.some(g => g === "machine" || g === "smith" || g === "cable")) return P.map(make);
  const machine = ex.gear.includes("machine"); return P.map(p => paint(machine && p.type === "box" && p.size[1] > .3 && ex.area !== "cardio" ? seat(p) : make(machine ? sturdy(p) : p)));
}
/** Joints, arms behind the pads, weight stack or discs. `lo`, `hi`: space used by the body during the movement. */
export function complete(ex: Exercise, lo: Vec, hi: Vec): Live[] {
  if (ex.gear.includes("cable")) { // a weight stack behind each pulley post
    const seen: string[] = [], l: Live[] = []; for (const p of ex.props ?? []) if (p.type === "cable") { const two = p.grip === "handle" || p.grip === "ankle", ids = p.side === "l" ? [1] : p.side === "r" ? [-1] : two ? [1, -1] : [1];
      for (const s of ids) { const f = vec(p.from[0] * (two ? s : 1), p.from[1], p.from[2]), side = Math.abs(f.x) > .35 && Math.abs(f.z) < .5, d = side ? vec(Math.sign(f.x)) : vec(0, 0, Math.sign(f.z) || 1), at = f.clone().addScaledVector(d, .24), key = at.toArray().map(v => v.toFixed(1)).join(); if (seen.includes(key)) continue; seen.push(key); l.push(stack(at, f.clone().setY(0), Math.max(2.05, f.y + .02))); } }
    if (!ex.gear.includes("machine")) return l;
  }
  if (!ex.gear.includes("machine") || ex.area === "cardio" || ex.tempo === "cycle") return [];
  const P = ex.props ?? [], out: Live[] = [], on = (b: string) => P.filter((p): p is Of<"pad"> => p.type === "pad" && !!p.on?.startsWith(b)), levers = P.filter((p): p is Of<"lever"> => p.type === "lever"), arms = levers.filter(l => l.to === "hands");
  for (const p of on("shin")) { // arm from the knee joint to the roller
    const g = new THREE.Group(), s = p.on!.endsWith("R") ? -1 : 1, j = joint(), a = rod(.018, FRAME), t = rod(.014, MAT.steel), post = rod(.025, FRAME); g.add(j, a, t, post);
    out.push({ group: g, update: r => { const side = vec(s * (p.size[0] / 2 + .045)).applyQuaternion(r.st[p.on!].q), k = r.st[p.on!].p.clone().add(side), c = r.at(p.on!, vec(p.pos)), e = c.clone().add(side); j.position.copy(k); between(a, k, e); between(t, c, e); between(post, vec(k.x, .02, k.z), k); } });
  }
  for (const p of on("thigh")) { const g = new THREE.Group(), s = p.on!.endsWith("R") ? -1 : 1, a = rod(.02, FRAME), j = rod(.045, FRAME, 26), low = Math.min(.34, lo.y + .3); g.add(a, j); out.push({ group: g, update: r => { const c = r.at(p.on!, vec(p.pos)), o = vec(s * .07, low, r.st.pelvis.p.z + .12); between(a, o, c); between(j, o.clone().add(vec(0, -.03, 0)), o.clone().add(vec(0, .03, 0))); } }); }
  for (const l of levers) { const g = new THREE.Group(); for (const s of l.side ? [l.side === "l" ? 1 : -1] : SIDE) { const j = joint(); j.position.set(s * l.pivot[0], l.pivot[1], l.pivot[2]); g.add(j); } out.push({ group: g, update() {} }); }
  const sled = on("pelvis").length && on("chest").length, low = arms.filter(l => l.pivot[1] < .35);
  if (sled) { const p = on("pelvis")[0], g = new THREE.Group(), l = SIDE.flatMap(s => [0, .05].map(d => { const o = plate(.2, .04).g; g.add(o); return { o, c: vec(s * (p.size[0] / 2 + .10 + d), p.pos[1] - p.size[1] * .30, p.pos[2] - .04) }; })), bar = tube(.02, p.size[0] + .42, MAT.steel); g.add(bar); out.push({ group: g, update: r => { l.forEach(({ o, c }) => { o.position.copy(r.at("pelvis", c)); }); bar.position.copy(r.at("pelvis", vec(0, p.pos[1] - p.size[1] * .30, p.pos[2] - .04))); } }); }
  else if (low.length) { const p = low[0], g = new THREE.Group(), l = SIDE.map((s, i) => ({ s, i })).filter(({ i }) => !p.side || i === (p.side === "r" ? 1 : 0)).map(({ s, i }) => { const o = plate(.17, .04).g, b = tube(.018, .14, MAT.steel); g.add(o, b); return { o, b, s, i }; }); out.push({ group: g, update: r => l.forEach(({ o, b, s, i }) => { const c = vec(s * p.pivot[0], p.pivot[1], p.pivot[2]).lerp(r.hands[i].grip, .42); b.position.copy(c).add(vec(s * .05, 0, 0)); o.position.copy(c).add(vec(s * .075, 0, 0)); }) }); }
  else if (!P.some(p => p.type === "barbell")) {
    // the tower stands behind the mannequin as seen from the usual camera, a little to the side: never in the way, always in the picture
    for (const p of P) if (still(p)) for (const e of [p.from, p.to] as V3[]) { lo = lo.clone().min(vec(e)); hi = hi.clone().max(vec(e)); }
    let A = (ex.view?.az ?? 35) % 360; if (A > 180) A -= 360; if (A < -180) A += 360; const a = A * RAD, s = A < 0 ? -1 : 1, aside = .46, x0 = (lo.x + hi.x) / 2, z0 = (lo.z + hi.z) / 2, at = vec();
    if (Math.abs(A) <= 50) { at.z = lo.z - .16; at.x = x0 + (s * aside + (at.z - z0) * Math.sin(a)) / Math.cos(a); } else if (Math.abs(A) >= 130) { at.z = hi.z + .16; at.x = x0 + (-s * aside + (at.z - z0) * Math.sin(a)) / Math.cos(a); } else { at.x = s > 0 ? lo.x - .16 : hi.x + .16; at.z = z0 + ((at.x - x0) * Math.cos(a) - aside) / Math.sin(a) * 1; }
    const to = vec(x0, 0, z0), beam = rod(.028, FRAME), g = new THREE.Group(); between(beam, vec(at.x, .03, at.z), vec(x0, .03, z0)); g.add(beam); out.push({ group: g, update() {} }, stack(at, to, Math.max(1.2, Math.min(1.75, hi.y + .06))));
  }
  return out;
}
