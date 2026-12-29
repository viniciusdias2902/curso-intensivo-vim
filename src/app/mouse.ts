import { tr } from '../core/lang'
import { lessonDone, lessons } from '../content/course'
import { progress } from '../core/progress'
import type { Page } from './page'
import type { Session } from './session'
import { themeMenu } from './theme'

/** Ligado só até o fim da segunda lição. Toque continua valendo: celular não tem hjkl. */
export function mouseOn(page: Page | null) {
  const { mouse } = progress.state
  if (mouse !== 'auto') return mouse === 'on'
  return !page?.noMouse && !lessonDone(lessons[1])
}

export function installMouse(s: Session, signal: AbortSignal) {
  let touch = false
  addEventListener('pointerdown', e => { touch = e.pointerType === 'touch' }, { capture: true, signal })
  const block = (e: Event) => {
    // No menu de temas o mouse vale sempre, e Enter num botão também chega como clique.
    if (themeMenu.state || mouseOn(s.page) || (touch && e.type !== 'wheel')) return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (e.type === 'wheel') s.echo(tr('Mouse desligado: role com Ctrl-d e Ctrl-u', 'The mouse is off: scroll with Ctrl-d and Ctrl-u'), 'err')
    if (e.type === 'mousedown') s.echo(tr('Mouse desligado: mova com o teclado', 'The mouse is off: move with the keyboard'), 'err')
  }
  for (const t of ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'wheel'])
    addEventListener(t, block, { capture: true, passive: false, signal })
  s.reader.view.dom.addEventListener('click', () => { if (s.reader.view.state.selection.main.empty) s.follow() })
}
