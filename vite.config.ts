import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { voiceMotion } from './scripts/voice-motion.mjs'

export default defineConfig({
  base: './',
  define: { __PIP_ENVELOPES__: JSON.stringify(voiceMotion()) },
  plugins: [
    react(),
    {
      name: 'offline-game',
      apply: 'build',
      writeBundle(options) {
        const root = resolve(options.dir || 'dist')
        const files = readdirSync(root, { recursive: true, withFileTypes: true })
          .filter((f) => f.isFile() && f.name !== 'sw.js')
          .map((f) =>
            resolve(f.parentPath, f.name)
              .slice(root.length + 1)
              .replaceAll('\\', '/'),
          )
          .sort()
        const worker = readFileSync('service-worker.js', 'utf8')
        const hash = createHash('sha256').update(worker)
        for (const file of files) hash.update(file).update(readFileSync(resolve(root, file)))
        const version = hash.digest('hex').slice(0, 20)
        writeFileSync(
          resolve(root, 'sw.js'),
          'const files=' + JSON.stringify(files) + ',version=' + JSON.stringify(version) + ';\n' + worker,
        )
      },
    },
  ],
})
