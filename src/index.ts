// Everything in one file: the player, the exercises and the <exercise-3d> tag.
import { createPlayer, type Player } from "./player.ts";
import { byId, EXERCISES } from "./catalog.ts";
export { createPlayer, Stage } from "./player.ts";
export { phase, poseAt, seconds } from "./timing.ts";
export { byId, EXERCISES };
export type * from "./types.ts";

/** <exercise-3d exercise="barbell-squat"></exercise-3d>, optional base="folder/of/the/bin/files/". */
if (typeof HTMLElement !== "undefined" && !customElements.get("exercise-3d")) customElements.define("exercise-3d", class extends HTMLElement {
  static observedAttributes = ["exercise"]; player?: Player; private wait?: Promise<void>;
  connectedCallback() {
    if (!getComputedStyle(this).height || getComputedStyle(this).display === "inline") { this.style.display = "block"; if (!this.style.height && !this.offsetHeight) this.style.height = "420px"; }
    const c = document.createElement("canvas"); c.style.cssText = "width:100%;height:100%;display:block"; this.replaceChildren(c); const e = byId(this.getAttribute("exercise") ?? "") ?? EXERCISES[0]; c.setAttribute("role", "img"); c.setAttribute("aria-label", e.en);
    this.wait = createPlayer(c, e, { base: this.getAttribute("base") ?? new URL(".", import.meta.url).href }).then(p => { if (!this.isConnected || !c.isConnected) return p.destroy(); this.player = p; const now = byId(this.getAttribute("exercise") ?? ""); if (now && now !== e) p.load(now); }); // the exercise may have changed while loading
  }
  attributeChangedCallback() { const e = byId(this.getAttribute("exercise") ?? ""); if (!e) return; this.querySelector("canvas")?.setAttribute("aria-label", e.en); this.player?.load(e); }
  disconnectedCallback() { this.player?.destroy(); this.player = undefined; void this.wait; }
});
