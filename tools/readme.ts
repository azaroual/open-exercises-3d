// Writes the number of exercises, the size of dist/ and the table of areas in both READMEs.  →  deno run -A tools/readme.ts   (run by deno task build)
import { EXERCISES } from "../src/catalog.ts";
const root = new URL("..", import.meta.url).pathname, size = (d: string): number => [...Deno.readDirSync(d)].reduce((s, f) => s + (f.isDirectory ? size(`${d}/${f.name}`) : Deno.statSync(`${d}/${f.name}`).size), 0), mb = Math.round(size(root + "dist") / 1e6);
const AREAS: Record<string, [string, string]> = { chest: ["Chest", "Pectoraux"], back: ["Back", "Dos"], shoulders: ["Shoulders", "Épaules"], arms: ["Arms", "Bras"], forearms: ["Forearms", "Avant-bras"], legs: ["Legs", "Jambes"], glutes: ["Glutes", "Fessiers"], calves: ["Calves", "Mollets"], core: ["Abs and core", "Abdos et gainage"], "full-body": ["Full body", "Corps entier"], neck: ["Neck", "Cou"], cardio: ["Cardio", "Cardio"], stretch: ["Stretches", "Étirements"], "warmup-upper": ["Warm-up, upper body", "Échauffement, haut du corps"], "warmup-lower": ["Warm-up, lower body", "Échauffement, bas du corps"] };
const n: Record<string, number> = {}; for (const e of EXERCISES) n[e.area] = (n[e.area] ?? 0) + 1;
for (const [i, file, head] of [[0, "README.md", "| Area | Exercises |"], [1, "README.fr.md", "| Zone | Exercices |"]] as const) {
  const table = [head, "|---|---|", ...Object.entries(n).sort((a, b) => b[1] - a[1]).map(([a, c]) => `| ${AREAS[a]?.[i] ?? a} | ${c} |`)].join("\n"), put = (t: string, tag: string, v: string) => t.replace(new RegExp(`<!--${tag}-->[\\s\\S]*?<!--/${tag}-->`), `<!--${tag}-->${v}<!--/${tag}-->`);
  let t = Deno.readTextFileSync(root + file); t = put(t, "n", String(EXERCISES.length)); t = put(t, "mb", String(mb)); t = put(t, "table", `\n${table}\n`); Deno.writeTextFileSync(root + file, t);
}
