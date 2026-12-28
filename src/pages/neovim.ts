import type { Page } from '../app/page'
import text from '../content/neovim.md?raw'

export const neovimPage = (): Page => ({ name: 'neovim', text, mouse: true })
