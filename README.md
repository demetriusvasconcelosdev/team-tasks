# Gerenciador de tarefas

Assign team work and track task progress through authenticated endpoints.

## Run locally

With Node 24.18+ run `npm install`, `npm test` and `npm start`. See app.test.js for the JSON registration, login and creation flow on port 3333.

Local SQLite prototype. PATCH /tasks/:id with status open, doing or done. The team directory and hosted deployment are pending. Set ADMIN_LOGIN before registering the first local administrator. Do not expose this development registration flow publicly.

## Project structure

The tasks domain defines visibility and ownership. The catalog receives storage and identity generation from app.js. SQLite and HTTP details stay in separate adapters.

## Verification

Run `npm test` for domain and endpoint checks.
