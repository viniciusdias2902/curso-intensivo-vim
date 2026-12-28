import { createContext } from 'react'
import type { Session } from '../app/session'

export const SessionContext = createContext<Session | null>(null)
