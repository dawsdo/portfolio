import { test } from "node:test";
import assert from "node:assert/strict";
import { nudgeMenu, onNudgeMenu, onOpenMenu, openMenu } from "./menu.ts";

// menu.ts talks over window events; in Node a bare EventTarget stands in for window.
globalThis.window = new EventTarget();

test("openMenu carries how the menu was opened (it decides where focus lands)", () => {
  const seen = [];
  const off = onOpenMenu((fromKeyboard) => seen.push(fromKeyboard));
  openMenu(true);
  openMenu(false);
  off();
  openMenu(true); // unsubscribed: not heard
  assert.deepEqual(seen, [true, false]);
});

test("an open event without a true detail counts as a click, not the keyboard", () => {
  const seen = [];
  const off = onOpenMenu((fromKeyboard) => seen.push(fromKeyboard));
  window.dispatchEvent(new Event("menu:open"));
  window.dispatchEvent(new CustomEvent("menu:open", { detail: "yes" }));
  off();
  assert.deepEqual(seen, [false, false]);
});

test("nudges reach listeners until they unsubscribe", () => {
  let nudges = 0;
  const off = onNudgeMenu(() => nudges++);
  nudgeMenu();
  nudgeMenu();
  off();
  nudgeMenu();
  assert.equal(nudges, 2);
});
