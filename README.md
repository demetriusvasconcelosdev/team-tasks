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

<!-- fluxo -->
## Tarefas da equipe

Entre com o administrador, atribua a revisão a um membro e avance o estado de `open` para `doing`.

### Regras de negócio

- Apenas o administrador cria ou remove tarefas. A criação exige título, descrição e responsável.
- Cada membro vê as tarefas atribuídas a ele. O administrador vê todas.
- O responsável ou administrador pode alternar entre `open`, `doing` e `done`.

### Fluxo HTTP verificado

| Etapa | Ação | Requisição | HTTP |
| ---: | --- | --- | ---: |
| 1 | Iniciar sessão | `POST /login` | 200 |
| 2 | Criar registro | `POST /tasks` | 201 |
| 3 | Listar registros | `GET /tasks` | 200 |
| 4 | Atualizar situação | `PATCH /tasks/{id}` | 200 |

### Swagger e exemplos

O [contrato OpenAPI](docs/fluxo/openapi.json) reúne as operações do exemplo e as respostas da execução local em `http://127.0.0.1:3333`. Use credenciais de teste próprias e os valores de sessão devolvidos pela sua instância.

<details>
<summary>Abrir o contrato no Swagger UI local</summary>

Na raiz do repositório, execute o comando abaixo e abra [o Swagger UI](http://127.0.0.1:8091). O contêiner serve a documentação. Inicie a aplicação separadamente para consultar as rotas. As chamadas pelo navegador dependem das permissões de origem da API.

```sh
docker run --rm -p 127.0.0.1:8091:8080 \
  -v "$PWD/docs/fluxo:/exemplos:ro" \
  -e SWAGGER_JSON=/exemplos/openapi.json swaggerapi/swagger-ui
```

</details>

**1. Swagger UI com as operações de tarefas da equipe**

![Swagger UI com as operações de tarefas da equipe](docs/fluxo/1.png)

**2. Criar registro no Swagger UI**

![Criar registro no Swagger UI](docs/fluxo/2.png)
<!-- /fluxo -->
