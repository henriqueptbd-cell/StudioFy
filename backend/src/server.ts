import express from 'express';
import type { RequestHandler } from 'express';
import cors from 'cors';
import * as helmetModule from 'helmet';
import { env } from './config/env.js';
import { routes } from './routes/index.js';
import { errorHandler } from './shared/middlewares/errorHandler.js';

type HelmetFactory = () => RequestHandler;

// O builder da Vercel resolve os tipos do helmet como namespace; o fallback
// garante a chamada tanto em ESM quanto em CJS.
const helmet: HelmetFactory =
    (helmetModule as unknown as { default?: HelmetFactory }).default ??
    (helmetModule as unknown as HelmetFactory);

const app = express();

// Middlewares de Segurança e Parsing
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL }));
app.use(express.json());

// Rota de Healthcheck do Servidor
app.get('/health', (_request, response) => {
    return response.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Registro das Rotas da Aplicação (/api/v1/...)
app.use(routes);

// Middleware Global de Tratamento de Erros (Obrigatório vir após as rotas)
app.use(errorHandler);

export default app;

if (!process.env.VERCEL) {
    app.listen(env.PORT, () => {
        console.log(`🚀 StudioFy API rodando com sucesso em http://localhost:${env.PORT}`);
    });
}