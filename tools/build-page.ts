import { Stage } from "../src/player.ts"; import { EXERCISES } from "../src/catalog.ts"; import { phase } from "../src/timing.ts";
const get = (u: string) => fetch(u).then(r => r.arrayBuffer()), [b, p] = await Promise.all([get("body.bin"), get("parts.bin")]), c = document.createElement("canvas"); document.body.append(c); let st: Stage | null = null;
(window as any).thumb = (id: string, size: number) => {
  const e = EXERCISES.find(e => e.id === id)!; if (!st) { c.style.cssText = `width:${size}px;height:${size}px`; st = new Stage(c, b, p, { ratio: 2, keep: true }); st.floor.visible = false; st.size(); }
  st.load(e); const want = e.tempo === "hold" ? 1 : .8; let t = .25, m = 9; if (e.tempo !== "cycle" && e.tempo !== "hold") for (let i = 0; i < 200; i++) { const q = Math.abs(phase(e, i / 400).d - want); if (q < m - 1e-4) { m = q; t = i / 400; } } st.zoom = 1.06; st.pose(t); st.render();
  const o = document.createElement("canvas"); o.width = o.height = size; const x = o.getContext("2d")!; x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, size, size); return o.toDataURL("image/webp", .8);
};
(window as any).ready = true;
