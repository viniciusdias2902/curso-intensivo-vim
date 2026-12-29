import { tr, SPACE } from '../core/lang'
import { plural, secs } from '../core/format'
import type { Exercise } from '../core/types'
import type { Activity, Panel, Stage } from './activity'
import { Round } from './round'

export interface Result { ms: number; rounds: number; keys: number; par: number }

export interface SprintOptions {
  make: (i: number) => Exercise
  /** Um número de rodadas ou quantas couberem no tempo. */
  limit: { rounds: number } | { ms: number }
  /** Guarda o resultado e devolve um comentário sobre ele. */
  onEnd: (r: Result) => string
}

const zero = (): Result => ({ ms: 0, rounds: 0, keys: 0, par: 0 })

/** Rodadas contra o relógio. O tempo começa na primeira tecla. */
export class Sprint implements Activity {
  private round!: Round
  private started = 0
  private total = zero()
  private comment = ''
  private tick = 0
  over = false

  constructor(private stage: Stage, private o: SprintOptions) { this.open() }

  get workspace() { return this.round.workspace }
  get project() { return this.round.project }
  /** Para os testes. */
  get current() { return { at: this.total.rounds, keys: this.round.keys, ex: this.round.ex, done: this.round.done } }

  private open() {
    this.round?.destroy()
    this.round = new Round(this.o.make(this.total.rounds), this.stage, () => this.finished())
    this.stage.host.changed()
  }

  private finished() {
    const { total, round, o: { limit } } = this
    total.keys += round.keys
    total.par += round.par
    total.rounds++
    if ('rounds' in limit && total.rounds >= limit.rounds) return this.end()
    // Um instante para ver que acertou.
    setTimeout(() => { if (this.round === round && !this.over) { this.open(); this.stage.host.focus('edit') } }, 120)
  }

  private end() {
    clearInterval(this.tick)
    this.over = true
    this.total.ms = 'ms' in this.o.limit ? this.o.limit.ms : performance.now() - this.started
    this.comment = this.o.onEnd(this.total)
    this.stage.host.changed()
  }

  key(k: string) {
    if (this.over || this.round.done) return
    this.round.typed.push(k)
    if (this.started) return
    this.started = performance.now()
    if (!('ms' in this.o.limit)) return
    const { ms } = this.o.limit
    this.tick = window.setInterval(() => (performance.now() - this.started >= ms ? this.end() : this.stage.host.changed()), 200)
  }

  forget(n: number) { if (!this.round.done) this.round.typed.splice(-n) }

  check() { if (!this.over) this.round.check() }

  restart() {
    clearInterval(this.tick)
    this.over = false
    this.started = 0
    this.total = zero()
    this.open()
    this.stage.host.focus('edit')
  }
  next() { if (this.over) this.restart() }
  destroy() { clearInterval(this.tick); this.over = true; this.round.destroy() }

  panel(): Panel {
    const { total: t, o: { limit }, round } = this
    if (this.over) return {
      title: 'ms' in limit ? plural(t.rounds, tr('rodada', 'round'), tr('rodadas', 'rounds')) : `${secs(t.ms)} s`,
      lines: [
        { text: `${t.rounds ? `${secs(t.ms / t.rounds)} s ${tr('por rodada', 'per round')}. ` : ''}${plural(t.keys, tr('tecla', 'key'), tr('teclas', 'keys'))}, ${tr('com referência de', 'with a reference of')} ${t.par}.` },
        { text: this.comment },
      ],
      actions: [{ do: 'restart', keys: ['Enter'], label: tr('jogar de novo', 'play again') }, { do: 'practice', keys: [SPACE, 'p'], label: tr('outros jogos', 'other games') }],
      done: true,
    }
    const left = 'ms' in limit
      ? `${Math.max(0, Math.ceil((limit.ms - (this.started ? performance.now() - this.started : 0)) / 1000))} s · ${plural(t.rounds, tr('feita', 'done'), tr('feitas', 'done'))}`
      : `${tr('rodada', 'round')} ${Math.min(t.rounds + 1, limit.rounds)} ${tr('de', 'of')} ${limit.rounds}`
    return { title: round.ex.brief, count: left, goal: round.goal }
  }
}
