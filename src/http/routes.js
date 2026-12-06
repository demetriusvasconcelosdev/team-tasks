import { z } from "zod";
const fields = z.object(
  Object.fromEntries(
    ["title", "description", "assignee"].map((k) => [
      k,
      z.string().trim().min(1),
    ]),
  ),
);
export function installRoutes(app, catalog) {
  const url = "/tasks";
  app.post(url, ({ user, body }, res) => {
    if (user.role !== "admin") return res.sendStatus(403);
    const parsed = fields.safeParse(body);
    if (!parsed.success) return res.sendStatus(400);
    res.status(201).json(catalog.create(user, parsed.data));
  });
  app.get(url, ({ user, query }, res) => {
    res.json(catalog.list(user, query));
  });
  app.use(url + "/:id", (req, res, next) => {
    req.item = catalog.get(req.params.id);
    if (!req.item) return res.sendStatus(404);
    next();
  });
  app.patch(url + "/:id", ({ user, item, body }, res) => {
    const result = catalog.change(user, item, body || {});
    if (result.error) return res.sendStatus(result.error);
    res.json(result.value);
  });
  app.delete(url + "/:id", ({ user, item }, res) => {
    if (user.role !== "admin") return res.sendStatus(403);
    catalog.remove(item.id);
    res.sendStatus(204);
  });
}
