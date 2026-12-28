import { Free } from '../activities/free'
import type { Page } from '../app/page'
import text from '../content/cheatsheet.md?raw'
import { freeProject } from '../content/course'

export const freePage = (): Page => ({
  name: 'cheatsheet', where: 'editor livre', text, focus: 'edit',
  activity: stage => new Free(stage, freeProject),
})
