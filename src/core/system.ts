/** O sistema da pessoa e os trechos do manual que servem a ele. */
export type System = 'macos' | 'windows' | 'linux'
export const systems: { id: System; name: string }[] = [{ id: 'macos', name: 'macOS' }, { id: 'windows', name: 'Windows' }, { id: 'linux', name: 'Linux' }]

/** Pelo que o navegador informa. Um iPhone ou iPad conta como macOS, que deve ser o computador da pessoa. */
export const systemOf = (agent: string): System => /windows/i.test(agent) ? 'windows' : /mac|iphone|ipad/i.test(agent) ? 'macos' : 'linux'

/** Deixa só o que vale para um sistema. Um trecho marcado começa com "::: windows" ou "::: macos linux" e termina com ":::". */
export function forSystem(text: string, system: System) {
  return text.replace(/^::: (.+)\n([^]*?)\n^:::$\n?/gm, (_, names: string, body: string) => (names.split(' ').includes(system) ? body + '\n' : ''))
}
