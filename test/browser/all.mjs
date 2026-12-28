// Roda as duas suítes ao mesmo tempo. Precisa do Google Chrome instalado.
import { spawn } from 'node:child_process'
const run = f => new Promise(r => spawn(process.execPath, [f], { stdio: 'inherit' }).on('exit', r))
const codes = await Promise.all(['test/browser/exercises.mjs', 'test/browser/interface.mjs'].map(run))
process.exit(codes.some(Boolean) ? 1 : 0)
