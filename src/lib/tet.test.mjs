import { test } from "node:test";
import assert from "node:assert/strict";
import { inTetSeason } from "./tet.ts";
import { TET_DATES } from "../data/profile.ts";

// Vietnam is UTC+7: 17:00 UTC is already the next day there.
const at = (iso) => inTetSeason(new Date(iso), TET_DATES);

test("season runs 7 days before to 14 days after Tết, Vietnam time", () => {
  // Tết 2027 is Feb 6 → season Jan 30 … Feb 20 (Vietnam dates).
  assert.equal(at("2027-01-29T16:59:59Z"), false); // Jan 29, 23:59:59 in Vietnam
  assert.equal(at("2027-01-29T17:00:00Z"), true); // Jan 30, 00:00 in Vietnam
  assert.equal(at("2027-02-06T12:00:00Z"), true);
  assert.equal(at("2027-02-20T16:59:59Z"), true); // Feb 20, 23:59:59 in Vietnam
  assert.equal(at("2027-02-20T17:00:00Z"), false); // Feb 21 in Vietnam
});

test("uses the hand-checked date, not Chinese New Year (2030)", () => {
  // Tết 2030 is Feb 2 (CNY is Feb 3), so the season starts Jan 26, not Jan 27.
  assert.equal(at("2030-01-25T17:00:00Z"), true);
  assert.equal(at("2030-02-16T17:00:00Z"), false);
});

test("nothing seasonal outside the window", () => {
  assert.equal(at("2026-12-09T12:00:00Z"), false);
  assert.equal(at("2027-07-01T12:00:00Z"), false);
});
