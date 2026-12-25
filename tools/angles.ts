// Elbow and knee range of each exercise, to spot half-finished presses or pulls.  →  deno run -A tools/angles.ts 'press|row'
import { readHead, Rig } from "../src/body.ts"; import { EXERCISES } from "../src/catalog.ts"; import { poseAt } from "../src/timing.ts"; import { loadOf } from "../src/props.ts";
const rig = new Rig(readHead(Deno.readFileSync(new URL("../assets/body.bin", import.meta.url)).buffer as ArrayBuffer).head), re = new RegExp(Deno.args[0] ?? ".");
for (const e of EXERCISES) {
  if (!re.test(e.id)) continue; const r: Record<string, [number, number]> = { elbowL: [999, 0], kneeL: [999, 0] };
  for (let i = 0; i < 40; i++) { rig.solve(poseAt(e, i / 40).pose, loadOf(e)); for (const k in r) r[k] = [Math.min(r[k][0], rig.angles[k]), Math.max(r[k][1], rig.angles[k])]; }
  console.log(e.id.padEnd(36), ...Object.entries(r).map(([k, v]) => `${k.slice(0, -1)} ${v.map(Math.round).join("–")}`.padEnd(16)));
}
