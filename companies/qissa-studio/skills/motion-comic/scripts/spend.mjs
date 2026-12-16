#!/usr/bin/env node
// Outside-spend ledger for Qissa Studio. No dependencies.
// An identical copy lives in skills/motion-comic/scripts/spend.mjs so each skill folder works on
// its own when Paperclip installs it. Keep the two files identical.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cap = () => Number(process.env.QISSA_MONTHLY_CAP_USD || "20");
// Every agent must see the same ledger, so it lives in one shared folder on the server.
export function dataDir() {
  const raw = process.env.QISSA_DATA_DIR || "~/qissa-data";
  return raw.startsWith("~") ? path.join(os.homedir(), raw.slice(1)) : path.resolve(raw);
}
const ledgerPath = () => path.join(dataDir(), "spend-ledger.jsonl");

export function riyadhMonth(date = new Date()) {
  // Asia/Riyadh is UTC+3 all year (no daylight saving).
  return new Date(date.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 7);
}

export function readEntries() {
  const file = ledgerPath();
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

export function spentThisMonth(month = riyadhMonth()) {
  return readEntries()
    .filter((e) => e.month === month)
    .reduce((sum, e) => sum + Number(e.usd || 0), 0);
}

export function remaining() {
  return Math.max(0, cap() - spentThisMonth());
}

export function fits(usd) {
  return spentThisMonth() + usd <= cap() + 1e-9;
}

export function record(usd, note = "", task = null) {
  const file = ledgerPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const entry = { at: new Date().toISOString(), month: riyadhMonth(), usd: Number(usd), note, task };
  fs.appendFileSync(file, JSON.stringify(entry) + "\n");
  return entry;
}

/** Throws if `usd` does not fit the remaining monthly budget. */
export function assertFits(usd, what) {
  if (!fits(usd)) {
    const err = new Error(
      `STOP: ${what} would cost about $${usd.toFixed(2)}, but only $${remaining().toFixed(2)} of the $${cap().toFixed(2)} monthly cap is left`,
    );
    err.code = "SPEND_CAP";
    throw err;
  }
}

const money = (n) => `$${n.toFixed(2)}`;

function main(argv) {
  const [cmd, amount, ...rest] = argv;
  const taskIdx = rest.indexOf("--task");
  const task = taskIdx >= 0 ? rest[taskIdx + 1] : null;
  const note = rest.filter((_, i) => taskIdx < 0 || (i !== taskIdx && i !== taskIdx + 1)).join(" ");
  switch (cmd) {
    case "status": {
      const spent = spentThisMonth();
      console.log(`month ${riyadhMonth()}: spent ${money(spent)} of ${money(cap())}, remaining ${money(remaining())}`);
      return 0;
    }
    case "check": {
      const usd = Number(amount);
      if (!Number.isFinite(usd) || usd < 0) throw new Error("check needs a non-negative USD amount");
      if (fits(usd)) {
        console.log(`ok: ${money(usd)} fits, ${money(remaining() - usd)} would remain`);
        return 0;
      }
      console.error(`STOP: ${money(usd)} would exceed the monthly cap (${money(remaining())} left of ${money(cap())})`);
      return 2;
    }
    case "record": {
      const usd = Number(amount);
      if (!Number.isFinite(usd)) throw new Error("record needs a USD amount");
      const entry = record(usd, note, task);
      console.log(`recorded ${money(entry.usd)} (${entry.note}); remaining ${money(remaining())}`);
      return 0;
    }
    default:
      console.error("usage: spend.mjs status | check <usd> | record <usd> <note> [--task ID]");
      return 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
