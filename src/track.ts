import * as THREE from "three";
import type { Rig } from "./body.ts";
import type { Exercise } from "./types.ts";
import { loadOf } from "./props.ts";
import { poseAt } from "./timing.ts";

const N = 60, DEG = 57.3;
/** Solves the body at any moment `t` (0…1) of an exercise.
 *  A closed hand can hold a bar with the thumb on either side, and the most comfortable side may change during a long movement: the hand would then turn over between two images.
 *  When that happens, one continuous sequence is chosen for the whole cycle. */
export function follow(rig: Rig, ex: Exercise) {
  const load = loadOf(ex), at = (t: number) => { const s = poseAt(ex, t); rig.solve(s.pose, load); return s; }, turn = (a: THREE.Quaternion, b: THREE.Quaternion) => a.angleTo(b) * DEG;
  rig.prefer = null; rig.way = 0; let table: (THREE.Quaternion[] | null)[] = [null, null];
  if (ex.tempo !== "hold") {
    const auto = [0, 1].map(() => [] as THREE.Quaternion[]); for (let i = 0; i <= N; i++) { at(i / N); rig.hands.forEach((h, k) => auto[k].push(h.q.clone())); }
    const jerky = auto.map(l => l.some((q, i) => i > 0 && turn(q, l[i - 1]) > 75));
    if (jerky[0] || jerky[1]) {
      const q = [0, 1].map(() => [[], []] as THREE.Quaternion[][]), c = [0, 1].map(() => [[], []] as number[][]);
      [1, -1].forEach((w, j) => { rig.way = w; for (let i = 0; i < N; i++) { rig.cost = [0, 0]; at(i / N); rig.hands.forEach((h, k) => { q[k][j].push(h.q.clone()); c[k][j].push(rig.cost[k]); }); } }); rig.way = 0;
      table = [0, 1].map(k => { if (!jerky[k]) return null; let best = Infinity, path: number[] = []; // cheapest closed sequence: discomfort + 40 × the rotation between two images beyond 30°
        for (const s of [0, 1]) { let cost = [0, 1].map(j => j === s ? c[k][j][0] : Infinity); const from: number[][] = [];
          const step = (i: number, a: number, b: number) => 40 * Math.max(0, turn(q[k][a][(i - 1 + N) % N], q[k][b][i % N]) - 30);
          for (let i = 1; i < N; i++) { const f = [0, 0], n = [0, 1].map(b => { const v = [0, 1].map(a => cost[a] + step(i, a, b)); f[b] = v[1] < v[0] ? 1 : 0; return v[f[b]] + c[k][b][i]; }); from.push(f); cost = n; }
          for (const e of [0, 1]) { const total = cost[e] + step(N, e, s); if (total < best) { best = total; path = [e]; for (let i = N - 2; i >= 0; i--) path.unshift(from[i][path[0]]); } } }
        return path.map((j, i) => q[k][j][i]); });
    }
  }
  return (t: number) => { const i = Math.round((t % 1 + 1) % 1 * N) % N; rig.prefer = table[0] || table[1] ? table.map(l => l ? l[i] : null) : null; return at(t); };
}
