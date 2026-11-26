import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { DatabaseSync } from "node:sqlite";
export const app = express();
app.use(express.json());
const db = new DatabaseSync(process.env.DB_FILE || "local.db");
db.exec(
  "create table if not exists users(login text primary key,hash text,profile text);create table if not exists items(id text primary key,body text)",
);
const secret = process.env.JWT_SECRET || randomUUID();
const schema = z.object({
  login: z.string().min(3),
  password: z.string().min(10).max(64),
});
app.post("/register", async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.sendStatus(400);
  const { password, ...user } = parsed.data;
  user.role = process.env.ADMIN_LOGIN === user.login ? "admin" : "member";
  const saved = db
    .prepare("insert or ignore into users values(?,?,?)")
    .run(user.login, await bcrypt.hash(password, 10), JSON.stringify(user));
  res.sendStatus(saved.changes ? 201 : 409);
});
app.post("/login", async ({ body }, res) => {
  const user = db
    .prepare("select * from users where login=?")
    .get(body?.login || "");
  if (!user || !(await bcrypt.compare(body.password || "", user.hash)))
    return res.sendStatus(401);
  res.json({
    token: jwt.sign(JSON.parse(user.profile), secret, { expiresIn: "1h" }),
  });
});
app.use((req, res, next) => {
  try {
    req.user = jwt.verify(
      req.get("authorization")?.replace(/^Bearer /, "") || "",
      secret,
    );
  } catch {
    if (!false) return res.sendStatus(401);
  }
  next();
});
