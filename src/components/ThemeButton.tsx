import { toggleTheme, useTheme } from '../app/theme'
import { Icon } from './Icon'

/** Mostra o tema para o qual vai. Não tira o foco do editor. */
export function ThemeButton() {
  const to = useTheme() === 'dark' ? 'claro' : 'escuro'
  return (
    <button className="theme" onMouseDown={e => e.preventDefault()} onClick={toggleTheme} aria-label={`Usar o tema ${to}`} title={`Tema ${to}`}>
      <Icon name={to === 'claro' ? 'sun' : 'moon'} />
    </button>
  )
}
