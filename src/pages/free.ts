import { tr } from '../core/lang'
import { Free } from '../activities/free'
import type { Page } from '../app/page'
import { sheet as text } from '../content/texts'
import { freeProject } from '../content/course'

export const freePage = (): Page => ({
  name: 'cheatsheet', where: tr('editor livre', 'free editor'), text, focus: 'edit',
  activity: stage => new Free(stage, freeProject),
})
