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
const fields = z.object(
  Object.fromEntries(
    ["title", "description", "assignee"].map((k) => [
      k,
      z.string().trim().min(1),
    ]),
  ),
);
const url = "/tasks";
function store(item) {
  db.prepare("insert or replace into items values(?,?)").run(
    item.id,
    JSON.stringify(item),
  );
  return item;
}
app.post(url, (req, res) => {
  const { user } = req;
  if (user.role !== "admin") return res.sendStatus(403);
  const data = fields.safeParse(req.body);
  if (!data.success) return res.sendStatus(400);
  res
    .status(201)
    .json(
      store({
        id: randomUUID(),
        ...data.data,
        owner: user.login,
        status: "open",
      }),
    );
});
app.get(url, (req, res) => {
  const { user, query } = req;

  let rows = db
    .prepare("select body from items")
    .all()
    .map((r) => JSON.parse(r.body));
  res.json(
    rows.filter(
      (item) => user.role === "admin" || item.assignee === user.login,
    ),
  );
});
app.use(url + "/:id", (req, res, next) => {
  const row = db
    .prepare("select body from items where id=?")
    .get(req.params.id);
  if (!row) return res.sendStatus(404);
  req.item = JSON.parse(row.body);
  next();
});
app.patch(url + "/:id", ({ user, item, body }, res) => {
  if (user.role !== "admin" && item.assignee !== user.login)
    return res.sendStatus(403);
  if (!["open", "doing", "done"].includes(body.status))
    return res.sendStatus(400);
  res.json(store({ ...item, status: body.status }));
});
app.delete(url + "/:id", ({ user, item }, res) => {
  if (user.role !== "admin") return res.sendStatus(403);
  db.prepare("delete from items where id=?").run(item.id);
  res.sendStatus(204);
});
