import { tr } from './lang'
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
export const secs = (ms: number) => (ms / 1000).toFixed(1).replace('.', tr(',', '.'))
