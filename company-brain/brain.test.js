const test = require("node:test");
const assert = require("node:assert");
const { SEED, ask } = require("./brain.js");

test("answers from an approved entry", () => {
  const result = ask("How long is the warranty?", "support", SEED);
  assert.equal(result.kind, "answer");
  assert.equal(result.entry.id, "warranty");
});
test("does not reveal that a restricted entry exists", () => {
  assert.deepEqual(ask("When does the outdoor range launch?", "support", SEED), { kind: "unknown" });
  assert.deepEqual(ask("What discount can I offer?", "support", SEED), { kind: "unknown" });
});
test("shows the same entry to a cleared role", () => {
  assert.equal(ask("When does the outdoor range launch?", "leadership", SEED).entry.id, "roadmap");
});
test("hands off when the ask is above the approved limit", () => {
  assert.equal(ask("Can I offer 15% off?", "sales", SEED).kind, "handoff");
  assert.equal(ask("What discount can I offer?", "sales", SEED).kind, "answer");
  assert.equal(ask("Can I offer 5% off?", "sales", SEED).kind, "answer");
});
test("ignores entries that wait for approval", () => {
  const draft = { id: "x", topic: "Do we sell gift cards?", answer: "Yes", level: "everyone", pending: true };
  assert.equal(ask("Do we sell gift cards?", "support", [draft]).kind, "unknown");
  assert.equal(ask("Do we sell gift cards?", "support", [{ ...draft, pending: false }]).kind, "answer");
});
test("says it does not know", () => {
  assert.equal(ask("What is the capital of Peru?", "leadership", SEED).kind, "unknown");
});
