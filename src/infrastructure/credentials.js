import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
export function credentials(secret) {
  return {
    hash: (password) => bcrypt.hash(password, 12),
    matches: (password, hash) => bcrypt.compare(password, hash),
    issue: (login) =>
      jwt.sign({}, secret, {
        subject: login,
        expiresIn: "1h",
        algorithm: "HS256",
      }),
    read(token) {
      try {
        return jwt.verify(token, secret, { algorithms: ["HS256"] }).sub;
      } catch {
        return null;
      }
    },
  };
}
