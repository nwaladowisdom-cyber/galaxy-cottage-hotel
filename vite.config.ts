import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

function localApiDevMiddleware(): Plugin {
  return {
    name: 'galaxy-local-api-dev',
    configureServer(server) {
      // Load local .env and .env.local into process.env for server API handlers in dev mode
      const loaded = loadEnv(server.config.mode, process.cwd(), '')
      for (const [k, v] of Object.entries(loaded)) {
        if (!(k in process.env)) process.env[k] = v
      }

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '/'
        if (!rawUrl.startsWith('/api/')) return next()

        const cleanPath = rawUrl.split('?')[0].replace(/^\/api\//, '').replace(/\/+$/, '')
        const candidate = path.resolve(process.cwd(), 'api', `${cleanPath}.ts`)
        if (!fs.existsSync(candidate)) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: `API route not found: /api/${cleanPath}` }))
          return
        }

        try {
          const mod = await server.ssrLoadModule(`/api/${cleanPath}.ts`)
          if (typeof mod.default === 'function') {
            await mod.default(req, res)
            return
          }
          next()
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Local API execution failed.',
            })
          )
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiDevMiddleware()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
