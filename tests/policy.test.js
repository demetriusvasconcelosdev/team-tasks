import test from "node:test";
import assert from "node:assert/strict";
import { visibleTo, register } from "../src/domain/tasks.js";
test("enforce the listing policy", () => {
  const user = { login: "a", city: "Recife", role: "admin" };
  const item = register("1", { name: "Sample" }, user);
  assert.equal(item.owner, "a");
  assert.ok(visibleTo(user, { city: "Recife" })(item));
  assert.ok(!visibleTo({ login: "b" }, {})({ ...item, status: "closed" }));
});
