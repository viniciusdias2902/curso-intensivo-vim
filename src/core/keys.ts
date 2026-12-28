/** Quebra "ciwfoo<Esc>" em ["c","i","w","f","o","o","<Esc>"]. */
export const tokens = (sol: string): string[] =>
  sol.match(/<(?:C-.|Esc|CR|Space|BS|Tab|lt)>|[^]/g) ?? []

export const par = (sol: string) => tokens(sol).length
