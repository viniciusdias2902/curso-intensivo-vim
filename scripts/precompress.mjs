// Deixa .br e .gz prontos ao lado de cada arquivo de texto do dist/.
// O servidor só entrega: não gasta processador comprimindo a cada visita.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress, constants, gzip } from 'node:zlib'

const files = readdirSync('dist', { recursive: true }).filter(f => /\.(html|js|css|svg|pdf)$/.test(f))
// O zlib usa as threads do Node: os arquivos são comprimidos ao mesmo tempo.
await Promise.all(files.map(async f => {
  const path = join('dist', f), raw = readFileSync(path)
  // Num PDF, a qualidade máxima demora muito mais e quase não muda o tamanho.
  const quality = f.endsWith('.pdf') ? 9 : 11
  const [br, gz] = await Promise.all([promisify(brotliCompress)(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: quality } }), promisify(gzip)(raw, { level: 9 })])
  writeFileSync(path + '.br', br)
  writeFileSync(path + '.gz', gz)
  console.log(`${f}  ${raw.length} → br ${br.length}, gz ${gz.length}`)
}))
