import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import corrigirHandler from './api/corrigir.js';

function localApiMiddlewarePlugin() {
  return {
    name: 'local-api-corrigir',
    configureServer(server) {
      server.middlewares.use('/api/corrigir', async (req, res, next) => {
        if (req.url && req.url !== '/' && !req.url.startsWith('/?')) {
          return next();
        }
        try {
          await corrigirHandler(req, res);
        } catch (err) {
          console.error('[Vite API Middleware] Erro não tratado:', err);
          if (!res.writableEnded) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                erro: 'Erro interno no middleware local de /api/corrigir.',
                codigo: 'LOCAL_MIDDLEWARE_ERROR',
              })
            );
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Carrega variáveis de .env e .env.local apenas no processo Node do servidor de dev
  // (sem prefixo VITE_, portanto NUNCA exposto ao bundle do frontend)
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }

  return {
    plugins: [react(), tailwindcss(), localApiMiddlewarePlugin()],
  };
});
