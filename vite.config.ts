import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Development-only stand-in for the Vercel serverless function (api/leetcode.ts),
 * so `npm run dev` can load LIVE data without needing the Vercel CLI.
 */
function devApi(): Plugin {
  return {
    name: 'dev-api-leetcode',
    configureServer(server) {
      server.middlewares.use('/api/leetcode', async (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        try {
          const lc = await server.ssrLoadModule('/shared/leetcode.ts');
          const cfg = await server.ssrLoadModule('/shared/config.ts');
          const stats = await lc.fetchLeetCodeStats(cfg.CONFIG.leetcodeUsername);
          res.end(JSON.stringify(stats));
        } catch (e) {
          const err = e as { code?: string; message?: string };
          res.statusCode = err.code === 'not_found' ? 404 : err.code === 'rate_limited' ? 429 : 502;
          res.end(JSON.stringify({ error: { code: err.code ?? 'upstream', message: err.message ?? 'Unknown error' } }));
        }
      });
    },
  };
}

export default defineConfig({
  // For GitHub Pages project sites set VITE_BASE=/your-repo-name/ at build time.
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), devApi()],
});
