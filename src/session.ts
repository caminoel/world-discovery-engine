import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { brands } from './catalog'
import { blank, type Notebook } from './notebook'

export async function query<T>(input?: object, path = '/api/notebook'): Promise<T> {
  const response = await fetch(path, {
    method: input ? 'POST' : 'GET',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
    ...(input && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) }),
  })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

export function useNotebook() {
  const [session, setSession] = useState<Notebook>({})
  const [state, setState] = useState<'loading' | 'ready' | 'saving' | 'error' | 'conflict'>('loading')
  const busy = useRef(false)
  function read(id: string) {
    return session[id] ?? blank
  }
  async function sync(input?: object) {
    if (busy.current) return false
    busy.current = true
    setState(input ? 'saving' : 'loading')
    try {
      setSession(await query<Notebook>(input))
      setState('ready')
      return true
    } catch (error) {
      setState(error instanceof Error && error.message === '409' ? 'conflict' : 'error')
      return false
    } finally {
      busy.current = false
    }
  }
  useEffect(() => {
    function refresh() {
      if (!document.hidden) void sync()
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])
  const assigned = (id: string, brand: string) => read(id).actions.includes('brand:' + brand)
  const inBank = (id: string) =>
    brands.some((b) => assigned(id, b.id)) || read(id).actions.includes('Product Opportunity')
  return { read, sync, state, assigned, inBank }
}

// Browser entries retain their own scroll position and triggering control.
export function useTrail() {
  const [route, setRoute] = useState(() => location.hash.slice(1) || 'discover')
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    function restore() {
      if (!mayLeave()) {
        history.pushState({ internal: true }, '', '#' + route)
        return
      }
      setRoute(location.hash.slice(1) || 'discover')
      requestAnimationFrame(() => {
        const state = history.state
        const trigger = Array.from(document.querySelectorAll('main button')).find(
          (b) => b.textContent === state?.focus,
        )
        const element = trigger ?? document.querySelector('h1')
        if (element instanceof HTMLElement) element.focus({ preventScroll: true })
        window.scrollTo(0, state?.y ?? 0)
      })
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [route])
  const mayLeave = () => window.dispatchEvent(new Event('leave-research', { cancelable: true }))
  function go(
    to: string,
    initial?:
      { comparison: { month: number; overview: boolean } } | { dailyBranch: true } | { dailyAtlas: true },
  ) {
    if (!mayLeave()) return
    const focus = document.activeElement?.closest('button')
    history.replaceState(
      {
        ...history.state,
        y: scrollY,
        focus: focus?.closest('dialog, [data-private], .research, .caseList, .ed')
          ? null
          : focus?.textContent || null,
      },
      '',
    )
    history.pushState({ internal: true, ...initial }, '', '#' + to)
    setRoute(to)
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.querySelector('h1')?.focus({ preventScroll: true })
    })
  }
  return { route, go, back: () => (history.state?.internal ? history.back() : go('discover')) }
}
