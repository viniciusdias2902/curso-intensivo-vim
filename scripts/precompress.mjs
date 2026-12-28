// Deixa .br e .gz prontos ao lado de cada arquivo de texto do dist/.
// O servidor só entrega: não gasta processador comprimindo a cada visita.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const files = readdirSync('dist', { recursive: true }).filter(f => /\.(html|js|css|svg)$/.test(f))
for (const f of files) {
  const path = join('dist', f), raw = readFileSync(path)
  const br = brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }), gz = gzipSync(raw, { level: 9 })
  writeFileSync(path + '.br', br)
  writeFileSync(path + '.gz', gz)
  console.log(`${f}  ${raw.length} → br ${br.length}, gz ${gz.length}`)
}
