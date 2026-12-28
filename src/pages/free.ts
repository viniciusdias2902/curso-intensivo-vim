import { Free } from '../activities/free'
import type { Page } from '../app/page'
import text from '../content/cola.md?raw'
import { freeProject } from '../content/course'

export const freePage = (): Page => ({
  name: 'cola', where: 'editor livre', text, focus: 'edit',
  activity: stage => new Free(stage, freeProject),
})
