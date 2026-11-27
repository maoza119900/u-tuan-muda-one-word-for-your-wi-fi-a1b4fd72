import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One Word for Your Wi-Fi — writes the single-word entry to entry.txt.
// Fixed literal, no randomness, no timestamps, no network.
const ENTRY = "Freelance";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Self-check: 1-20 characters, a single word, no whitespace or newline.
if (ENTRY.length < 1 || ENTRY.length > 20) {
  console.error(`entry length ${ENTRY.length} is outside the 1-20 gate`);
  process.exit(1);
}
if (ENTRY.trim() !== ENTRY || /\s/.test(ENTRY)) {
  console.error("entry must be a single word with no whitespace");
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
const outPath = join(outputDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read back and verify byte-for-byte: compare raw bytes, not strings,
// so a re-encoding that looks equal as text cannot pass silently.
const expectedBytes = Buffer.from(ENTRY, "utf8");
const actualBytes = readFileSync(outPath);
if (!actualBytes.equals(expectedBytes)) {
  console.error("read-back mismatch: entry.txt bytes do not match the entry");
  process.exit(1);
}
// Extra integrity checks on the written bytes: exact byte length,
// single line, and no trailing newline or other hidden bytes.
if (actualBytes.length !== ENTRY.length) {
  console.error(
    `read-back length mismatch: ${actualBytes.length} bytes, expected ${ENTRY.length}`
  );
  process.exit(1);
}
if (actualBytes.includes(0x0a) || actualBytes.includes(0x0d)) {
  console.error("read-back contains a newline byte");
  process.exit(1);
}

console.log(`wrote ${outPath} (${ENTRY.length} characters)`);
