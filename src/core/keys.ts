/** Quebra "ciwfoo<Esc>" em ["c","i","w","f","o","o","<Esc>"]. */
export const tokens = (sol: string): string[] =>
  sol.match(/<(?:C-.|Esc|CR|Space|BS|Tab|lt)>|[^]/g) ?? []

/** A tecla de um evento do navegador, na mesma notação. */
export function keyName(e: { key: string; ctrlKey: boolean }): string {
  if (e.ctrlKey) return `<C-${e.key.toLowerCase()}>`
  const named: Record<string, string> = { Escape: '<Esc>', Enter: '<CR>', Backspace: '<BS>', ' ': '<Space>', ArrowLeft: '<Left>', ArrowDown: '<Down>', ArrowUp: '<Up>', ArrowRight: '<Right>' }
  return named[e.key] ?? (e.key.length > 1 ? `<${e.key}>` : e.key)
}

export const par = (sol: string) => tokens(sol).length
