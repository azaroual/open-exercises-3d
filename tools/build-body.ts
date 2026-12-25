// Builds the mannequin from scratch: no external model, scan or picture.
// The body is described by volumes (bones, masses, muscles); we extract a mesh, bone weights and the muscle of every vertex.
// x = its left, y = up, z = front; metres; 1.80 m tall.  →  deno task body
type V = [number, number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, s: number): V => [a[0] * s, a[1] * s, a[2] * s], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V) => Math.hypot(a[0], a[1], a[2]), nor = (a: V): V => mul(a, 1 / (len(a) || 1));
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

export const MUSCLES = ["", "chest", "front-delts", "side-delts", "rear-delts", "biceps", "triceps", "forearms", "abs", "obliques", "traps", "upper-back", "lats", "lower-back", "glutes", "quads", "adductors", "hamstrings", "calves", "shins", "abductors"];
const M = Object.fromEntries(MUSCLES.map((m, i) => [m, i]));

// ---------- resting skeleton (left side; the right one is mirrored) ----------
const AA = 48 * Math.PI / 180, D: V = [Math.sin(AA), -Math.cos(AA), 0], N: V = [Math.cos(AA), Math.sin(AA), 0], Z: V = [0, 0, 1];
export const J: Record<string, V> = {
  pelvis: [0, .955, -.01], spine: [0, 1.08, -.02], chest: [0, 1.21, -.03], neck: [0, 1.49, -.045], head: [0, 1.60, -.02],
  clav: [.03, 1.45, 0], sh: [.182, 1.432, -.022], hip: [.092, .925, -.005], knee: [.122, .5, .008], ankle: [.145, .085, -.028],
};
J.elbow = add(J.sh, mul(D, .29)); J.wrist = add(J.elbow, mul(D, .25));
const arm = (t: number, n: number, z: number): V => add(add(add(J.sh, mul(D, t)), mul(N, n)), mul(Z, z)); // arm frame: along, above, in front

// ---------- volumes ----------
type Prim = { f: (p: V) => number; k: number; m: number; r: "T" | "A" | "L" | "H"; c: V; R: number };
const P: Prim[] = [];
const bound = (pts: V[], r: number): [V, number] => { const c = mul(pts.reduce(add), 1 / pts.length); return [c, Math.max(...pts.map(p => len(sub(p, c)))) + r]; };
function ell(r: Prim["r"], m: number, k: number, c: V, rad: V, ax: V = [1, 0, 0], ay: V = [0, 1, 0]) {
  ax = nor(ax); ay = nor(sub(ay, mul(ax, dot(ax, ay)))); const az: V = [ax[1] * ay[2] - ax[2] * ay[1], ax[2] * ay[0] - ax[0] * ay[2], ax[0] * ay[1] - ax[1] * ay[0]];
  P.push({ r, m, k, c, R: Math.max(...rad), f: p => {
    const q = sub(p, c), x = dot(q, ax) / rad[0], y = dot(q, ay) / rad[1], z = dot(q, az) / rad[2], k0 = Math.hypot(x, y, z), k1 = Math.hypot(x / rad[0], y / rad[1], z / rad[2]);
    return k0 < 1e-6 ? -Math.min(...rad) : k0 * (k0 - 1) / k1; } });
}
function cone(r: Prim["r"], m: number, k: number, a: V, b: V, ra: number, rb: number) { sp(r, m, k, a, mul(add(a, b), .5), b, [ra, (ra + rb) / 2, rb]); }
// spindle-shaped muscle along a curve a → mid → b, flattened along n
function sp(r: Prim["r"], m: number, k: number, a: V, mid: V, b: V, rad: [number, number, number], n?: V, flat = 1, peak = .5) {
  const c = sub(mul(mid, 2), mul(add(a, b), .5)), [bc, bR] = bound([a, mid, b], Math.max(...rad)); if (n) n = nor(n);
  const S = 18, pts: V[] = Array.from({ length: S + 1 }, (_, i) => { const t = i / S; return add(add(mul(a, (1 - t) ** 2), mul(c, 2 * t * (1 - t))), mul(b, t * t)); });
  P.push({ r, m, k, c: bc, R: bR, f: p => {
    let best = 1e9, bt = 0, bv: V = [0, 0, 0];
    for (let i = 0; i < S; i++) {
      const A = pts[i], e = sub(pts[i + 1], A), w = sub(p, A), h = clamp(dot(w, e) / dot(e, e)), v = sub(w, mul(e, h)), d = dot(v, v);
      if (d < best) { best = d; bt = (i + h) / S; bv = v; }
    }
    const u = bt < peak ? bt / peak * .5 : .5 + (bt - peak) / (1 - peak) * .5;
    const q = u < .5 ? rad[0] + (rad[1] - rad[0]) * Math.sin(u * Math.PI) : rad[2] + (rad[1] - rad[2]) * Math.sin(u * Math.PI);
    if (n && flat !== 1) { const s = dot(bv, n), o = sub(bv, mul(n, s)), l = Math.hypot(len(o), s / flat); return (l - q) * (l > 1e-6 ? Math.sqrt(best) / l : flat); }
    return Math.sqrt(best) - q; } });
}
// lofted mass: [y, half width, z centre, half depth], slightly squared section
function loft(r: Prim["r"], k: number, s: [number, number, number, number][], e = 2.35) {
  const at = (y: number) => {
    let i = 0; while (i < s.length - 2 && y > s[i + 1][0]) i++;
    const a = s[Math.max(0, i - 1)], b = s[i], c = s[i + 1], d = s[Math.min(s.length - 1, i + 2)], t = clamp((y - b[0]) / (c[0] - b[0]));
    return [1, 2, 3].map(j => { const m0 = (c[j] - a[j]) / (c[0] - a[0]) * (c[0] - b[0]), m1 = (d[j] - b[j]) / (d[0] - b[0]) * (c[0] - b[0]);
      return (2 * t ** 3 - 3 * t * t + 1) * b[j] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * c[j] + (t ** 3 - t * t) * m1; });
  };
  const y0 = s[0][0], y1 = s[s.length - 1][0];
  P.push({ r, k, m: 0, c: [0, (y0 + y1) / 2, 0], R: (y1 - y0) / 2 + .1, f: p => {
    const y = clamp(p[1], y0, y1), [w, zc, h] = at(y), X = Math.abs(p[0]) / w, Zz = Math.abs(p[2] - zc) / h, l = (X ** e + Zz ** e) ** (1 / e), g = Math.hypot(p[0], p[2] - zc);
    const d = l < 1e-6 ? -h : (l - 1) * g / l, dy = Math.abs(p[1] - y); return dy > 0 ? Math.hypot(Math.max(d, 0), dy) : d * .92; } });
}

// --- trunk ---
loft("T", .001, [[.90, .128, -.012, .088], [.94, .150, -.014, .100], [.98, .157, -.010, .102], [1.04, .147, -.004, .096], [1.10, .134, .000, .090], [1.16, .139, .002, .094], [1.23, .156, -.004, .104], [1.30, .170, -.013, .112], [1.36, .171, -.020, .111], [1.42, .146, -.026, .092], [1.465, .098, -.034, .067], [1.50, .064, -.036, .057]]);
ell("T", 0, .040, [0, .905, -.008], [.120, .078, .082]);
ell("T", M.chest, .016, [.082, 1.340, .062], [.088, .066, .040], [1, .16, -.40], [-.12, 1, 0]);
ell("T", M.chest, .030, [.092, 1.405, .034], [.080, .040, .036], [1, .10, -.35]);
sp("T", M.chest, .026, [.105, 1.365, .064], [.150, 1.385, .048], arm(.075, -.012, .022), [.040, .036, .014], [0, .15, 1], .85);
sp("T", M.traps, .034, [.020, 1.560, -.045], [.070, 1.492, -.044], [.160, 1.466, -.028], [.022, .036, .018]);
sp("T", M.traps, .018, [.022, 1.49, -.084], [.040, 1.36, -.110], [.010, 1.16, -.094], [.028, .048, .006], [0, 0, 1], .30, .36);
sp("T", M["upper-back"], .016, [.060, 1.330, -.102], [.110, 1.365, -.098], arm(.045, -.012, -.030), [.034, .044, .014], [.3, 0, 1], .46);
sp("T", M.lats, .030, [.045, 1.05, -.070], [.108, 1.205, -.066], [.166, 1.365, -.036], [.022, .072, .032], [.6, 0, 1], .42, .58);
sp("T", M["lower-back"], .014, [.030, .985, -.094], [.036, 1.10, -.080], [.034, 1.24, -.098], [.016, .030, .012], [0, 0, 1], .62, .42);
for (const [y, h, z, w] of [[1.256, .029, .0905, .034], [1.200, .029, .0865, .035], [1.144, .029, .0855, .034]] as const) ell("T", M.abs, .010, [.034, y, z], [w, h, .0115]);
sp("T", M.abs, .012, [.033, 1.115, .078], [.030, 1.04, .084], [.017, .955, .080], [.030, .034, .014], [0, 0, 1], .36, .3);
sp("T", M.obliques, .018, [.120, 1.215, .040], [.126, 1.11, .034], [.114, 1.000, .042], [.020, .046, .018], [1, 0, .8], .42);
for (let i = 0; i < 3; i++) sp("T", M.obliques, .012, [.150 - i * .003, 1.285 - i * .036, .008], [.142 - i * .003, 1.272 - i * .036, .040], [.122 - i * .003, 1.255 - i * .036, .064], [.008, .014, .007]);
// --- pelvis, glutes ---
ell("L", M.glutes, .026, [.078, .920, -.064], [.080, .084, .062], [1, 0, .25], [.12, 1, 0]);
sp("L", M.glutes, .022, [.050, .985, -.072], [.105, .940, -.080], [.146, .862, -.036], [.024, .050, .020], [.3, 0, -1], .7);
sp("L", M.abductors, .022, [.112, 1.030, -.018], [.140, .970, -.016], [.144, .895, -.006], [.024, .040, .018], [1, 0, 0], .6);
// --- thighs ---
cone("L", 0, .034, [.088, .900, -.004], [.120, .53, .004], .083, .050);
sp("L", M.quads, .013, [.106, .915, .048], [.119, .725, .066], [.123, .560, .046], [.022, .044, .018], [0, 0, 1], .78, .45);
sp("L", M.quads, .013, [.146, .870, .014], [.166, .700, .028], [.150, .545, .034], [.026, .049, .018], [1, 0, .5], .72, .5);
sp("L", M.quads, .013, [.084, .770, .044], [.084, .630, .038], [.101, .530, .032], [.014, .038, .020], [-1, 0, .7], .8, .66);
sp("L", M.adductors, .022, [.046, .885, .008], [.058, .775, .004], [.092, .610, -.004], [.040, .050, .016], [1, 0, 0], .85, .32);
sp("L", M.hamstrings, .013, [.112, .865, -.044], [.146, .700, -.046], [.147, .535, -.026], [.026, .042, .013], undefined, 1, .45);
sp("L", M.hamstrings, .013, [.076, .865, -.046], [.090, .700, -.052], [.100, .535, -.026], [.028, .042, .013], undefined, 1, .45);
// --- knee, lower leg ---
ell("L", 0, .020, [.123, .512, .037], [.029, .036, .019]); ell("L", 0, .020, [.123, .455, .031], [.019, .026, .014]);
cone("L", 0, .028, [.122, .50, .002], [.145, .10, -.024], .048, .031);
sp("L", M.shins, .014, [.140, .455, .018], [.151, .345, .012], [.147, .165, -.002], [.016, .028, .012], undefined, 1, .35);
sp("L", M.calves, .012, [.106, .490, -.024], [.110, .375, -.050], [.136, .245, -.046], [.018, .042, .012], undefined, 1, .42);
sp("L", M.calves, .012, [.144, .490, -.024], [.160, .385, -.046], [.150, .265, -.046], [.018, .038, .012], undefined, 1, .42);
sp("L", M.calves, .018, [.138, .380, -.028], [.145, .250, -.038], [.146, .120, -.046], [.032, .036, .014], undefined, 1, .4);
cone("L", 0, .020, [.144, .22, -.050], [.146, .06, -.054], .013, .014);
// --- arm ---
cone("A", 0, .030, arm(-.005, 0, 0), arm(.29, 0, -.002), .046, .036);
ell("A", M["side-delts"], .016, arm(.048, .020, .000), [.092, .044, .040], D, N);
ell("A", M["front-delts"], .016, arm(.036, .006, .028), [.090, .044, .034], [D[0], D[1], -.12], N);
ell("A", M["rear-delts"], .016, arm(.036, .006, -.028), [.090, .044, .034], [D[0], D[1], .12], N);
sp("A", M.biceps, .015, arm(.080, -.006, .018), arm(.172, -.006, .029), arm(.285, -.004, .014), [.018, .037, .012], undefined, 1, .55);
sp("A", M.triceps, .014, arm(.050, -.014, -.018), arm(.140, -.017, -.028), arm(.245, -.006, -.022), [.020, .037, .014], undefined, 1, .5);
sp("A", M.triceps, .014, arm(.080, .012, -.018), arm(.155, .013, -.027), arm(.250, .006, -.022), [.014, .033, .014], undefined, 1, .45);
ell("A", 0, .018, arm(.292, 0, -.024), [.020, .020, .015], D, N);
cone("A", 0, .024, arm(.285, 0, 0), arm(.522, 0, 0), .036, .0235);
sp("A", M.forearms, .014, arm(.245, .020, .010), arm(.345, .021, .009), arm(.480, .010, .004), [.012, .031, .010], undefined, 1, .45);
sp("A", M.forearms, .014, arm(.290, -.018, .006), arm(.360, -.018, .009), arm(.490, -.006, .006), [.016, .032, .010], undefined, 1, .4);
sp("A", M.forearms, .014, arm(.300, .004, -.015), arm(.370, .004, -.016), arm(.490, .002, -.008), [.014, .028, .010], undefined, 1, .4);
// --- neck (the head is a separate, finer part: build-parts.ts) ---
cone("H", 0, .034, [0, 1.46, -.042], [0, 1.632, -.020], .060, .050);
sp("H", 0, .020, [.050, 1.630, -.018], [.040, 1.555, .008], [.014, 1.476, .020], [.010, .017, .009]);

const half = (p: V) => { let d = 1e3; for (const q of P) { const b = Math.hypot(p[0] - q.c[0], p[1] - q.c[1], p[2] - q.c[2]) - q.R; if (b > d + q.k + .02) continue; d = smin(d, q.f(p), q.k); } return d; };
export const sdf = (p: V) => half([Math.sqrt(p[0] * p[0] + 3e-5), p[1], p[2]]); // mirrored, with a softened middle crease

// ---------- meshing (surface nets) ----------
export function mesh(f: (p: V) => number, lo: V, hi: V, h: number, sym = false) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), id = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k), G = new Float32Array(n[0] * n[1] * n[2]).fill(1), B = 4;
  const at = (i: number, j: number, k: number): V => [lo[0] + i * h, lo[1] + j * h, lo[2] + k * h];
  for (let k = 0; k < n[2]; k += B) for (let j = 0; j < n[1]; j += B) for (let i = 0; i < n[0]; i += B) {
    const c = f(at(i + B / 2, j + B / 2, k + B / 2)), far = Math.abs(c) > B * h * 3;
    for (let c3 = k; c3 < Math.min(k + B, n[2]); c3++) for (let b = j; b < Math.min(j + B, n[1]); b++) for (let a = i; a < Math.min(i + B, n[0]); a++) G[id(a, b, c3)] = far ? c : f(at(a, b, c3));
  }
  const vi = new Int32Array(G.length).fill(-1), pos: V[] = [], tri: number[] = [];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let s: V = [0, 0, 0], c = 0;
    const edge = (a: number[], b: number[]) => { const u = G[id(i + a[0], j + a[1], k + a[2])], v = G[id(i + b[0], j + b[1], k + b[2])]; if (u < 0 === v < 0) return; const t = u / (u - v); s = add(s, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); c++; };
    for (const u of [0, 1]) for (const v of [0, 1]) { edge([0, u, v], [1, u, v]); edge([u, 0, v], [u, 1, v]); edge([u, v, 0], [u, v, 1]); }
    if (c) { vi[id(i, j, k)] = pos.length; pos.push(add(at(i, j, k), mul(s, h / c))); }
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? tri.push(a, c, b, a, d, c) : tri.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const s = G[id(i, j, k)] < 0;
    if (s !== G[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
    if (s !== G[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !s);
    if (s !== G[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s);
  }
  const g = (p: V): V => { const e = .0012; return nor([f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]), f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e])]); };
  const nrm: V[] = [];
  for (let i = 0; i < pos.length; i++) { for (let r = 0; r < 3; r++) pos[i] = sub(pos[i], mul(g(pos[i]), clamp(f(pos[i]), -h, h) * .8)); nrm.push(g(pos[i])); }
  // ambient occlusion
  const ao = pos.map((p, i) => { let o = 0, w = 1; for (let s = 1; s <= 5; s++) { const d = s * .014; o += w * Math.max(0, d - f(add(p, mul(nrm[i], d)))) / d; w *= .72; } return clamp(1 - o * .42); });
  void sym; return { pos, nrm, tri, ao };
}

// ---------- bones ----------
export const BONES = ["pelvis", "spine", "chest", "neck", "head", ...["L", "R"].flatMap(s => ["clav", "shHalf", "uarm", "elHalf", "farm", "farmTw", "hipHalf", "thigh", "kneeHalf", "shin"].map(b => b + s))];
const bi = Object.fromEntries(BONES.map((b, i) => [b, i]));
const chain = (x: number, stops: [string, number, number][]) => { const o: Record<string, number> = {}; let rest = 1; for (const [b, a, z] of stops) { const n = z <= a ? 0 : ss(a, z, x); o[b] = rest * (1 - n); rest *= n; } return o; };
function weights(p: V, reg: Record<string, number>, S: string) {
  const w = new Float32Array(BONES.length), put = (o: Record<string, number>, k: number) => { for (const b in o) w[bi[b]] += o[b] * k; };
  if (reg.T) { const cl = ss(.075, .150, p[0]) * ss(1.30, 1.40, p[1]) * .75, o = chain(p[1], [["pelvis", .97, 1.06], ["spine", 1.10, 1.21], ["chest", 1.455, 1.53], ["neck", 9, 10]]); put(o, reg.T * (1 - cl)); w[bi["clav" + S]] += reg.T * cl; }
  if (reg.H) put(chain(p[1] - p[2] * .35, [["chest", 1.445, 1.51], ["neck", 1.565, 1.625], ["head", 9, 10]]), reg.H);
  if (reg.A) { const s = dot(sub(p, J.sh), D); put(chain(s, [["clav" + S, -.075, -.005], ["shHalf" + S, .015, .095], ["uarm" + S, .225, .275], ["elHalf" + S, .305, .355], ["farm" + S, .37, .50], ["farmTw" + S, 9, 10]]), reg.A); }
  if (reg.L) {
    const ax = nor(sub(J.knee, J.hip)), s = dot(sub(p, J.hip), ax), bx = nor(sub(J.ankle, J.knee)), q = dot(sub(p, J.knee), bx), back = ss(.02, -.06, p[2]);
    if (q < -.12) put(chain(s, [["pelvis", -.115 + back * .02, -.005 + back * .06], ["hipHalf" + S, .000 + back * .04, .120 + back * .04], ["thigh" + S, 9, 10]]), reg.L);
    else put(chain(q, [["thigh" + S, -.070, -.012], ["kneeHalf" + S, .008, .062], ["shin" + S, 9, 10]]), reg.L);
  }
  return w;
}

if (import.meta.main) {
  const t0 = Date.now(), H = Number(Deno.args[0] || .0078), W = J.wrist[0] + .05;
  const m = mesh(p => sdf(p), [-Math.ceil(W / H) * H, .035, -.19], [W, 1.83, .16], H);
  const nV = m.pos.length, adj: number[][] = Array.from({ length: nV }, () => []); for (let i = 0; i < m.tri.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { adj[m.tri[i + a]].push(m.tri[i + b]); adj[m.tri[i + b]].push(m.tri[i + a]); }
  // region (trunk / arm / leg / head), muscle and grooves of every vertex
  const reg = m.pos.map(() => ({ T: 0, A: 0, L: 0, H: 0 } as Record<string, number>)), mus: [number, number, number, number][] = [], groove: number[] = [];
  m.pos.forEach((p0, i) => {
    const p: V = [Math.abs(p0[0]), p0[1], p0[2]], ds = P.map(q => ({ q, d: q.f(p) })).sort((a, b) => a.d - b.d), d0 = ds[0].d; let s = 0;
    for (const { q, d } of ds) { const w = Math.exp(-(d - d0) / .007); if (w < .01) break; reg[i][q.r] += w; s += w; } for (const r in reg[i]) reg[i][r] /= s;
    const by = new Map<number, number>(); for (const { q, d } of ds) if (!by.has(q.m)) by.set(q.m, d); const l = [...by].sort((a, b) => a[1] - b[1]);
    const f = (a: number, b: number) => clamp(.5 + (b - a) / .016); // continuous field: muscle borders stay sharp between vertices
    mus.push([l[0][0], f(l[0][1], l[1][1]), l[1][0], f(l[1][1], l[0][1])]);
    groove.push(ds[1].q === ds[0].q || (!ds[0].q.m && !ds[1].q.m) ? 0 : 1 - ss(0, .010, ds[1].d - ds[0].d));
  });
  const R = reg.map(r => [r.T, r.A, r.L, r.H]); smooth(R, 26);
  const w = m.pos.map((p, i) => weights([Math.abs(p[0]), p[1], p[2]], { T: R[i][0], A: R[i][1], L: R[i][2], H: R[i][3] }, p[0] >= 0 ? "L" : "R"));
  smooth(w as unknown as number[][], 7);
  function smooth(a: number[][], it: number) { const c = a[0].length; for (let r = 0; r < it; r++) { const o = a.map(x => Array.from(x)); for (let i = 0; i < nV; i++) { const l = adj[i]; for (let k = 0; k < c; k++) { let s = 0; for (const j of l) s += o[j][k]; a[i][k] = o[i][k] * .4 + .6 * s / l.length; } } } }
  const G = groove.map((g, i) => [g, m.ao[i]]); smooth(G, 3); G.forEach(([g, a], i) => { groove[i] = g; m.ao[i] = a; });
  // compact file: 16-bit positions, 8-bit everything else
  const lo = [0, 1, 2].map(k => Math.min(...m.pos.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...m.pos.map(p => p[k])));
  const pos = new Uint16Array(nV * 3), nrm = new Int8Array(nV * 3), sk = new Uint8Array(nV * 4), sw = new Uint8Array(nV * 4), mm = new Uint8Array(nV * 4), oc = new Uint8Array(nV * 2);
  for (let i = 0; i < nV; i++) {
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = Math.round((m.pos[i][k] - lo[k]) / (hi[k] - lo[k]) * 65535); nrm[i * 3 + k] = Math.round(m.nrm[i][k] * 127); }
    const t = Array.from(w[i]).map((v, b) => [v, b]).sort((a, b) => b[0] - a[0]).slice(0, 4), s = t.reduce((a, b) => a + b[0], 0); let left = 255;
    t.forEach(([v, b], k) => { const q = k === 3 ? left : Math.min(left, Math.round(v / s * 255)); sk[i * 4 + k] = b; sw[i * 4 + k] = q; left -= q; }); sw[i * 4] += t.length === 4 ? 0 : left;
    mm.set([mus[i][0], Math.round(mus[i][1] * 255), mus[i][2], Math.round(mus[i][3] * 255)], i * 4); oc.set([Math.round(m.ao[i] * 255), Math.round(groove[i] * 255)], i * 2);
  }
  const idx = nV < 65536 ? new Uint16Array(m.tri) : new Uint32Array(m.tri);
  const parts = { pos, nrm, sk, sw, mm, oc, idx }, head: Record<string, unknown> = { nV, nI: idx.length, lo, hi, bones: BONES, joints: J, muscles: MUSCLES, big: nV >= 65536, at: {} as Record<string, number> };
  let off = 0; for (const [k, a] of Object.entries(parts)) { (head.at as Record<string, number>)[k] = off; off += Math.ceil(a.byteLength / 4) * 4; }
  const js = new TextEncoder().encode(JSON.stringify(head)), base = 4 + Math.ceil(js.length / 4) * 4, out = new Uint8Array(base + off).fill(32); new DataView(out.buffer).setUint32(0, base - 4, true); out.set(js, 4);
  for (const [k, a] of Object.entries(parts)) out.set(new Uint8Array(a.buffer), base + (head.at as Record<string, number>)[k]);
  Deno.writeFileSync(new URL("../assets/body.bin", import.meta.url), out);
  console.log(`${nV} vertices, ${idx.length / 3} triangles, ${(out.length / 1024).toFixed(0)} KB, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
