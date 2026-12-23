import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

function readBody(req: import('node:http').IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function sendJson(
  res: import('node:http').ServerResponse,
  status: number,
  data: unknown
) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

function studioPlugin(): Plugin {
  const rootDir = __dirname
  const contentPath = path.resolve(rootDir, 'public/data/content.json')
  const imagesDir = path.resolve(rootDir, 'public/images')
  const adminHtmlPath = path.resolve(rootDir, 'public/admin/index.html')

  return {
    name: 'studio-admin-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0] ?? ''

        // Serve unified Studio Admin cleanly at /admin/ and /studio
        if (url === '/admin' || url === '/studio' || url === '/studio/') {
          res.statusCode = 302
          res.setHeader('Location', '/admin/')
          res.end()
          return
        }
        if (url === '/admin/') {
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(fs.readFileSync(adminHtmlPath))
          return
        }

        // Local dev API (auto-detected by /admin/; never present in production dist/)
        if (url === '/__studio/content' && req.method === 'GET') {
          try {
            const raw = fs.readFileSync(contentPath, 'utf8')
            sendJson(res, 200, JSON.parse(raw))
          } catch (err) {
            sendJson(res, 500, { error: String(err) })
          }
          return
        }

        if (url === '/__studio/content' && req.method === 'POST') {
          try {
            const body = await readBody(req)
            const parsed = JSON.parse(body)
            if (
              !parsed ||
              typeof parsed !== 'object' ||
              !parsed.profile ||
              !Array.isArray(parsed.projects)
            ) {
              sendJson(res, 400, { error: 'Invalid content structure' })
              return
            }
            fs.mkdirSync(path.dirname(contentPath), { recursive: true })
            fs.writeFileSync(contentPath, JSON.stringify(parsed, null, 2) + '\n', 'utf8')
            sendJson(res, 200, { ok: true })
          } catch (err) {
            sendJson(res, 400, { error: String(err) })
          }
          return
        }

        if (url === '/__studio/images' && req.method === 'GET') {
          try {
            const files = fs.existsSync(imagesDir)
              ? fs
                  .readdirSync(imagesDir)
                  .filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f))
                  .sort()
                  .map((f) => `/images/${f}`)
              : []
            sendJson(res, 200, { images: files })
          } catch (err) {
            sendJson(res, 500, { error: String(err) })
          }
          return
        }

        if (url === '/__studio/upload' && req.method === 'POST') {
          try {
            const body = await readBody(req)
            const { filename, dataUrl } = JSON.parse(body) as {
              filename?: string
              dataUrl?: string
            }
            if (!filename || !dataUrl || !dataUrl.startsWith('data:image/')) {
              sendJson(res, 400, { error: 'Provide a valid image file' })
              return
            }
            const safeName = path
              .basename(filename)
              .toLowerCase()
              .replace(/[^a-z0-9._-]+/g, '-')
            const match = /^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/.exec(dataUrl)
            if (!match) {
              sendJson(res, 400, { error: 'Unsupported image encoding' })
              return
            }
            fs.mkdirSync(imagesDir, { recursive: true })
            fs.writeFileSync(path.join(imagesDir, safeName), Buffer.from(match[1], 'base64'))
            sendJson(res, 200, { ok: true, path: `/images/${safeName}` })
          } catch (err) {
            sendJson(res, 500, { error: String(err) })
          }
          return
        }

        next()
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), studioPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
  build: {
    chunkSizeWarningLimit: 1800,
  },
})
