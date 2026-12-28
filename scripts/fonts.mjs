// Gera src/assets/fonts a partir da FiraCode Nerd Font Mono.
// O arquivo original passa de 2 MB por peso, quase tudo ícones que o site não usa.
//   1. Baixe FiraCode.tar.xz de https://github.com/ryanoasis/nerd-fonts/releases e descompacte.
//   2. node scripts/fonts.mjs pasta-descompactada
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import subset from 'subset-font'
import { ICONS } from '../src/core/icons.ts'

const from = process.argv[2]
if (!from) throw new Error('uso: node scripts/fonts.mjs pasta-da-fonte')
const range = (a, b) => String.fromCodePoint(...Array.from({ length: b - a + 1 }, (_, i) => a + i))
const text = range(0x20, 0x7e) + range(0xa0, 0xff) + '–—‘’“”•…←↑→↓─│└▸▾○✓⋯' + Object.values(ICONS).join('')

for (const weight of ['Regular', 'Bold']) {
  const out = await subset(readFileSync(join(from, `FiraCodeNerdFontMono-${weight}.ttf`)), text, { targetFormat: 'woff2' })
  writeFileSync(`src/assets/fonts/FiraCodeNerdFontMono-${weight}.woff2`, out)
  console.log(weight, out.length)
}
copyFileSync(join(from, 'LICENSE'), 'src/assets/fonts/LICENSE')
