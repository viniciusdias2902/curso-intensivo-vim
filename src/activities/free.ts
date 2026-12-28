import { progress, saveFree } from '../core/progress'
import { resetVim } from '../editor'
import { Workspace } from '../workspace/workspace'
import type { Activity, Stage } from './activity'

/** Um projeto inteiro para mexer, sem tarefa. O que for salvo com :w fica no navegador. */
export class Free implements Activity {
  readonly workspace: Workspace
  readonly project = true
  readonly over = false

  constructor(stage: Stage, sample: Record<string, string>) {
    resetVim()
    const files = progress.state.free ?? sample
    this.workspace = new Workspace(stage.edit, stage.tree, files, stage.host, { open: files['src/app.js'] === undefined ? '' : 'src/app.js', expandAll: true })
    addEventListener('pagehide', this.keep)
  }

  private keep = () => saveFree(this.workspace.files.snapshot())
  panel() { return null }
  key() {}
  check() {}
  next() {}
  restart() {}
  destroy() { this.keep(); removeEventListener('pagehide', this.keep); this.workspace.destroy() }
}
