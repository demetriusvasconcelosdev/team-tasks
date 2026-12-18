export function accounts(users, credentials) {
  async function create(profile, password) {
    return users.add(profile, await credentials.hash(password));
  }
  return {
    register({ password, ...profile }) {
      return create({ ...profile, role: "member" }, password);
    },
    async provision(login, password) {
      const current = users.find(login);
      if (current) {
        if (current.profile.role !== "admin")
          throw new Error("Administrator login already in use");
        return;
      }
      if (!(await create({ login, role: "admin" }, password)))
        throw new Error("Could not provision administrator");
    },

    async signIn(login, password) {
      const user = users.find(login);
      if (!user || !(await credentials.matches(password, user.hash)))
        return null;
      return credentials.issue(user.profile.login);
    },
    identify(token) {
      const login = credentials.read(token);
      return typeof login === "string" ? users.find(login)?.profile : null;
    },
  };
}
