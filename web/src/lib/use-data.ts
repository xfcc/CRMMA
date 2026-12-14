import { useEffect, useState, type DependencyList } from "react"

export function useData<T>(loader: () => Promise<T>, dependencies: DependencyList, delayMs = 0) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    const load = () => loader()
      .then((result) => active && setData(result))
      .catch((reason) => active && setError(reason instanceof Error ? reason : new Error(String(reason))))
      .finally(() => active && setLoading(false))
    const timer = delayMs ? setTimeout(load, delayMs) : undefined
    // A discarded effect (including StrictMode's first mount) should not issue a request.
    if (!delayMs) queueMicrotask(() => { if (active) void load() })
    return () => { active = false; clearTimeout(timer) }
    // The caller explicitly controls reload dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, revision, delayMs])

  return { data, error, loading, retry: () => setRevision((value) => value + 1) }
}
