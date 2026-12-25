import { Stage } from "../src/player.ts"; import { EXERCISES } from "./chosen.ts"; import { phase } from "../src/timing.ts";
const get = (u: string) => fetch(u).then(r => r.arrayBuffer()), [b, p] = await Promise.all([get("body.bin"), get("parts.bin")]), c = document.createElement("canvas"); document.body.append(c);
(window as any).sheet = async (ids: string[], size: number, cols: number, views: [number, number][] | null) => {
  c.style.cssText = `width:${size}px;height:${size}px`; const st = (window as any).st ??= new Stage(c, b, p, { ratio: 1.5, keep: true }); st.size(); const out = document.createElement("canvas"), T = 3 * (views?.length ?? 2), W = T * size, H = size + 26, rows = Math.ceil(ids.length / cols); out.width = W * cols; out.height = H * rows; const x = out.getContext("2d")!; x.fillStyle = "#17181b"; x.fillRect(0, 0, out.width, out.height);
  ids.forEach((id, n) => { const e = EXERCISES.find(e => e.id === id)!, ox = n % cols * W, oy = Math.floor(n / cols) * H; x.fillStyle = "#fff"; x.font = "14px system-ui"; x.fillText(`${id}  —  ${e?.fr ?? "?"}`, ox + 8, oy + 18); if (!e) return; st.load(e); const az0 = st.az, el0 = st.el;
    const at = (d: number) => { if (e.tempo === "cycle" || e.tempo === "hold") return d * .5; let best = 0, m = 9; for (let i = 0; i < 200; i++) { const q = Math.abs(phase(e, i / 200 * .5).d - d); if (q < m - 1e-4) { m = q; best = i / 200 * .5; } } return best; };
    (views ?? [[az0 * 57.3, el0 * 57.3], [az0 * 57.3 + (az0 > .8 && az0 < 1.4 ? -60 : 62), 5]]).forEach(([a, l], v) => [0, .5, 1].forEach((d, k) => { st.az = a / 57.3; st.el = l / 57.3; st.pose(at(d)); st.render(); x.drawImage(c, ox + (v * 3 + k) * size, oy + 26, size, size); })); });
  return out.toDataURL("image/png");
};
(window as any).ready = true;
