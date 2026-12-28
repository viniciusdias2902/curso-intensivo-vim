import { useParams, useRouter } from '@tanstack/react-router'
import { useContext, useLayoutEffect } from 'react'
import type { Page } from '../app/page'
import { SessionContext } from './SessionContext'

let last = '/'
/** O último exercício, jogo ou lição aberto. */
export const lastPath = () => last

/** Abre uma página na sessão. Não desenha nada: as janelas já estão na tela. */
export function Show({ page }: { page: (id: string) => Page | null }) {
  const session = useContext(SessionContext)!
  const { id = '' } = useParams({ strict: false }) as { id?: string }
  const router = useRouter(), { pathname } = router.state.location
  useLayoutEffect(() => {
    const p = page(id)
    // Um endereço que não existe volta para a lista de onde ele viria.
    if (!p) return router.history.replace(pathname.startsWith('/pratica') ? '/pratica' : '/')
    last = pathname
    session.open(p)
  }, [session, page, id, pathname, router])
  return null
}
