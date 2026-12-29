import { themeMenu, useTheme } from '../app/theme'
import { Icon } from './Icon'

/** Abre o menu de temas. Não tira o foco do editor. */
export function ThemeButton() {
  const { name } = useTheme()
  return (
    <button className="theme" onMouseDown={e => e.preventDefault()} onClick={() => themeMenu.setState(() => true)} aria-haspopup="dialog" aria-label={`Tema: ${name}. Trocar`} title={`Tema: ${name}`}>
      <Icon name="palette" />
    </button>
  )
}
