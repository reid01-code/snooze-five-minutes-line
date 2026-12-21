import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE: string =
  "Please, five more minutes: I was just promoted to CEO in my dream and I cannot resign before the stock options vest.";
const MAX: number = 160;

type Check = { name: string; ok: boolean };

function runChecks(line: string): void {
  const lower = line.toLowerCase();
  const words = line.split(" ");
  const checks: Check[] = [
    { name: "non-empty", ok: line.length > 0 },
    { name: `within ${MAX} chars`, ok: line.length <= MAX },
    { name: "single line", ok: !/[\r\n]/.test(line) },
    { name: "printable ASCII only", ok: /^[\x20-\x7e]+$/.test(line) },
    { name: "trimmed", ok: line === line.trim() },
    { name: "no double space", ok: !line.includes("  ") },
    { name: "one sentence ending in a period", ok: line.endsWith(".") && line.indexOf(".") === line.length - 1 },
    { name: "no links or handles", ok: !/(https?:|www\.|@)/.test(line) },
  ];

  for (const topic of ["five more minutes", "dream", "ceo", "stock options"]) {
    checks.push({ name: `mentions ${topic}`, ok: lower.includes(topic) });
  }
  for (const stock of ["just five more minutes please", "as an ai", "lorem ipsum"]) {
    checks.push({ name: `avoids stock phrase ${stock}`, ok: !lower.includes(stock) });
  }

  // Structure: plea first, then the dream promotion, then the vesting deadline.
  const pleaAt = line.indexOf("five more minutes");
  const promotedAt = line.indexOf("promoted to CEO");
  const resignAt = line.indexOf("cannot resign");
  const vestAt = line.indexOf("stock options vest");
  checks.push({ name: "opens with the plea", ok: line.startsWith("Please, five more minutes:") });
  checks.push({ name: "promotion before resignation worry", ok: promotedAt > pleaAt && resignAt > promotedAt });
  checks.push({ name: "vesting is the final beat", ok: vestAt > resignAt && line.endsWith("vest.") });
  checks.push({ name: "exactly one colon", ok: line.split(":").length === 2 });
  checks.push({ name: "exactly one comma", ok: line.split(",").length === 2 });
  checks.push({ name: "substantial word count", ok: words.length >= 18 && words.length <= 28 });
  checks.push({ name: "CEO stays capitalised", ok: line.includes(" CEO ") && !line.includes(" ceo ") });
  checks.push({ name: "the dream job is framed as just granted", ok: line.includes("just promoted to CEO in my dream") });
  checks.push({ name: "no exclamation or question marks", ok: !/[!?]/.test(line) });
  checks.push({ name: "opens with the five-minute plea", ok: line.startsWith("Please, five more minutes:") });
  checks.push({ name: "closes on the unvested options", ok: line.endsWith("stock options vest.") });

  const failed = checks.filter((c) => !c.ok).map((c) => c.name);
  if (failed.length > 0) {
    throw new Error(`invalid entry, failed checks: ${failed.join("; ")}`);
  }
}

runChecks(LINE);

const outDir: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir === undefined || outDir === "") {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}
mkdirSync(outDir, { recursive: true });

const payload: string = `${LINE}\n`;
const target = join(outDir, "entry.txt");
writeFileSync(target, payload, "utf8");

const back = readFileSync(target, "utf8");
if (back !== payload) throw new Error("entry.txt round-trip mismatch");
if ((back.match(/\n/g) ?? []).length !== 1) throw new Error("exactly one newline required");
if (back.slice(0, -1) !== LINE) throw new Error("entry.txt must contain exactly the line");

process.stdout.write(payload);
