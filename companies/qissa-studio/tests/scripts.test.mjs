// Run with: node --test companies/qissa-studio/tests/scripts.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const spendA = path.join(here, "../skills/spend-guard/scripts/spend.mjs");
const spendB = path.join(here, "../skills/motion-comic/scripts/spend.mjs");

test("the two spend.mjs copies are identical", () => {
  assert.equal(fs.readFileSync(spendA, "utf8"), fs.readFileSync(spendB, "utf8"));
});

test("spend guard stops at the monthly cap", async () => {
  process.env.QISSA_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "qissa-"));
  process.env.QISSA_MONTHLY_CAP_USD = "2";
  const spend = await import(spendA);
  assert.equal(spend.fits(1.5), true);
  spend.record(1.5, "test");
  assert.equal(spend.fits(0.5), true);
  assert.equal(spend.fits(0.6), false);
  assert.throws(() => spend.assertFits(1, "clip"), /STOP/);
});

test("captions are right-to-left and timed per shot", async () => {
  const { buildAss } = await import(path.join(here, "../skills/motion-comic/scripts/produce.mjs"));
  const ass = buildAss(
    { title: "الحلقة ١", shots: [{ id: "s01", line: "مرحبا." }, { id: "s02", caption: "سطر\nثان" }] },
    [3, 4.5],
    "Noto Naskh Arabic",
  );
  assert.match(ass, /Dialogue: 0,0:00:00.05,0:00:02.95,Cap,,0,0,0,,‏مرحبا.‏/);
  assert.match(ass, /0:00:03.05,0:00:07.45,Cap,,0,0,0,,‏سطر‏\\N‏ثان‏/);
  assert.match(ass, /Title,,0,0,0,,‏الحلقة ١‏/);
});
