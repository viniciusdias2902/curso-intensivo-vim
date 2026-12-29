import { tr } from '../core/lang'
import sheetPt from './cheatsheet.md?raw'
import installPt from './neovim.md?raw'
import questionsPt from './perguntas.md?raw'
import sheetEn from './en/cheatsheet.md?raw'
import installEn from './en/neovim.md?raw'
import questionsEn from './en/perguntas.md?raw'

/** Os textos longos que não são lições. */
export const sheet = tr(sheetPt, sheetEn)
export const install = tr(installPt, installEn)
export const questions = tr(questionsPt, questionsEn)
