import { DatabaseSync } from "node:sqlite";
export function connect(file) {
  const db = new DatabaseSync(file);
  db.exec(
    "create table if not exists users(login text primary key,hash text,profile text);create table if not exists items(id text primary key,body text)",
  );

  return {
    db,
    store: {
      get(id) {
        const row = db.prepare("select body from items where id=?").get(id);
        return row ? JSON.parse(row.body) : undefined;
      },
      all() {
        return db
          .prepare("select body from items")
          .all()
          .map((row) => JSON.parse(row.body));
      },
      save(item) {
        db.prepare("insert or replace into items values(?,?)").run(
          item.id,
          JSON.stringify(item),
        );
        return item;
      },
      remove(id) {
        db.prepare("delete from items where id=?").run(id);
      },
    },
  };
}
