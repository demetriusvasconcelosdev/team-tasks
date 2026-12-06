export function visibleTo(user, query) {
  return (item) => user.role === "admin" || item.assignee === user.login;
}
export function register(id, fields, user) {
  return { id, ...fields, owner: user.login, status: "open" };
}
export function transition(user, previous, body = {}) {
  const item = { ...previous };
  if (user.role !== "admin" && item.assignee !== user.login)
    return { error: 403 };
  if (!["open", "doing", "done"].includes(body.status)) return { error: 400 };
  return { value: { ...item, status: body.status } };
}
