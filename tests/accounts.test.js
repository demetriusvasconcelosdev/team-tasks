import test from "node:test";
import assert from "node:assert/strict";
import { accounts } from "../src/application/accounts.js";
test("registration assigns the default role and keeps passwords outside profiles", async () => {
  const rows = new Map();
  const users = {
    find: (key) => rows.get(key),
    add(profile, hash) {
      rows.set(profile.login, { profile, hash });
      return true;
    },
  };
  const credentials = {
    hash: async () => "hash",
    read: (token) => (token === "valid" ? "alice" : null),
  };
  const service = accounts(users, credentials);
  await service.register({
    login: "alice",
    password: "example only",
    role: "admin",
  });
  assert.deepEqual(service.identify("valid"), {
    login: "alice",
    role: "member",
  });
  assert.equal(service.identify("unknown"), null);
  rows.clear();
  assert.equal(service.identify("valid"), undefined);
});
