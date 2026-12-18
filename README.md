# Gerenciador de tarefas

Assign team work and track task progress through authenticated endpoints.

## Run locally

With Node 24.18+ run `npm install`, `npm test` and `npm start`. See app.test.js for the JSON registration, login and creation flow on port 3333.

Local SQLite prototype. PATCH /tasks/:id with status open, doing or done. The team directory and hosted deployment are pending. To provision the first administrator at startup, supply both ADMIN_LOGIN and ADMIN_PASSWORD through the environment. Use 10–64 characters within 72 UTF-8 bytes. Remove both settings after the first launch. The public registration endpoint only creates regular accounts.

Log in via POST /login and send the returned token as `Authorization: Bearer <token>`. Sessions expire after one hour. A restart invalidates tokens unless JWT_SECRET is configured outside the repository.

## Project structure

The tasks domain defines visibility and ownership. The catalog receives storage and identity generation from app.js. SQLite and HTTP details stay in separate adapters. The account service accepts a user store and credential adapter.

## Verification

Run `npm test` for domain and endpoint checks.
