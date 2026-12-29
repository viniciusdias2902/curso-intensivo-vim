import { Annotation, EditorState, StateEffect, StateField, Transaction, type ChangeSpec, type Extension } from '@codemirror/state'
import { EditorView, Decoration, type DecorationSet, drawSelection, keymap } from '@codemirror/view'
import { history, standardKeymap } from '@codemirror/commands'
import { syntaxHighlighting, indentUnit, bracketMatching } from '@codemirror/language'
import { javascript } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { vim } from '@replit/codemirror-vim'
import { changes, Changes } from './changes'
import { deadKeys } from './deadkeys'
import { highlight } from './highlight'
import { numbers } from './numbers'

const allow = Annotation.define<boolean>()

const setDecos = StateEffect.define<DecorationSet>()
const decoField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(v, tr) {
    v = v.map(tr.changes)
    for (const e of tr.effects) if (e.is(setDecos)) v = e.value
    return v
  },
  provide: f => EditorView.decorations.from(f),
})

const lang = (path: string): Extension =>
  /\.[jt]s$/.test(path) ? javascript() : /\.html$/.test(path) ? html() : /\.css$/.test(path) ? css() : []

export interface ViewOpts {
  doc: string
  path?: string
  readonly?: boolean
  wrap?: boolean
  start?: number
  noPointer?: boolean
  onUpdate?: () => void
  onDenied?: () => void
}

export function makeView(parent: HTMLElement, o: ViewOpts): EditorView {
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: o.doc,
      selection: { anchor: o.start ?? 0 },
      extensions: [
        deadKeys,
        vim(),
        numbers,
        decoField,
        drawSelection({ cursorBlinkRate: 0 }),
        history(),
        bracketMatching(),
        indentUnit.of('  '),
        EditorState.tabSize.of(2),
        EditorState.allowMultipleSelections.of(true),
        syntaxHighlighting(highlight),
        lang(o.path ?? ''),
        o.wrap ? EditorView.lineWrapping : [],
        o.readonly
          ? [EditorState.readOnly.of(true), EditorState.transactionFilter.of(tr => {
              if (!tr.docChanged || tr.annotation(allow)) return tr
              queueMicrotask(() => o.onDenied?.())
              return []
            })]
          : [],
        o.noPointer ? EditorView.domEventHandlers({ mousedown: (e, v) => { e.preventDefault(); v.focus(); return true } }) : [],
        keymap.of([{ key: 'Tab', run: v => { v.dispatch(v.state.replaceSelection('  ')); return true } }, ...standardKeymap]),
        EditorView.contentAttributes.of({ 'aria-label': o.path || 'buffer', spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off' }),
        EditorView.updateListener.of(u => {
          if (u.docChanged) changes.get(u.view)?.note(u.startState.doc, u.state.doc)
          o.onUpdate?.()
        }),
      ],
    }),
  })
  changes.set(view, new Changes())
  if (o.start) requestAnimationFrame(() => view.dom.isConnected && view.dispatch({ effects: EditorView.scrollIntoView(o.start!, { y: 'center' }) }))
  return view
}

export function setDoc(view: EditorView, doc: string, line = 1) {
  if (doc !== view.state.doc.toString())
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: doc }, annotations: allow.of(true) })
  gotoLine(view, line)
}

/** Mudança feita pelo jogo, não por quem digita: não entra no desfazer. */
export function edit(view: EditorView, edits: ChangeSpec) {
  view.dispatch({ changes: edits, annotations: [allow.of(true), Transaction.addToHistory.of(false)] })
  changes.get(view)?.reset()
}

export function gotoLine(view: EditorView, line: number, ch = 0) {
  const l = view.state.doc.line(Math.max(1, Math.min(line, view.state.doc.lines)))
  view.dispatch({ selection: { anchor: Math.min(l.from + ch, l.to) }, effects: EditorView.scrollIntoView(l.from, { y: 'nearest', yMargin: 60 }) })
}

export interface Deco { from: number; to?: number; cls: string }
/** Sem `to` a classe vai na linha inteira. */
export function decorate(view: EditorView, list: Deco[]) {
  view.dispatch({
    effects: setDecos.of(Decoration.set(
      list.filter(d => d.to === undefined || d.to > d.from).map(d => d.to === undefined
        ? Decoration.line({ class: d.cls }).range(view.state.doc.lineAt(d.from).from)
        : Decoration.mark({ class: d.cls }).range(d.from, d.to)), true)),
  })
}
