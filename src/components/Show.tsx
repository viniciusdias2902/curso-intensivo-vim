import { useParams, useRouter } from '@tanstack/react-router'
import { useContext, useLayoutEffect } from 'react'
import type { Page } from '../app/page'
import { SessionContext } from './SessionContext'

let previous = '/'

/** Abre uma página na sessão. Não desenha nada: as janelas já estão na tela. */
export function Show({ page }: { page: (id: string, from: string) => Page }) {
  const session = useContext(SessionContext)!
  const { id = '' } = useParams({ strict: false }) as { id?: string }
  const { pathname } = useRouter().state.location
  useLayoutEffect(() => {
    session.open(page(id, previous))
    return () => { previous = pathname }
  }, [session, page, id, pathname])
  return null
}
