import { tr } from '../core/lang'
import { themeMenu, useTheme } from '../app/theme'
import { Icon } from './Icon'

/** Abre o menu de temas. Não tira o foco do editor. */
export function ThemeButton() {
  const { name } = useTheme()
  return (
    <button className="theme" onMouseDown={e => e.preventDefault()} onClick={() => themeMenu.setState(() => true)} aria-haspopup="dialog" aria-label={tr(`Tema: ${name}. Trocar`, `Theme: ${name}. Change`)} title={`${tr('Tema', 'Theme')}: ${name}`}>
      <Icon name="palette" />
    </button>
  )
}
