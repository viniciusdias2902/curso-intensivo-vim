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
  prev() { this.at ? this.go(this.at - 1) : this.stage.host.echo('Este é o primeiro exercício', 'err') }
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
      count: [drill && `${this.at + 1} de ${this.o.list.length} · lição ${ex.id.slice(0, 3).replace('-', '.')}`, this.round.progress, plural(keys, 'tecla', 'teclas'), `referência ${par}`].filter(Boolean).join(' · '),
      dots: this.o.list.map((e, i) => ({ now: i === this.at, ok: drill ? this.now.has(e.id) : e.id in progress.state.done })),
    }
    if (done) {
      const solutions = compareSolutions(this.round.typed, tokens(ex.sol))
      const verdict = solutions.same ? 'Você usou a mesma solução da referência.'
        : keys === par ? 'A referência usa o mesmo número de teclas.'
        : `A referência usa ${par}, ${plural(Math.abs(keys - par), 'tecla', 'teclas')} a ${keys > par ? 'menos' : 'mais'}.`
      return {
        ...base,
        lines: [{ text: `**Feito em ${plural(keys, 'tecla', 'teclas')}.** ${verdict}`, tone: 'won' }],
        solutions,
        actions: [{ do: 'next', keys: ['Enter'], label: last ? this.o.after.label : 'próximo exercício' }, { do: 'restart', keys: ['r'], label: 'repetir' }],
      }
    }
    return {
      ...base,
      lines: [
        { text: ex.brief },
        ...(this.help > 0 ? [{ text: ex.hint, tone: 'hint' as const }] : []),
        ...(this.help > 1 ? [{ text: 'Uma solução:', tone: 'hint' as const, keys: ex.sol }] : []),
      ],
      actions: [
        { do: 'hint', keys: ['Espaço', 'd'], label: 'dica' },
        { do: 'solution', keys: ['Espaço', 's'], label: 'solução' },
        { do: 'restart', keys: ['Espaço', 'r'], label: 'recomeçar' },
        ...(drill ? [{ do: 'next' as const, keys: ['Espaço', 'n'], label: last ? this.o.after.label : 'pular' }, { do: 'practice' as const, keys: ['Espaço', 'p'], label: 'sair' }] : []),
      ],
    }
  }
}
