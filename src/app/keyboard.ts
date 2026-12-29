import { tr } from '../core/lang'
import { bracketObject, dead, idle, mode, sealChange } from '../editor'
import { keyName } from '../core/keys'
import { menu } from './leader'
import { mouseOn } from './mouse'
import { themeMenu } from './theme'
import type { Session } from './session'
import { setUi, ui } from './ui'

const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'AltGraph', 'Fn'])
const ARROWS: Record<string, string> = { ArrowLeft: 'h', ArrowDown: 'j', ArrowUp: 'k', ArrowRight: 'l' }

/** Toda tecla passa por aqui antes do Vim. A ordem importa: tecla morta, diálogo aberto,
 *  líder, atividade encerrada, janela ativa. O que sobra segue para a biblioteca. */
export function installKeyboard(s: Session, signal: AbortSignal) {
  let ctrlW = false
  const log = (...keys: string[]) => { if (s.active !== 'reader') keys.forEach(k => s.activity?.key(k)) }
  // Uma tecla morta só diz qual é o caractere depois de composta: fora do Insert, por editor/deadkeys; no Insert, aqui.
  dead.onKeys = text => log(...text)
  addEventListener('compositionend', e => { if (e.data) log(...e.data) }, { capture: true, signal })

  addEventListener('keydown', e => {
    // O menu de temas cuida das próprias teclas, que não contam no exercício.
    if (MODIFIERS.has(e.key) || e.metaKey || themeMenu.state) return
    const eat = () => { e.preventDefault(); e.stopImmediatePropagation() }
    const { modal, leader } = ui.state, typing = !!modal || e.target instanceof HTMLInputElement
    const v = s.viewOf(s.active)
    if (!v) return

    if (!(e.key === 'Dead' || e.isComposing || dead.pending || (dead.handled && e.key === ' '))) log(keyName(e))
    setTimeout(() => { s.activity?.check(); s.changed() })

    // Tecla morta: editor/deadkeys recebe o caractere composto. A tecla que fecha a composição não é um comando.
    const free = !typing && !leader && !ctrlW
    const was = dead.pending || dead.handled, swallow = dead.handled && e.key === ' '
    const composing = free && (e.key === 'Dead' || dead.pending || swallow)
    dead.handled = false
    if (e.key === 'Dead') dead.pending = free && mode(v) !== 'insert'
    else if (was && !composing) dead.pending = false
    if (composing) {
      // O caractere já valeu na tecla morta: o espaço de costume não deve digitar nada.
      if (swallow) eat()
      else if (mode(v) !== 'insert') { sealChange(v); e.stopImmediatePropagation() }
      return
    }
    if (typing) return
    s.fade()

    if (leader) {
      eat()
      setUi({ leader: false })
      const item = menu.find(m => m.key === e.key.toLowerCase())
      // Pedir a dica não faz parte da solução.
      if (item && !item.counts && s.active !== 'reader') s.activity?.forget?.(2)
      item?.run(s)
      return
    }
    if (ctrlW) {
      eat()
      ctrlW = false
      const k = e.key.toLowerCase(), was = s.active
      if (k === 'h') s.shift(-1)
      else if (k === 'l') s.shift(1)
      else if (k === 'w') { s.shift(1); if (was === s.active) s.focus('reader') }
      return
    }

    if (!v.hasFocus) v.focus()
    const still = idle(v)
    sealChange(v)
    if (e.ctrlKey && e.key === 'w' && mode(v) !== 'insert') { eat(); ctrlW = true; return }
    if (e.key === ' ' && !e.ctrlKey && still) { eat(); setUi({ leader: true }); return }

    if (s.activity?.over && s.active !== 'reader') {
      eat()
      if (e.key === 'Enter') s.run('next')
      else if (e.key === 'r') s.run('restart')
      return
    }

    if (e.key in ARROWS && !mouseOn(s.page)) {
      eat()
      s.echo(mode(v) === 'insert' ? tr('Setas desligadas: Esc, depois mova', 'Arrow keys are off: Esc, then move') : tr(`Setas desligadas: use ${ARROWS[e.key]}`, `Arrow keys are off: use ${ARROWS[e.key]}`), 'err')
      return
    }

    if (s.active === 'reader') { if (e.key === 'Enter' && still && s.follow()) eat(); return }
    if (s.active === 'tree') { if (still && !e.ctrlKey && !e.altKey && s.workspace!.explorer!.key(e.key)) eat(); return }
    if (bracketObject(v, e)) return eat()
    if (e.ctrlKey && (e.key === '6' || e.key === '^') && still && s.project) { eat(); s.project.alternate() }
  }, { capture: true, signal })

  addEventListener('focus', () => { if (!themeMenu.state) s.refocus() }, { signal })
}
