import { tr, SPACE } from '../core/lang'
import { plural } from '../core/format'
import { tokens } from '../core/keys'
import { progress, recordExercise } from '../core/progress'
import { compareSolutions } from '../core/solution'
import type { Exercise } from '../core/types'
import type { Activity, Panel, Stage } from './activity'
import { Round } from './round'

export interface ExercisesOptions {
  list: Exercise[]
  start?: number
  /** Para onde ir depois do último. */
  after: { path: string; label: string }
  /** Só os exercícios, sem texto ao lado: diz de que lição cada um é e marca os feitos nesta vez. */
  drill?: boolean
}

/** Exercícios em sequência, no ritmo da pessoa: lições, revisão e golfe. */
export class Exercises implements Activity {
  private round!: Round
  private at = 0
  private help = 0
  private now = new Set<string>()

  constructor(private stage: Stage, private o: ExercisesOptions) { this.open(o.start ?? 0) }

  get workspace() { return this.round.workspace }
  get project() { return this.round.project }
  get over() { return this.round.done }
  /** Para os testes. */
  get current() { return { at: this.at, keys: this.round.keys, ex: this.round.ex } }

  open(i: number) {
    this.round?.destroy()
    this.at = i
    this.help = 0
    this.round = new Round(this.o.list[i], this.stage, () => {
      this.now.add(this.round.ex.id)
      recordExercise(this.round.ex.id, this.round.keys)
    })
    this.stage.host.changed()
  }

  private go(i: number) { this.open(i); this.stage.host.focus('edit') }
  next() { this.at + 1 < this.o.list.length ? this.go(this.at + 1) : this.stage.go(this.o.after.path) }
  prev() { this.at ? this.go(this.at - 1) : this.stage.host.echo(tr('Este é o primeiro exercício', 'This is the first exercise'), 'err') }
  restart() { this.go(this.at) }
  hint() { this.help = Math.max(1, this.help); this.stage.host.changed() }
  solution() { this.help = 2; this.stage.host.changed() }
  key(k: string) { if (!this.round.done) this.round.typed.push(k) }
  forget(n: number) { if (!this.round.done) this.round.typed.splice(-n) }
  check() { this.round.check() }
  destroy() { this.round.destroy() }

  panel(): Panel {
    const { ex, keys, par, done, tasks, goal } = this.round, last = this.at + 1 === this.o.list.length, { drill } = this.o
    const base = {
      title: ex.title, tasks, goal, done,
      count: [drill && `${this.at + 1} ${tr('de', 'of')} ${this.o.list.length} · ${tr('lição', 'lesson')} ${ex.id.slice(0, 3).replace('-', '.')}`, this.round.progress, plural(keys, tr('tecla', 'key'), tr('teclas', 'keys')), `${tr('referência', 'reference')} ${par}`].filter(Boolean).join(' · '),
      dots: this.o.list.map((e, i) => ({ now: i === this.at, ok: drill ? this.now.has(e.id) : e.id in progress.state.done })),
    }
    if (done) {
      const solutions = ex.par ? undefined : compareSolutions(this.round.typed, tokens(ex.sol))
      const verdict = solutions?.same ? tr('Você usou a mesma solução da referência.', 'You used the same solution as the reference.')
        : keys === par ? tr('A referência usa o mesmo número de teclas.', 'The reference uses the same number of keys.')
        : keys < par ? tr(`A sua solução é mais curta que a referência, que usa ${par}.`, `Your solution is shorter than the reference, which uses ${par}.`)
        : tr(`A referência usa ${par}, ${plural(keys - par, 'tecla', 'teclas')} a menos.`, `The reference uses ${par}, ${plural(keys - par, 'key', 'keys')} fewer.`)
      return {
        ...base,
        lines: [{ text: `**${tr('Feito em', 'Done in')} ${plural(keys, tr('tecla', 'key'), tr('teclas', 'keys'))}.** ${verdict}`, tone: 'won' }],
        solutions,
        actions: [{ do: 'next', keys: ['Enter'], label: last ? this.o.after.label : tr('próximo exercício', 'next exercise') }, { do: 'restart', keys: ['r'], label: tr('repetir', 'repeat') }],
      }
    }
    return {
      ...base,
      lines: [
        { text: ex.brief },
        ...(this.help > 0 ? [{ text: ex.hint, tone: 'hint' as const }] : []),
        ...(this.help > 1 ? [{ text: tr('Uma solução:', 'One solution:'), tone: 'hint' as const, keys: ex.sol }] : []),
      ],
      actions: [
        { do: 'hint', keys: [SPACE, 'd'], label: tr('dica', 'hint') },
        { do: 'solution', keys: [SPACE, 's'], label: tr('solução', 'solution') },
        { do: 'restart', keys: [SPACE, 'r'], label: tr('recomeçar', 'restart') },
        ...(drill ? [{ do: 'next' as const, keys: [SPACE, 'n'], label: last ? this.o.after.label : tr('pular', 'skip') }, { do: 'practice' as const, keys: [SPACE, 'p'], label: tr('sair', 'leave') }] : []),
      ],
    }
  }
}
