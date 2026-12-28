import type { EditorView } from '@codemirror/view'
import { parse, type Doc } from '../core/prose'
import { curLine, decorate, gotoLine, makeView, setDoc } from '../editor'

const MAX = 66

/** A janela da esquerda: texto e links num buffer só de leitura, em que todo movimento vale. */
export class Reader {
  readonly view: EditorView
  private pen = document.createElement('canvas').getContext('2d')!
  private doc: Doc = parse('')
  private source = ''
  private cols = MAX
  private width = 0

  constructor(el: HTMLElement, o: { onUpdate(): void; onDenied(): void }, signal: AbortSignal) {
    this.view = makeView(el, { doc: '', readonly: true, wrap: true, ...o })
    // A quebra depende da largura da letra e da janela: refaz quando elas mudam.
    document.fonts.ready.then(() => setTimeout(() => signal.aborted || this.reflow(), 50))
    const resized = new ResizeObserver(() => { if (Math.abs(this.view.scrollDOM.clientWidth - this.width) > 4) this.reflow() })
    resized.observe(this.view.scrollDOM)
    signal.addEventListener('abort', () => resized.disconnect())
  }

  /** Mostra a página. `at` é o destino do link em que o cursor deve parar. */
  show(source: string, at?: string) {
    this.source = source
    this.cols = this.fit()
    this.doc = parse(source, this.cols)
    setDoc(this.view, this.doc.text, 1)
    const from = (line: number) => this.view.state.doc.line(line).from
    decorate(this.view, [...this.doc.marks, ...this.doc.lines.map(l => ({ from: from(l.line), cls: l.cls }))])
    this.view.scrollDOM.scrollTop = 0
    const line = at && this.lineOf(at)
    if (line) gotoLine(this.view, line)
  }

  /** O destino do link na linha do cursor. */
  get link() { return this.doc.links.get(curLine(this.view)) }
  private lineOf(link: string) { return [...this.doc.links].find(([, to]) => to === link)?.[0] }

  private fit() {
    const { scrollDOM } = this.view, { fontSize, fontFamily } = getComputedStyle(document.body)
    this.pen.font = `${fontSize} ${fontFamily}`
    const room = scrollDOM.clientWidth - (scrollDOM.querySelector<HTMLElement>('.cm-gutters')?.offsetWidth ?? 50) - 34
    return Math.max(24, Math.min(MAX, Math.floor(room / this.pen.measureText('m').width)))
  }

  private reflow() {
    requestAnimationFrame(() => {
      this.width = this.view.scrollDOM.clientWidth
      this.view.requestMeasure()
      if (this.fit() === this.cols) return
      const { link } = this, line = curLine(this.view)
      this.show(this.source, link)
      if (!link && line > 1) gotoLine(this.view, line)
    })
  }
}
