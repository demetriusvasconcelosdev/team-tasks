import { accounts } from "./src/application/accounts.js";
import { credentials } from "./src/infrastructure/credentials.js";
import { userStore } from "./src/infrastructure/users.js";
import express from "express";
import { randomUUID } from "node:crypto";
import { connect } from "./src/infrastructure/sqlite.js";
import { installSession, credentialsSchema } from "./src/http/session.js";
import { installRoutes } from "./src/http/routes.js";
import { catalog } from "./src/application/catalog.js";
export const app = express();
const { db, store } = connect(process.env.DB_FILE || "local.db");
app.use(express.json());
const identity = accounts(
  userStore(db),
  credentials(process.env.JWT_SECRET || randomUUID()),
);
if (process.env.ADMIN_LOGIN || process.env.ADMIN_PASSWORD) {
  const { login, password } = credentialsSchema.parse({
    login: process.env.ADMIN_LOGIN,
    password: process.env.ADMIN_PASSWORD,
  });
  await identity.provision(login, password);
}
installSession(app, identity);
installRoutes(app, catalog(store, randomUUID));
