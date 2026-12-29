// Roda os exercícios nos dois idiomas e a interface. Precisa do Google Chrome instalado.
import { spawn } from 'node:child_process'
import { availableParallelism } from 'node:os'
const run = (file, IDIOMA) => new Promise(r => spawn(process.execPath, ['test/browser/' + file], { stdio: 'inherit', env: { ...process.env, IDIOMA } }).on('exit', r))
const pt = run('exercises.mjs', 'pt'), site = run('interface.mjs', 'pt')
// Com poucos núcleos, as três ao mesmo tempo deixam a página lenta demais: o inglês espera o português.
if (availableParallelism() < 8) await pt
const codes = await Promise.all([pt, site, run('exercises.mjs', 'en')])
process.exit(codes.some(Boolean) ? 1 : 0)
