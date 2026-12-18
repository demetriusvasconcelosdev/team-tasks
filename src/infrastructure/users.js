export function userStore(db) {
  const insert = db.prepare(
    "insert or ignore into users(login, hash, profile) values (?,?,?)",
  );
  const select = db.prepare("select hash, profile from users where login = ?");
  return {
    add(profile, hash) {
      return (
        insert.run(profile.login, hash, JSON.stringify(profile)).changes === 1
      );
    },
    find(login) {
      const row = select.get(login);
      return row && { hash: row.hash, profile: JSON.parse(row.profile) };
    },
  };
}
