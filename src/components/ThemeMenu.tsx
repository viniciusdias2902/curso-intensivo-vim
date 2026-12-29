import { tr } from '../core/lang'
import { useSelector } from '@tanstack/react-store'
import { useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { followsSystem, followSystem, preview, restore, setTheme, systemTheme, theme, themeMenu, themes, type Theme } from '../app/theme'

/** O menu de temas, igual nas páginas e no editor. Passar por um tema já o mostra; Enter ou clique guardam. */
export function ThemeMenu() {
  return useSelector(themeMenu) ? <Open /> : null
}

function Open() {
  const box = useRef<HTMLDialogElement>(null), start = useRef(followsSystem() ? '' : theme.state.id).current
  // Fecha antes de o React desmontar: é aí que o navegador devolve o foco ao editor ou ao botão.
  const close = () => { box.current?.close(); themeMenu.setState(() => false) }
  useLayoutEffect(() => {
    const d = box.current!
    d.showModal()
    d.querySelector<HTMLElement>(`[data-id="${start}"]`)!.focus()
    return () => d.close()
  }, [start])

  const walk = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const all = [...box.current!.querySelectorAll<HTMLElement>('button')], at = all.indexOf(document.activeElement as HTMLElement)
    const to = { j: at + 1, ArrowDown: at + 1, k: at - 1, ArrowUp: at - 1, g: 0, Home: 0, G: all.length - 1, End: all.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    all[Math.max(0, Math.min(all.length - 1, to))].focus()
  }
  const item = (t: Theme) => (
    <li key={t.id}>
      <button data-id={t.id} onFocus={() => preview(t)} onClick={() => { setTheme(t.id); close() }}>
        <span>{t.name}</span>
        <i aria-hidden="true" style={{ background: t.colors[0] }}>{t.colors.slice(1).map((c, i) => <b key={i} style={{ background: c }} />)}</i>
      </button>
    </li>
  )
  return (
    <dialog ref={box} className="themes" aria-labelledby="themes-title" onKeyDown={walk}
      onCancel={e => { e.preventDefault(); restore(); close() }}
      onClick={e => { if (e.target === box.current) { restore(); close() } }}>
      <h2 id="themes-title">{tr('Tema', 'Theme')}</h2>
      <ul><li><button data-id="" onFocus={() => preview(systemTheme())} onClick={() => { followSystem(); close() }}><span>{tr('Seguir o sistema', 'Follow the system')}</span></button></li></ul>
      <h3>{tr('Escuros', 'Dark')}</h3>
      <ul>{themes.filter(t => t.mode === 'dark').map(item)}</ul>
      <h3>{tr('Claros', 'Light')}</h3>
      <ul>{themes.filter(t => t.mode === 'light').map(item)}</ul>
      <p><kbd>j</kbd> {tr('e', 'and')} <kbd>k</kbd> {tr('mostram', 'preview')}, <kbd>Enter</kbd> {tr('escolhe', 'picks')}, <kbd>Esc</kbd> {tr('desiste', 'cancels')}</p>
    </dialog>
  )
}
