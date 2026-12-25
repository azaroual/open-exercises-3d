import { byId } from "../src/catalog.ts"; import { Stage } from "../src/player.ts"; import { seconds } from "../src/timing.ts";
const get = (u: string) => fetch(u).then(r => r.arrayBuffer()), [b, p] = await Promise.all([get("body.bin"), get("parts.bin")]), c = document.createElement("canvas"); document.body.append(c); let st: Stage;
/** One big exercise turning on itself, the others in a grid of two rows on its right. Every movement loops. */
(window as any).gif = async (ids: string[], size: number, n: number, time: number) => {
  const half = size / 2, cols = Math.ceil((ids.length - 1) / 2), tiles: ImageBitmap[][] = [], out = document.createElement("canvas"), x = out.getContext("2d")!; out.width = size + cols * half; out.height = size;
  for (const [k, id] of ids.entries()) { const e = byId(id); if (!e) throw new Error("unknown exercise " + id); const s = k ? half : size; c.style.cssText = `width:${s}px;height:${s}px`; st ??= new Stage(c, b, p, { ratio: 2, keep: true }); st.size(); st.load(e); const az = st.az, reps = Math.max(1, Math.round(time / seconds(e))), l: ImageBitmap[] = [];
    for (let i = 0; i < n; i++) { if (!k) st.az = az + i / n * 2 * Math.PI; st.pose(i / n * reps % 1); st.render(); l.push(await createImageBitmap(c)); } tiles.push(l); }
  x.imageSmoothingQuality = "high"; return Array.from({ length: n }, (_, i) => { x.fillStyle = "#17191d"; x.fillRect(0, 0, out.width, out.height); tiles.forEach((l, k) => k ? x.drawImage(l[i], size + Math.floor((k - 1) / 2) * half, (k - 1) % 2 * half, half, half) : x.drawImage(l[i], 0, 0, size, size)); return out.toDataURL("image/png"); });
};
(window as any).ready = true;
