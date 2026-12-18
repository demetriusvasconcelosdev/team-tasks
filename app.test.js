import test from "node:test";
import request from "supertest";
process.env.DB_FILE = ":memory:";
process.env.ADMIN_LOGIN = "owner";
process.env.ADMIN_PASSWORD = "demonstration";
const { app } = await import("./app.js");
test("create and list", async () => {
  const api = request(app),
    user = {
      login: "owner",
      password: "demonstration",
      address: "Street",
      city: "Rio",
      whatsapp: "123456789",
    };
  await api.post("/tasks").send({}).expect(401);

  await api.post("/register").send(user).expect(409);
  await api
    .post("/login")
    .send({ ...user, password: "wrong-password" })
    .expect(401);
  await api
    .post("/login")
    .send({ login: {}, password: "demonstration" })
    .expect(401);

  const token = (await api.post("/login").send(user).expect(200)).body.token;
  await api
    .post("/tasks")
    .set("Authorization", "Bearer " + token)
    .send({ title: "sample", description: "sample", assignee: "sample" })
    .expect(201);
  await api
    .get("/tasks?city=Rio")
    .set("Authorization", "Bearer " + token)
    .expect(200);
});
