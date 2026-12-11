// Entry for the make.fun bounty
// "The Funniest One-Line Thing Your Laptop Said Before Dying"
// Writes one line (1-120 characters) to /output/entry.txt.
// Node 22+ (type stripping). No dependencies, no network, no secrets.

import { mkdirSync, writeFileSync, chmodSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// The line: a laptop's obituary for itself, cut off mid-word by its own death.
const LINE =
  "If anyone asks, I died doing what I loved: pretending 1% would last anoth\u2014";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 120 characters,
// not only whitespace.
const MIN_LENGTH = 1;
const MAX_LENGTH = 120;

// One source of truth for where the entry goes. The grader runs with CWD /,
// so this must be an absolute path, never a relative one.
function resolveOutputPath(): string {
  return resolve("/output", "entry.txt");
}

function validateLine(line: string): void {
  // Length gate: 1-120 characters (UTF-16 code units, as the gate counts).
  if (line.length < MIN_LENGTH || line.length > MAX_LENGTH) {
    throw new Error(
      `entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${line.length}`,
    );
  }
  // Not only whitespace.
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // UTF-8 round-trip: the bytes we write must decode back to the same text.
  const encoded = new TextEncoder().encode(line);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
  if (decoded !== line) {
    throw new Error("entry is not valid UTF-8 text");
  }
}

function writeEntry(line: string, outputPath: string): void {
  validateLine(line);
  // The grader runs with CWD /, so a relative path would land in the wrong
  // place. Refuse anything that is not absolute.
  if (!resolve(outputPath).startsWith("/")) {
    throw new Error(`output path must be absolute, got ${outputPath}`);
  }
  // Create /output if needed (recursive mkdir is a no-op when it exists).
  // Never chmod /output itself: it is a root-owned mount and chmod fails EPERM.
  mkdirSync(dirname(outputPath), { recursive: true });
  // No trailing newline: the gate counts characters, and the line is the entry.
  writeFileSync(outputPath, line, "utf8");
  // Explicit mode on the FILE only, so the grader can read it as another user.
  chmodSync(outputPath, 0o644);
  // Read back and confirm the file holds exactly the validated line.
  const written = readFileSync(outputPath, "utf8");
  if (written !== line) {
    throw new Error("written entry does not match the validated line");
  }
}

writeEntry(LINE, resolveOutputPath());
