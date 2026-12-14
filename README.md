# Amigo Secreto 🎁

Sorteio de amigo secreto online, com visual preto, vinho e dourado e um dado 3D na hora da revelação.

- O **organizador** cria o evento (sem cadastro), adiciona os participantes e faz o sorteio. Depois, envia a cada pessoa o próprio link, que pode copiar ou mandar pelo WhatsApp.
- Cada **participante** abre o seu link, rola o dado e descobre quem tirou.
- O organizador vê **quem já revelou**, mas **nunca vê os pares**.

## Rodando no seu computador

Requisito: **Node.js 20 ou superior**. Não precisa de Docker nem de banco instalado (o projeto usa SQLite, um arquivo local).

```bash
cp backend/.env.example backend/.env   # no Windows: copy backend\.env.example backend\.env
npm run setup                          # instala tudo e cria o banco
npm run dev                            # API (3333) + site (5173)
```

Depois, abra http://localhost:5173.

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe a API e o site em modo desenvolvimento |
| `npm test` | Roda os testes do backend (sorteio, controle de acesso e revelação) |
| `npm run build` | Compila o frontend para produção |
| `npm start` | Modo produção: aplica as migrações e sobe um único servidor (API + site) |

## Como funciona a segurança

- **Sorteio no servidor.** É um desarranjo aleatório uniforme: um embaralhamento Fisher–Yates com `crypto.randomInt`, repetido até ninguém tirar a si mesmo. Cada pessoa é sorteada exatamente uma vez, e o banco reforça isso com uma restrição `UNIQUE`.
- **Sorteio único.** O evento passa de `OPEN` para `DRAWN` numa transação com atualização condicional. Testes com 5 sorteios simultâneos confirmam que só um é aceito. Depois disso, a lista de participantes fica travada.
- **Tokens.** São 256 bits gerados com `crypto.randomBytes`. No banco fica **apenas o hash SHA-256**. O token original só aparece na resposta que cria o link.
- **Organizador sem login.** Ele é identificado pelo *link de administração*. O token vai depois do `#`, então nunca é enviado em requisições nem fica em logs. Conhecer o ID do evento não dá acesso a nada.
- **Revelação idempotente.** O par é fixado no sorteio. Recarregar a página, clicar duas vezes ou perder a conexão sempre mostra o mesmo nome.
- **Proteções do servidor:** Helmet (CSP e `Referrer-Policy: no-referrer`), CORS, limite de requisições, validação com Zod, erros centralizados e `Cache-Control: no-store` nos resultados.
- **Links perdidos.** O organizador pode gerar um novo link para um participante. O link antigo deixa de funcionar e o resultado continua o mesmo.

## API

As rotas marcadas como *organizador* exigem `Authorization: Bearer <adminToken>`.

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/api/health` | público | Verifica se a API está no ar |
| POST | `/api/events` | público | Cria evento `{ name, description? }` e devolve `{ event, adminToken, adminUrl }` |
| GET | `/api/events/:id` | organizador | Dados do evento |
| PUT | `/api/events/:id` | organizador | Altera `{ name?, description? }` |
| DELETE | `/api/events/:id` | organizador | Exclui o evento |
| GET | `/api/events/:id/participants` | organizador | Lista os participantes com `revealed` (sem os pares) |
| POST | `/api/events/:id/participants` | organizador | Adiciona `{ name, phone? }` (só antes do sorteio) |
| DELETE | `/api/events/:id/participants/:pid` | organizador | Remove um participante (só antes do sorteio) |
| POST | `/api/events/:id/draw` | organizador | Faz o sorteio (uma vez) e devolve os links `[{ participantId, name, phone, url }]` |
| GET | `/api/events/:id/status` | organizador | `{ status, drawDate, total, revealed }` |
| POST | `/api/events/:id/participants/:pid/link` | organizador | Gera um novo link (invalida o anterior) |
| GET | `/api/sorteio/:token` | participante | Dados da página. Inclui `secretFriend` só se a pessoa já revelou |
| POST | `/api/sorteio/:token/reveal` | participante | Revela o amigo secreto (sempre o mesmo resultado) |

Formato dos erros: `{ "error": { "code", "message", "details?" } }`.

## Deploy gratuito (Render + Turso)

Em produção, o backend também serve o site: é **um único serviço**. O banco fica no **Turso** (SQLite na nuvem, plano gratuito), porque o disco do Render free é apagado quando o app dorme.

### 1. Banco no Turso
1. Crie a conta em https://turso.tech (dá para entrar com o GitHub).
2. Crie um banco, por exemplo `amigo-secreto`.
3. Copie a **URL do banco** (`libsql://amigo-secreto-<usuario>.turso.io`).
4. Gere e copie um **token** do banco (*Create Token*).

### 2. App no Render
1. Crie a conta em https://render.com (dá para entrar com o GitHub).
2. Clique em **New → Blueprint** e escolha este repositório. O arquivo `render.yaml` já configura o build, o start e o plano free.
3. Quando o Render pedir, preencha:
   - `DATABASE_URL` com a URL `libsql://...` do Turso
   - `DATABASE_AUTH_TOKEN` com o token do Turso
4. Clique em **Apply** e aguarde o deploy. As tabelas são criadas automaticamente na primeira inicialização (`backend/scripts/migrate.js`).
5. Abra `https://<seu-app>.onrender.com/api/health`. A resposta deve ser `{"status":"ok"}`.

A cada `git push`, o Render publica a nova versão sozinho.

> No plano free, o Render "dorme" depois de 15 minutos sem acesso. O primeiro acesso depois disso leva cerca de 1 minuto para carregar. Os dados não se perdem, porque ficam no Turso.

### Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | Arquivo SQLite local ou `libsql://...` do Turso |
| `DATABASE_AUTH_TOKEN` | *(vazio)* | Token do Turso (só em produção) |
| `PORT` | `3333` | Porta do servidor |
| `NODE_ENV` | `development` | `production` em produção |
| `PUBLIC_APP_URL` | *(vazio)* | Domínio usado nos links. Vazio = domínio da própria requisição |
| `CORS_ORIGIN` | `http://localhost:5173` | Origens liberadas (só é necessário se o site e a API estiverem em domínios diferentes) |
| `TRUST_PROXY` | `0` | Use `1` atrás de um proxy (Render etc.) |

## Estrutura

```
├── backend/
│   ├── prisma/            schema e migrações
│   ├── src/
│   │   ├── config/        env (validado com Zod) e cliente Prisma
│   │   ├── controllers/   camada HTTP
│   │   ├── services/      regras de negócio (sorteio, revelação, eventos)
│   │   ├── routes/        rotas do organizador (/events) e do participante (/sorteio)
│   │   ├── middlewares/   autorização do organizador, limite de requisições, erros
│   │   ├── validators/    schemas Zod
│   │   └── utils/         tokens, AppError, baseUrl
│   └── tests/             Vitest + Supertest
└── frontend/
    └── src/
        ├── components/    Dice (dado 3D), Background, Button, Modal, organizer/...
        ├── pages/         Home, Organizer, Reveal, NotFound
        ├── hooks/         useOrganizerEvent, useToast, useClipboard...
        ├── services/      axios, eventos, revelação, storage local, WhatsApp
        └── styles/        tema Tailwind (preto, vinho e dourado)
```
