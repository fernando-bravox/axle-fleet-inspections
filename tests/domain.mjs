import test from "node:test";
import assert from "node:assert/strict";
import { seed, apply } from "../projects/domain.js";
import { run } from "../app/store.js";
const command = {
  ...{ type: "inspect", id: 0, checks: [true, false, true] },
  version: 0,
};
test("Apply a valid change without mutating the original", () => {
  const state = seed("oak");
  const next = apply(state, command);
  assert.equal(next.units[0].history[0].result, "Hold");
  assert.equal(state.version, 0);
  assert.equal(next.version, 1);
});
test("Reject invalid input", () =>
  assert.throws(() => apply(seed("oak"), { ...command, checks: [] })));
test("Serialize competing updates and isolate schools", async () => {
  const id = crypto.randomUUID();
  const outcomes = await Promise.allSettled([
    run(id, "oak", command),
    run(id, "oak", command),
  ]);
  assert.equal(outcomes.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal((await run(id, "bay")).version, 0);
  const db = await globalThis.portfolioDB;
  await (db.close ? db.close() : db.end());
});
test("Additional workflow and state changes", () => {
  const state = seed("oak");
  const n = apply(state, { type: "register", label: "EC-14", version: 0 });
  assert.equal(n.units.length, 5);
  assert.throws(() =>
    apply(n, { type: "register", label: "ec-14", version: 1 }),
  );
});
