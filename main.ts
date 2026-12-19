import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { SENTENCE } from "./sentence.ts";

export type Validation = { ok: boolean; reason?: string };

export function validate(text: string): Validation {
  if (text.length < 1) return { ok: false, reason: "empty" };
  if (text.length > 199) return { ok: false, reason: "too long" };
  if (text !== text.trimEnd()) return { ok: false, reason: "trailing whitespace" };
  return { ok: true };
}

async function main(): Promise<void> {
  const target = resolve(process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt");
  if (SENTENCE.length < 1 || SENTENCE.length > 199 || SENTENCE !== SENTENCE.trimEnd()) {
    throw new Error("sentence must be 1-199 characters with no trailing whitespace");
  }
  const verdict = validate(SENTENCE);
  if (!verdict.ok) {
    console.error(`invalid sentence: ${verdict.reason}`);
    process.exit(1);
  }
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, SENTENCE, "utf8");
  console.log(`wrote ${target}`);
  console.log(`length: ${SENTENCE.length}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
