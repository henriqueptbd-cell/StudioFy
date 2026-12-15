# Deploy na Vercel

Guia para publicar o StudioFy (backend + frontend) na Vercel usando o Neon já
configurado. As migrations continuam sendo executadas localmente com
`MIGRATION_DATABASE_URL`; a Vercel só recebe a credencial restrita `studiofy_app`.

## 1. Enviar o código para o GitHub

```bash
git push origin main
```

## 2. Backend (API)

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório do StudioFy.
2. Em **Root Directory**, selecione `backend`.
3. Aceite o framework detectado (Express). Não altere build/output.
4. Em **Environment Variables** (Production), adicione:

| Variável | Valor |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Connection string do Neon com a role `studiofy_app` (use a URL com `-pooler` e `sslmode=require`) |
| `JWT_SECRET` | O mesmo segredo longo (min. 32 caracteres) já usado localmente |
| `JWT_EXPIRES_IN` | `8h` |
| `PLATFORM_JWT_SECRET` | Segredo diferente do `JWT_SECRET` (min. 32 caracteres) |
| `PLATFORM_JWT_EXPIRES_IN` | `8h` |
| `CRON_SECRET` | Segredo do cron (min. 32 caracteres) |
| `FRONTEND_URL` | URL pública do frontend, preenchida após o passo 3 |

5. Clique em **Deploy** e copie a URL gerada (ex.: `https://studiofy-api.vercel.app`).
6. Teste `https://studiofy-api.vercel.app/health` — deve responder `{"status":"ok",...}`.

## 3. Frontend

1. Crie outro projeto em [vercel.com/new](https://vercel.com/new) importando o mesmo repositório.
2. Em **Root Directory**, selecione `frontend`.
3. Framework: Vite (build `npm run build`, output `dist`).
4. Em **Environment Variables** (Production), adicione:
   - `VITE_API_URL=https://studiofy-api.vercel.app/api/v1` (troque pela URL real do backend)
5. Clique em **Deploy** e copie a URL gerada (ex.: `https://studiofy-web.vercel.app`).

## 4. Conectar CORS

No projeto do backend na Vercel, atualize `FRONTEND_URL` para a URL do frontend
(ex.: `https://studiofy-web.vercel.app`) e faça um **Redeploy**. Barras no final são
removidas automaticamente pelo backend, mas o valor sem barra é o recomendado.

## 5. Testar no celular

Abra no navegador do celular:

- Painel do estabelecimento: `https://studiofy-web.vercel.app/admin/login`
- Agenda pública do Salão do Zé: `https://studiofy-web.vercel.app/salao-do-ze`
- Console Superadmin: `https://studiofy-web.vercel.app/superadmin/login`

A rota `/` redireciona para `studiofy-demo`; para abrir o seu salão use o slug
dele na URL.

## Observações

- O arquivo `frontend/vercel.json` faz o fallback das rotas do React Router para
  `index.html`, permitindo abrir/recarregar rotas como `/admin/agendamentos`.
- Não configure `MIGRATION_DATABASE_URL` na Vercel: ela só é usada para migrations
  executadas localmente.
- Alterações em variáveis de ambiente exigem um novo deploy para valerem.
- A expiração automática de agendamentos pendentes continua sendo chamada pelo
  workflow do GitHub Actions (ou manualmente) com o `CRON_SECRET`.
