import { tr, SPACE } from '../core/lang'
import { plural } from '../core/format'
import { progress, recordTide } from '../core/progress'
import { below, sample } from '../core/random'
import { decorate, edit, idle, resetVim } from '../editor'
import { Workspace } from '../workspace/workspace'
import type { Activity, Panel, Stage } from './activity'

const JUNK = tr('~~~~ lixo ~~~~', '~~~~ junk ~~~~')
const FULL = 8
const FILE = tr('mare.txt', 'tide.txt')
/** Intervalo entre linhas, em ms. É um objeto para o teste poder acelerar. */
export const pace = { first: 2400, floor: 650, step: 0.965 }

const verses = tr([
  'a rede fica no porto', 'o farol acende às seis', 'barco pequeno sai cedo', 'vento norte traz chuva',
  'o remo está na popa', 'a boia marca o fundo', 'corda molhada pesa mais', 'a gaivota segue o barco',
  'maré baixa mostra a pedra', 'o mapa mora na gaveta', 'há sal no vidro da janela', 'a âncora segura o casco',
], [
  'the net stays in the harbor', 'the lighthouse lights up at six', 'a small boat leaves early', 'north wind brings rain',
  'the oar is at the stern', 'the buoy marks the bottom', 'a wet rope weighs more', 'the gull follows the boat',
  'low tide shows the rock', 'the map lives in the drawer', 'there is salt on the window', 'the anchor holds the hull',
])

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
    if (lost.length) this.stage.host.echo(tr('Essa linha era boa: ela voltou, com mais lixo', 'That was a good line: it came back, with more junk'), 'err')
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
      title: `${plural(this.score, tr('linha apagada', 'line deleted'), tr('linhas apagadas', 'lines deleted'))}`,
      lines: [
        { text: this.score > this.old ? tr(`Recorde novo. O anterior era ${this.old}.`, `New record. The previous one was ${this.old}.`) : tr(`Seu recorde é ${this.old}.`, `Your record is ${this.old}.`) },
        { text: tr('Linhas vizinhas saem juntas com `2dd`. O `.` repete o último `dd`, então `4j` e `.` apaga a próxima. `:g/lixo/d` apaga todas.', 'Neighboring lines go together with `2dd`. The `.` repeats the last `dd`, so `4j` and `.` deletes the next one. `:g/junk/d` deletes them all.') },
      ],
      actions: [{ do: 'restart', keys: ['Enter'], label: tr('jogar de novo', 'play again') }, { do: 'practice', keys: [SPACE, 'p'], label: tr('outros jogos', 'other games') }],
      done: true,
    }
    return { title: tr('Apague as linhas de lixo', 'Delete the junk lines'), count: `${plural(this.score, tr('apagada', 'deleted'), tr('apagadas', 'deleted'))} · ${tr('recorde', 'record')} ${progress.state.tide}`, meter: [this.junk, FULL] }
  }
}
