// Cores que os temas trazem prontas. As outras saem das contas de temas.mjs.

/** O tema próprio do curso, completo. */
export const grafite = {
  dark: {
    'ground': '#161b23', 'key': '#222a35', 'key-up': '#2b3543', 'key-hover': '#38455a',
    'card': '#2a3341', 'pile': '#242c38', 'pile-low': '#1e2530', 'line': '#313c4b',
    'edge': '#56657a', 'rim': '#8c9ab2', 'base': '#0c0f14', 'ink': '#e4e7ef',
    'soft': '#b0b8c7', 'accent': '#a9b4dc', 'accent-up': '#c3cbe9', 'accent-ink': '#12161e',
    'picked': '#4b5880', 'picked-up': '#55639a', 'cut': '#6b3f4c', 'new': '#365a4b',
    'on-mark': '#ffffff', 'bg-main': '#10141b', 'bg-dim': '#171c25', 'bg-popup': '#1b212c',
    'bg-hl-line': '#212a3a', 'bg-region': '#36435f', 'bg-completion': '#33416a', 'bg-search': '#2f5878',
    'bg-paren': '#3f5a78', 'bg-mark': '#24405a', 'bg-note': '#182633', 'bg-goal': '#e3c77f',
    'on-goal': '#10141b', 'bg-added': '#17302a', 'bg-added-strong': '#275442', 'fg-added': '#a9dcb9',
    'bg-removed': '#3a2028', 'fg-main': '#e4e7ef', 'fg-dim': '#8f99ac', 'fg-alt': '#c3cdea',
    'border': '#343f50', 'bg-ml': '#2f3a4b', 'border-ml': '#4a586e', 'bg-ml-off': '#1d242f',
    'fg-ml-off': '#8f99ac', 'border-ml-off': '#2a3341', 'red': '#f0949c', 'green': '#8fcf9f',
    'yellow': '#dcc07c', 'blue': '#a9b4dc', 'purple': '#d0a9e0', 'teal': '#8ccfc4',
    'mode-ink': '#10141b', 'keyword': '#b3a5e6', 'string': '#9cc4a0', 'regexp': '#b4cc8c',
    'comment': '#949eb1', 'constant': '#d8bd94', 'fnname': '#8fb8e8', 'property': '#8cc7cc',
    'type': '#8ccfc4', 'builtin': '#d6a5c9',
  },
  light: {
    'ground': '#eff1f6', 'key': '#e0e4ed', 'key-up': '#d5dbe7', 'key-hover': '#c7cfdf',
    'card': '#ffffff', 'pile': '#e3e7ef', 'pile-low': '#e8ebf2', 'line': '#d2d8e3',
    'edge': '#8490a5', 'rim': '#667188', 'base': '#c3cad8', 'ink': '#1b2230',
    'soft': '#4d586c', 'accent': '#46538c', 'accent-up': '#37437a', 'accent-ink': '#ffffff',
    'picked': '#c2cdf0', 'picked-up': '#b1bfe9', 'cut': '#f3cfd4', 'new': '#c4e5d1',
    'on-mark': '#1b2230', 'bg-main': '#fbfcfe', 'bg-dim': '#eef1f6', 'bg-popup': '#ffffff',
    'bg-hl-line': '#dfe5f2', 'bg-region': '#c6d2ee', 'bg-completion': '#c9d4f3', 'bg-search': '#bcd8f2',
    'bg-paren': '#b9d0ea', 'bg-mark': '#cfe3f5', 'bg-note': '#e6eff8', 'bg-goal': '#f2cf74',
    'on-goal': '#1b2230', 'bg-added': '#e0f3e6', 'bg-added-strong': '#b4e0c2', 'fg-added': '#17603a',
    'bg-removed': '#fbe3e6', 'fg-main': '#1b2230', 'fg-dim': '#5b6579', 'fg-alt': '#35436f',
    'border': '#cfd6e2', 'bg-ml': '#d3daea', 'border-ml': '#a9b4c8', 'bg-ml-off': '#e6eaf2',
    'fg-ml-off': '#586276', 'border-ml-off': '#d5dbe6', 'red': '#a92f3f', 'green': '#237043',
    'yellow': '#7d5800', 'blue': '#46538c', 'purple': '#7d3c98', 'teal': '#0f665c',
    'mode-ink': '#ffffff', 'keyword': '#6a45b0', 'string': '#2c6e3f', 'regexp': '#4b6a12',
    'comment': '#5b6579', 'constant': '#8a5208', 'fnname': '#1d5fa8', 'property': '#0e6a74',
    'type': '#0f665c', 'builtin': '#98367f',
  },
}

/** As janelas do editor nos temas Modus, com os valores de modus-themes.el. */
export const modus = {
  dark: {
    'bg-dim': '#1e1e1e', 'bg-popup': '#0c0c0c', 'bg-hl-line': '#2f3849', 'bg-region': '#5a5a5a',
    'bg-completion': '#2f447f', 'bg-search': '#2266ae', 'bg-paren': '#2f7f9f', 'bg-mark': '#042837',
    'bg-note': '#042837', 'bg-goal': '#7a6100', 'on-goal': '#ffffff', 'bg-added': '#002910',
    'bg-added-strong': '#034f2f', 'fg-added': '#a0e0a0', 'bg-removed': '#380a0f', 'fg-dim': '#989898',
    'fg-alt': '#c6daff', 'border': '#646464', 'bg-ml': '#505050', 'border-ml': '#959595',
    'bg-ml-off': '#2d2d2d', 'fg-ml-off': '#969696', 'border-ml-off': '#606060',
  },
  light: {
    'bg-dim': '#f2f2f2', 'bg-popup': '#f3f3f3', 'bg-hl-line': '#dae5ec', 'bg-region': '#bdbdbd',
    'bg-completion': '#c0deff', 'bg-search': '#a4d5f9', 'bg-paren': '#5fcfff', 'bg-mark': '#e0f2fa',
    'bg-note': '#e0f2fa', 'bg-goal': '#f3d000', 'on-goal': '#000000', 'bg-added': '#d8f8e1',
    'bg-added-strong': '#aee5be', 'fg-added': '#005000', 'bg-removed': '#ffe9e9', 'fg-dim': '#595959',
    'fg-alt': '#193668', 'border': '#9f9f9f', 'bg-ml': '#c8c8c8', 'border-ml': '#5a5a5a',
    'bg-ml-off': '#e6e6e6', 'fg-ml-off': '#585858', 'border-ml-off': '#a3a3a3',
  },
}
