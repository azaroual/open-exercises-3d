// The player: a canvas, a camera you turn with one finger, and the exercise in a loop.
import * as THREE from "three";
import { Body, clamp, lerp, type Look, LOOK, RAD, vec } from "./body.ts";
import { complete, equip } from "./machines.ts";
import { follow } from "./track.ts";
import type { Live } from "./props.ts";
import { seconds } from "./timing.ts";
import type { Exercise, Muscle } from "./types.ts";
const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
/** Where to look from to see a muscle on a standing body (degrees). */
const FACE: Partial<Record<Muscle, number>> = { chest: 15, abs: 10, "front-delts": 35, "side-delts": 80, "rear-delts": 150, biceps: 30, triceps: 140, forearms: 40, obliques: 55, traps: 170, "upper-back": 165, lats: 150, "lower-back": 180, glutes: 155, quads: 30, adductors: 10, hamstrings: 150, calves: 155, shins: 30, abductors: 100 };

export class Stage {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(24, 1, .1, 40); lights = new THREE.Group(); floor: THREE.Mesh; body: Body; live: Live[] = []; mate?: Body; ex?: Exercise; private moves?: ReturnType<typeof follow>; holder = new THREE.Group();
  az = .62; el = .1; zoom = 1; target = vec(0, .9, 0); h = 2.02; w = 1.62;
  constructor(public canvas: HTMLCanvasElement, private data: ArrayBuffer, private more: ArrayBuffer, opt: { look?: Look; floor?: number; ratio?: number; keep?: boolean } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opt.keep }); r.setPixelRatio(opt.ratio ?? Math.min(devicePixelRatio, 2.5)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping;
    const e = new THREE.Scene(), panel = (c: number, i: number, w: number, h: number, p: [number, number, number]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); e.add(m); };
    e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x24262b, side: THREE.BackSide }))); panel(0xffffff, 5, 6, 6, [0, 9, 2]); panel(0xfff1e4, 3.2, 3, 7, [7, 3, 5]); panel(0xdfe9ff, 2.6, 3, 7, [-7, 3, -4]); panel(0xffffff, 1.2, 8, 3, [0, 1, 9]);
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(e, .03).texture; this.scene.environmentIntensity = .7; pm.dispose();
    const key = new THREE.DirectionalLight(0xfff4ea, 2.05); key.position.set(1.5, 3.7, 3); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .02; const c = key.shadow.camera; c.left = -1.6; c.right = 1.6; c.top = 1.8; c.bottom = -1.6; c.near = .5; c.far = 9; key.target.position.set(0, .8, 0);
    const rim = new THREE.DirectionalLight(0xe4ecff, 1.5); rim.position.set(-2.4, 2.6, -3); const fill = new THREE.DirectionalLight(0xffffff, .95); fill.position.set(-3, 1.2, 2.4); this.lights.add(key, key.target, rim, fill); this.scene.add(this.lights);
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d")!, g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "#fff"); g.addColorStop(.45, "#999"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(1.35, 72), new THREE.MeshStandardMaterial({ color: opt.floor ?? 0x4a4d54, roughness: .9, alphaMap: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); this.floor.rotation.x = -Math.PI / 2; this.floor.position.y = -.001; this.floor.receiveShadow = true;
    this.body = new Body(data, more, opt.look ?? LOOK); this.scene.add(this.floor, this.body.group, this.holder);
  }
  /** Shows an exercise: equipment, colours, framing. */
  load(ex: Exercise) {
    this.ex = ex; this.moves = follow(this.body.rig, ex); this.holder.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.holder.clear(); this.live = equip(ex); this.live.forEach(l => this.holder.add(l.group)); this.body.paint(ex.main, ex.help);
    // frame everything the body goes through, and what it rests on or pushes
    const lo = vec(9, 9, 9), hi = vec(-9, -9, -9), add = (p: THREE.Vector3, r: number) => { lo.min(p.clone().subScalar(r)); hi.max(p.clone().addScalar(r)); };
    const box = new THREE.Box3(), near = this.live.filter((_, i) => ["ball", "box", "pad"].includes(ex.props![i].type));
    for (let i = 0; i < 12; i++) { this.solve(i / 12); const R = this.body.rig; add(R.at("head", vec(0, 1.70, 0)), .12); add(R.st.pelvis.p, .16); R.hands.forEach(h => add(h.grip, .08)); R.feet.forEach(f => add(f.p, .09)); ["farmL", "farmR", "shinL", "shinR"].forEach(b => add(R.st[b].p, .06)); near.forEach(l => { l.update(R); box.setFromObject(l.group); lo.min(box.min); hi.max(box.max); }); }
    if (ex.partner) { // a second, darker mannequin
      this.mate ??= new Body(this.data, this.more, { ...LOOK, skin: 0x7d8590, main: 0x7d8590, help: 0x7d8590 }); this.mate.paint([], []); const g = this.mate.group, R = this.mate.rig; g.position.set(...ex.partner.at); g.rotation.y = (ex.partner.turn ?? 0) * RAD; g.updateMatrixWorld(true); this.scene.add(g);
      for (const d of [0, .5, 1]) { R.solve(ex.partner.pose(d, d / 2)); for (const p of [R.at("head", vec(0, 1.70, 0)), R.st.pelvis.p, R.feet[0].p, R.feet[1].p, R.hands[0].grip, R.hands[1].grip]) add(g.localToWorld(p.clone()), .09); }
    } else if (this.mate) this.scene.remove(this.mate.group);
    for (const l of complete(ex, lo, hi)) { this.live.push(l); this.holder.add(l.group); }
    if (ex.gear.includes("machine")) lo.y = Math.min(lo.y, .02); // show the feet of the machine
    const v = ex.view ?? {}; this.target.set((lo.x + hi.x) / 2, v.y ?? (lo.y + hi.y) / 2, v.z ?? (lo.z + hi.z) / 2); this.h = v.h ?? Math.max(1.15, hi.y - lo.y + .16); this.w = v.w ?? Math.max(1.05, Math.hypot(hi.x - lo.x, hi.z - lo.z) * .93 + .1); this.floor.position.x = this.target.x; this.floor.position.z = this.target.z; this.lights.position.set(this.target.x, 0, this.target.z);
    this.az = (v.az ?? 35) * RAD; this.el = (v.el ?? 7) * RAD; this.zoom = 1;
  }
  solve(t: number) { return this.moves!(t); }
  pose(t: number) { const s = this.solve(t); this.body.apply(s.work); const lift = this.ex!.up ?? true ? s.d : 1 - s.d; this.live.forEach(l => l.update(this.body.rig, lift, t)); if (this.mate && this.ex!.partner) { this.mate.rig.solve(this.ex!.partner.pose(s.d, t)); this.mate.apply(0); } return s; }
  size() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (w && h) { this.r.setSize(w, h, false); this.cam.aspect = w / h; } }
  render() {
    const f = Math.tan(this.cam.fov * RAD / 2), d = Math.max(this.h / 2 / f, this.w / 2 / f / this.cam.aspect) / this.zoom + .35, T = this.target; this.lights.rotation.y = this.az; this.live.forEach(l => l.fade?.(this.az, this.target));
    this.cam.position.set(T.x + Math.sin(this.az) * Math.cos(this.el) * d, T.y + Math.sin(this.el) * d, T.z + Math.cos(this.az) * Math.cos(this.el) * d); this.cam.lookAt(T); this.cam.updateProjectionMatrix(); this.r.render(this.scene, this.cam);
  }
  dispose() { this.r.setAnimationLoop(null); this.r.dispose(); this.r.forceContextLoss(); }
}

export type Player = { stage: Stage; playing: boolean; speed: number; time: number; load(ex: Exercise): void; focus(m?: Muscle): void; look(az: number, el?: number): void; destroy(): void; onframe?: (t: number, step: number) => void };
const cache: Record<string, Promise<ArrayBuffer>> = {};
const file = (u: string) => cache[u] ??= fetch(u).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return r.arrayBuffer(); }).catch(e => { delete cache[u]; throw e; });
/** Downloads the mannequin once (≈ 1.1 MB compressed) and starts the loop in `canvas`. `base`: folder of body.bin and parts.bin; `version`: added as ?v=… to get past old caches. */
export async function createPlayer(canvas: HTMLCanvasElement, ex: Exercise, opt: { base?: string; version?: string; look?: Look; floor?: number; sway?: boolean } = {}): Promise<Player> {
  const base = opt.base ?? "", v = opt.version ? "?v=" + opt.version : "", [b, p] = await Promise.all([file(base + "body.bin" + v), file(base + "parts.bin" + v)]), st = new Stage(canvas, b, p, opt), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = 0, touched = calm || opt.sway === false, spin = 0, aim: [number, number, number, number, number] | null = null, home = 0, slow = 0, ratio = st.r.getPixelRatio(), gap = 0; const pts = new Map<number, [number, number]>(), t0 = performance.now(), off = new AbortController(), on = { signal: off.signal };
  const P: Player = { stage: st, playing: !calm, speed: 1, time: 0, load(e) { st.load(e); home = st.az; P.time = 0; touched = calm || opt.sway === false; aim = null; spin = 0; },
    focus(m) { st.body.paint(m ? (P.stage.ex!.main.includes(m) ? [m] : []) : st.ex!.main, m ? (st.ex!.main.includes(m) ? [] : [m]) : st.ex!.help); if (m) { const l = st.ex!.a?.lean ?? st.ex!.pose?.(0, 0).lean ?? 0; if (Math.abs(l) < 60) P.look((FACE[m] ?? 35)); else P.look(st.az / RAD, ["chest", "abs", "quads", "front-delts", "biceps", "shins"].includes(m) === l < 0 ? 38 : 4); } },
    look(az, el) { touched = true; spin = 0; const a = az * RAD, d = Math.atan2(Math.sin(a - st.az), Math.cos(a - st.az)); aim = [st.az, st.az + d, st.el, (el ?? 6) * RAD, performance.now()]; }, destroy() { off.abort(); ro.disconnect(); st.dispose(); } };
  canvas.style.touchAction = "none";
  canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); touched = true; aim = null; spin = 0; gap = 0; }, on);
  canvas.addEventListener("pointermove", e => { const q = pts.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { spin = -dx * .0095; st.az += spin; st.el = clamp(st.el + dy * .006, -.12, 1.35); } else { const [a, z] = [...pts.values()], d = Math.hypot(a[0] - z[0], a[1] - z[1]); if (gap) st.zoom = clamp(st.zoom * d / gap, 1, 2.8); gap = d; } }, on);
  for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, e => { pts.delete((e as PointerEvent).pointerId); gap = 0; }, on);
  canvas.addEventListener("wheel", e => { e.preventDefault(); st.zoom = clamp(st.zoom * Math.exp(-e.deltaY * .0015), 1, 2.8); }, { ...on, passive: false });
  const ro = new ResizeObserver(() => st.size()); ro.observe(canvas); st.size(); P.load(ex);
  st.r.setAnimationLoop((n: number) => {
    const ms = n - last, dt = Math.min(.05, last ? ms / 1000 : 0); if (last && ms > 26 && ms < 200) { if (++slow > 45 && ratio > 1.25) { ratio -= .5; st.r.setPixelRatio(ratio); st.size(); slow = 0; } } else slow = Math.max(0, slow - .5); last = n; // weak phone: fewer pixels
    if (P.playing) P.time = (P.time + dt * P.speed / seconds(st.ex!)) % 1;
    if (aim) { const k = smooth((n - aim[4]) / 600); st.az = lerp(aim[0], aim[1], k); st.el = lerp(aim[2], aim[3], k); if (k >= 1) aim = null; } else if (!touched) st.az = home + .38 * Math.sin((n - t0) / 4200); else if (!pts.size) { st.az += spin; spin *= .93; }
    const s = st.pose(P.time); st.render(); P.onframe?.(P.time, s.step);
  });
  return P;
}
