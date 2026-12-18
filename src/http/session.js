import { z } from "zod";
const schema = z.object({
  login: z.string().trim().min(3).max(80),
  password: z
    .string()
    .min(10)
    .max(64)
    .refine((value) => Buffer.byteLength(value) <= 72),
});

export const credentialsSchema = schema.pick({ login: true, password: true });
export function installSession(app, accounts) {
  app.post("/register", async ({ body }, res) => {
    const parsed = schema.safeParse(body);
    if (!parsed.success) return res.sendStatus(400);
    return res.sendStatus((await accounts.register(parsed.data)) ? 201 : 409);
  });
  app.post("/login", async ({ body }, res) => {
    const parsed = credentialsSchema.safeParse(body);
    if (!parsed.success) return res.sendStatus(401);
    const token = await accounts.signIn(
      parsed.data.login,
      parsed.data.password,
    );
    if (!token) return res.sendStatus(401);
    res.json({ token });
  });
  app.use((req, res, next) => {
    const token = /^Bearer (\S+)$/i.exec(req.get("authorization") || "")?.[1];
    req.user = token && accounts.identify(token);
    if (!req.user) return res.sendStatus(401);
    next();
  });
}
