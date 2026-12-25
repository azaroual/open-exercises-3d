// Builds the hand closed around a bar, the open hand and the shoe (left side, the other one is mirrored).
import { mesh } from "./build-body.ts";
type V = [number, number, number];
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const cl = (x: number) => Math.min(1, Math.max(0, x));
const cap = (p: V, a: V, b: V, ra: number, rb: number) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], h = cl((w[0] * e[0] + w[1] * e[1] + w[2] * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2)); return Math.hypot(w[0] - e[0] * h, w[1] - e[1] * h, w[2] - e[2] * h) - ra - (rb - ra) * h; };
const box = (p: V, c: V, b: V, r: number) => { const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - b[i] + r); return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - r; };
const ell = (p: V, c: V, r: V) => { const q = [0, 1, 2].map(i => (p[i] - c[i]) / r[i]), k0 = Math.hypot(q[0], q[1], q[2]), k1 = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]); return k0 < 1e-6 ? -r[0] : k0 * (k0 - 1) / k1; };

// hand: x = bar axis (thumb towards -x), y = towards the fingers, z = palm side; origin at the wrist; bar at (0, .078, .031)
const fist = (p: V) => {
  let d = smin(box(p, [.000, .058, .002], [.041, .036, .0135], .0125), cap(p, [0, -.022, 0], [0, .030, .001], .0238, .024), .022);
  d = smin(d, ell(p, [-.024, .034, .012], [.018, .030, .015]), .012); d = smin(d, ell(p, [.026, .036, .010], [.014, .030, .013]), .012);
  [[-.0315, .0095, .004], [-.0105, .0100, .007], [.0105, .0098, .005], [.0305, .0086, 0]].forEach(([x, r, l]) => {
    const a: V = [x, .090, .001], b: V = [x, .108 + l, .024], c: V = [x * .96, .096 + l * .4, .0535], e: V = [x * .94, .068, .0565];
    d = smin(d, smin(smin(cap(p, a, b, r * 1.08, r), cap(p, b, c, r, r * .95), .004), cap(p, c, e, r * .95, r * .86), .004), .006); });
  const t = smin(cap(p, [-.034, .030, .012], [-.043, .058, .036], .0130, .0115), cap(p, [-.043, .058, .036], [-.026, .072, .0665], .0112, .0092), .005);
  return smin(d, t, .010);
};
// open hand: palm at z = .014
const palm = (p: V) => {
  let d = smin(box(p, [.000, .052, .001], [.041, .040, .0125], .0120), cap(p, [0, -.022, 0], [0, .030, .001], .0238, .024), .022);
  d = smin(d, ell(p, [-.024, .034, .006], [.018, .030, .013]), .012); d = smin(d, ell(p, [.026, .036, .005], [.014, .030, .011]), .012);
  [[-.0330, .0092, .060], [-.0110, .0097, .070], [.0110, .0095, .064], [.0320, .0083, .046]].forEach(([x, r, l]) => { d = smin(d, smin(cap(p, [x, .086, .001], [x * 1.12, .086 + l * .55, .004], r * 1.08, r), cap(p, [x * 1.12, .086 + l * .55, .004], [x * 1.18, .086 + l, .006], r, r * .84), .003), .006); });
  return smin(d, smin(cap(p, [-.032, .026, .006], [-.058, .056, .010], .0128, .0112), cap(p, [-.058, .056, .010], [-.071, .084, .011], .0110, .0090), .004), .012);
};
// shoe: origin at the ankle, z = front, ground at y = -.085
const F = -.085, shoeW = (z: number) => { const t = cl((z + .070) / .262); return .031 + .017 * Math.sin(Math.PI * (t * .95)) + .008 * Math.sin(Math.PI * cl((t - .35) / .65)); };
const shoe = (p: V) => {
  const z = Math.min(.192, Math.max(-.070, p[2])), t = (z + .070) / .262, cx = .010 * Math.sin(Math.PI * t) - .010 * cl((t - .75) / .25);
  const ends = Math.max(0, Math.abs(p[2] - .061) - .100), w = shoeW(z) * Math.sqrt(Math.max(.02, 1 - (ends / .034) ** 2)), top = F + .036 + .072 * (1 - cl((t - .22) / .50)) ** 1.6 + .020 * Math.sin(Math.PI * cl((t - .3) / .7)) * (1 - t);
  const side = Math.abs(p[0] - cx) - w, up = p[1] - top, long = Math.abs(p[2] - .061) - .133, sole = Math.max(smax(smax(side - .003, long - .003, .02), p[1] - (F + .024 + .008 * cl((t - .8) / .2)), .006), F - p[1]);
  const upper = Math.max(smax(smax(side, up, .055), long, .035), F - p[1]), col = smax(cap(p, [0, -.030, -.012], [0, .030, 0], .047, .041), p[1] - .022, .010);
  return Math.min(smin(upper, col, .035), sole);
};
// head: same frame as the resting body (x = its left, y = up, z = front); smooth like a shop-window mannequin: skull, jaw and chin, no face
const arc = (p: V, a: V, m: V, b: V, ra: number, rm: number, rb: number) => { let d = 1e3, q = a, r = ra; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t, c = [0, 1, 2].map(k => u * u * a[k] + 2 * u * t * (2 * m[k] - (a[k] + b[k]) / 2) + t * t * b[k]) as V, n = t < .5 ? ra + (rm - ra) * t * 2 : rm + (rb - rm) * (t * 2 - 1); d = Math.min(d, cap(p, q, c, r, n)); q = c; r = n; } return d; };
const ear = (p: V) => { const c: V = [.0785, 1.6660, -.0100], a = .32, x = p[0] - c[0], z = p[2] - c[2], q: V = [x * Math.cos(a) + z * Math.sin(a), p[1] - c[1], z * Math.cos(a) - x * Math.sin(a)], u: V = [q[0], q[1], q[2] + q[1] * .22]; return smax(smin(ell(u, [0, 0, 0], [.0070, .0300, .0175]), ell(u, [-.001, -.020, .003], [.0060, .0110, .0090]), .010), -ell(u, [.0075, .004, .002], [.0055, .0190, .0095]), .004); };
// the top of the body's neck, same shapes as in build-body.ts: the head repeats it a hair larger, then dives inside it, so that no seam shows
const up = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const nape = (p: V) => smax(smin(cap(p, [0, 1.46, -.042], [0, 1.632, -.020], .060, .050), arc(p, [.050, 1.630, -.018], [.040, 1.555, .008], [.014, 1.476, .020], .010, .017, .009), .020) + .0050 - .0056 * up(1.588, 1.604, p[1]), 1.560 - p[1], .004);
const headF = (p0: V) => { const p: V = [Math.sqrt(p0[0] ** 2 + 4e-6), p0[1], p0[2]]; let d = ell(p, [0, 1.722, -.016], [.0745, .0800, .0925]); d = smin(d, ell(p, [0, 1.688, -.048], [.0590, .0600, .0575]), .035); d = smin(d, ell(p, [0, 1.6620, .0215], [.0590, .0900, .0600]), .060);
  d = smin(d, arc(p, [.0500, 1.655, .000], [.0420, 1.616, .016], [.012, 1.6000, .036], .0130, .0140, .0160), .040); return smin(smin(d, nape(p), .012), ear(p), .012); };
const pack = (m: ReturnType<typeof mesh>, col: (p: V) => number) => {
  const n = m.pos.length, lo = [0, 1, 2].map(k => Math.min(...m.pos.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...m.pos.map(p => p[k])));
  const pos = new Uint16Array(n * 3), nrm = new Int8Array(n * 3), oc = new Uint8Array(n * 2);
  m.pos.forEach((p, i) => { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = Math.round((p[k] - lo[k]) / (hi[k] - lo[k]) * 65535); nrm[i * 3 + k] = Math.round(m.nrm[i][k] * 127); } oc[i * 2] = Math.round(m.ao[i] * 255); oc[i * 2 + 1] = Math.round(col(p) * 255); });
  return { n, lo, hi, parts: { pos, nrm, oc, idx: new Uint16Array(m.tri) } };
};
const skull = mesh(headF, [-.100, 1.540, -.140], [.100, 1.820, .125], .0028); skull.pos.forEach((p, i) => { skull.ao[i] += (1 - skull.ao[i]) * (1 - up(1.604, 1.640, p[1])) * (1 - up(-.010, .015, p[2])); });
const all = { fist: pack(mesh(fist, [-.075, -.060, -.045], [.065, .140, .095], .0036), () => 0), palm: pack(mesh(palm, [-.095, -.060, -.040], [.065, .180, .040], .0036), () => 0), shoe: pack(mesh(shoe, [-.085, F - .012, -.105], [.090, .050, .215], .0040), p => p[1] < F + .0225 + .008 * cl((p[2] - .13) / .06) ? 1 : 0), head: pack(skull, () => 0) };
const head: Record<string, unknown> = {}, chunks: Uint8Array[] = []; let off = 0;
for (const [k, g] of Object.entries(all)) { const at: Record<string, [number, number]> = {}; for (const [q, a] of Object.entries(g.parts)) { at[q] = [off, a.length]; const u = new Uint8Array(Math.ceil(a.byteLength / 4) * 4); u.set(new Uint8Array(a.buffer)); chunks.push(u); off += u.length; } head[k] = { nV: g.n, lo: g.lo, hi: g.hi, at }; }
const js = new TextEncoder().encode(JSON.stringify(head)), base = 4 + Math.ceil(js.length / 4) * 4, out = new Uint8Array(base + off).fill(32); new DataView(out.buffer).setUint32(0, base - 4, true); out.set(js, 4); let o = base; for (const c of chunks) { out.set(c, o); o += c.length; }
Deno.writeFileSync(new URL("../assets/parts.bin", import.meta.url), out); console.log(all.fist.n, all.palm.n, all.shoe.n, all.head.n, (out.length / 1024).toFixed(0) + " KB");
