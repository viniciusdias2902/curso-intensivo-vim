/** Ícones da Nerd Font usados no explorador. Ao mudar esta lista, rode scripts/fonts.mjs. */
export const ICONS = {
  closed: '\ue5ff',
  open: '\ue5fe',
  file: '\uf016',
  js: '\ue60c',
  css: '\ue749',
  html: '\ue736',
  md: '\ue609',
  json: '\ue60b',
}

export const iconOf = (path: string): string =>
  ICONS[path.slice(path.lastIndexOf('.') + 1) as 'js' | 'css' | 'html' | 'md' | 'json'] ?? ICONS.file
