// Roda tudo ao mesmo tempo: os exercícios nos dois idiomas e a interface. Precisa do Google Chrome instalado.
import { spawn } from 'node:child_process'
const run = ([file, IDIOMA]) => new Promise(r => spawn(process.execPath, [file], { stdio: 'inherit', env: { ...process.env, IDIOMA } }).on('exit', r))
const codes = await Promise.all([['test/browser/exercises.mjs', 'pt'], ['test/browser/exercises.mjs', 'en'], ['test/browser/interface.mjs', 'pt']].map(run))
process.exit(codes.some(Boolean) ? 1 : 0)
