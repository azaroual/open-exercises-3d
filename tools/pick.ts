// --only=chest works on src/exercises/chest.ts alone (faster, and not disturbed by unfinished files).
import type { Exercise } from "../src/types.ts";
export async function pick(): Promise<Exercise[]> { const o = Deno.args.find(a => a.startsWith("--only="))?.slice(7); return o ? Object.values(await import(`../src/exercises/${o}.ts`)).flat() as Exercise[] : (await import("../src/catalog.ts")).EXERCISES; }
