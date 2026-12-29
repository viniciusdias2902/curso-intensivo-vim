import { tr } from '../core/lang'
import { compare, type Goal } from '../core/goal'
import { par } from '../core/keys'
import type { Token } from '../core/shell'
import type { Exercise } from '../core/types'
import { decorate, idle, locate, resetVim, tokenize } from '../editor'
import { Workspace } from '../workspace/workspace'
import type { Panel, Stage } from './activity'

/** Um exercício em jogo: monta o texto, conta teclas e sabe quando acabou.
 *  O que vem depois é decisão da atividade que o criou. */
export class Round {
  readonly workspace: Workspace
  readonly par: number
  readonly project: boolean
  /** O que a pessoa digitou, em notação Vim. */
  typed: string[] = []
  done = false
  goal?: Goal
  private step = 0
  private marks: number[]
  private colors: Token[][]
  private painted = ''
  private dead = false
  private showGoal?: boolean

  constructor(readonly ex: Exercise, private stage: Stage, private onDone: () => void) {
    resetVim()
    this.par = ex.par ?? par(ex.sol)
    this.project = !!ex.files
    const name = tr('exercicio.', 'exercise.') + (ex.lang ?? 'txt')
    const files = ex.files ?? { [name]: ex.text! }, open = ex.files ? ex.open : name
    this.workspace = new Workspace(stage.edit, this.project && ex.tree !== false ? stage.tree : null, files, stage.host, {
      open, start: open ? locate(files[open], ex.start) : 0, noPointer: true, readonly: !!ex.targets,
    })
    this.colors = tokenize(ex.target ?? '', name)
    this.marks = (ex.targets ?? []).map(t => locate(ex.text!, t))
    this.paint()
  }

  get keys() { return this.typed.length }

  get tasks(): Panel['tasks'] {
    return this.ex.tasks?.map((t, i) => ({ text: t.label, state: i < this.step ? 'ok' : i === this.step ? 'now' : 'todo' }))
  }

  /** "alvo 2 de 3", nos exercícios de movimento. */
  get progress() { return this.marks.length > 1 ? `${tr('alvo', 'target')} ${Math.min(this.step + 1, this.marks.length)} ${tr('de', 'of')} ${this.marks.length}` : '' }

  check() {
    if (this.done) return
    const { ex, workspace: ws } = this, { view } = ws.cur, still = idle(view)
    if (ex.targets) {
      if (still && view.state.selection.main.head === this.marks[this.step]) this.step++
      if (this.step >= this.marks.length) this.finish()
    } else if (ex.target !== undefined) {
      if (still && view.state.doc.toString() === ex.target) this.finish()
    } else {
      while (this.step < ex.tasks!.length && ex.tasks![this.step].done(ws)) this.step++
      if (still && this.step >= ex.tasks!.length) this.finish()
    }
    // onDone pode ter trocado de rodada e destruído este editor.
    if (!this.dead) this.paint()
  }

  private finish() { this.done = true; this.stage.host.echo(''); this.onDone() }

  /** Destaca no editor o que falta. */
  private paint() {
    const { ex, step } = this, { view } = this.workspace.cur, text = view.state.doc.toString()
    const now = [text, step, idle(view)].join('\0')
    if (now === this.painted) return
    this.painted = now
    if (ex.targets) {
      const p = this.marks[step]
      decorate(view, p === undefined ? [] : [{ from: p, to: p + 1, cls: 'x-goal' }])
    }
    if (ex.target === undefined) return
    const { rows, off, useful } = compare(text.split('\n'), ex.target.split('\n'))
    decorate(view, off.map(i => ({ from: view.state.doc.line(i + 1).from, cls: 'x-off' })))
    this.showGoal ??= useful
    this.goal = this.showGoal ? rows.map(r => r && { ...r, tokens: this.colors[r.n - 1] }) : undefined
    if (!this.done && text === ex.target && !idle(view)) this.stage.host.echo(tr('Texto certo. Falta voltar ao modo Normal: Esc', 'The text is right. Now go back to Normal mode: Esc'), 'ok')
  }

  destroy() { this.dead = true; this.workspace.destroy() }
}
