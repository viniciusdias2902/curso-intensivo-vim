import { plural } from '../core/format'
import { progress, recordTide } from '../core/progress'
import { below, sample } from '../core/random'
import { decorate, edit, idle, resetVim } from '../editor'
import { Workspace } from '../workspace/workspace'
import type { Activity, Panel, Stage } from './activity'

const JUNK = '~~~~ lixo ~~~~'
const FULL = 8
const FILE = 'mare.txt'
/** Intervalo entre linhas, em ms. É um objeto para o teste poder acelerar. */
export const pace = { first: 2400, floor: 650, step: 0.965 }

const verses = [
  'a rede fica no porto', 'o farol acende às seis', 'barco pequeno sai cedo', 'vento norte traz chuva',
  'o remo está na popa', 'a boia marca o fundo', 'corda molhada pesa mais', 'a gaivota segue o barco',
  'maré baixa mostra a pedra', 'o mapa mora na gaveta', 'há sal no vidro da janela', 'a âncora segura o casco',
]

/** Maré: linhas de lixo entram no arquivo cada vez mais rápido. Perde quem deixa juntar oito.
 *  Vale qualquer comando. Tudo o que não é linha boa conta como lixo, então estragar uma
 *  linha não a tira da conta. Uma linha boa apagada volta, acompanhada de mais lixo. */
export class Tide implements Activity {
  workspace!: Workspace
  readonly project = false
  over = false
  private good: string[] = []
  private junk = 0
  private score = 0
  private old = 0
  private wait = pace.first
  private timer = 0
  private lastKey = 0

  constructor(private stage: Stage) { this.open() }

  private open() {
    this.workspace?.destroy()
    resetVim()
    this.good = sample(Math.random, verses, 10)
    const text = [...this.good]
    for (let i = 0; i < 2; i++) text.splice(1 + below(Math.random, text.length), 0, JUNK)
    this.junk = 2
    this.score = 0
    this.wait = pace.first
    this.over = false
    this.workspace = new Workspace(this.stage.edit, null, { [FILE]: text.join('\n') }, this.stage.host, { open: FILE, noPointer: true })
    this.paint()
  }

  private get view() { return this.workspace.cur.view }
  private get lines() { return this.view.state.doc.toString().split('\n') }
  private isJunk = (line: string) => !this.good.includes(line)

  key() {
    this.lastKey = performance.now()
    if (!this.timer && !this.over) this.plan()
  }

  private plan(ms = this.wait) { this.timer = window.setTimeout(() => this.rise(), ms) }

  private rise() {
    if (document.hidden) return this.plan(1000)
    // Não muda a distância até o alvo no meio de um comando como 7j.
    if (!idle(this.view) || performance.now() - this.lastKey < 120) return this.plan(60)
    this.insert(JUNK)
    this.junk++
    this.wait = Math.max(pace.floor, this.wait * pace.step)
    this.settle()
    if (!this.over) this.plan()
  }

  private insert(line: string) {
    const { doc } = this.view.state, at = doc.line(1 + below(Math.random, doc.lines))
    edit(this.view, { from: at.to, insert: '\n' + line })
  }

  check() {
    if (this.over || !idle(this.view)) return
    const lines = this.lines, junk = lines.filter(this.isJunk).length
    // Colar traz lixo de volta: aí o ponto também volta.
    this.score = Math.max(0, this.score + this.junk - junk)
    this.junk = junk
    const lost = this.good.filter(g => !lines.includes(g))
    for (const g of lost) { this.insert(g); this.insert(JUNK); this.junk++ }
    if (lost.length) this.stage.host.echo('Essa linha era boa: ela voltou, com mais lixo', 'err')
    this.settle()
  }

  private settle() {
    this.paint()
    if (this.junk >= FULL) {
      clearTimeout(this.timer)
      this.timer = 0
      this.over = true
      this.old = recordTide(this.score)
    }
    this.stage.host.changed()
  }

  private paint() {
    const { doc } = this.view.state
    decorate(this.view, this.lines.flatMap((l, i) => (this.isJunk(l) ? [{ from: doc.line(i + 1).from, cls: 'x-off' }] : [])))
  }

  restart() { clearTimeout(this.timer); this.timer = 0; this.open(); this.stage.host.focus('edit') }
  next() { if (this.over) this.restart() }
  destroy() { clearTimeout(this.timer); this.over = true; this.workspace.destroy() }

  panel(): Panel {
    if (this.over) return {
      title: `${plural(this.score, 'linha apagada', 'linhas apagadas')}`,
      lines: [
        { text: this.score > this.old ? `Recorde novo. O anterior era ${this.old}.` : `Seu recorde é ${this.old}.` },
        { text: 'Linhas vizinhas saem juntas com `2dd`. O `.` repete o último `dd`, então `4j` e `.` apaga a próxima. `:g/lixo/d` apaga todas.' },
      ],
      actions: [{ do: 'restart', keys: ['Enter'], label: 'jogar de novo' }, { do: 'practice', keys: ['Espaço', 'p'], label: 'outros jogos' }],
      done: true,
    }
    return { title: 'Apague as linhas de lixo', count: `${plural(this.score, 'apagada', 'apagadas')} · recorde ${progress.state.tide}`, meter: [this.junk, FULL] }
  }
}
