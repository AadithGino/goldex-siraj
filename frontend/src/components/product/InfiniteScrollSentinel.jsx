import { useEffect, useRef } from 'react'

/**
 * Fires onLoadMore when the sentinel enters the viewport (infinite scroll).
 */
export function InfiniteScrollSentinel({
  enabled = true,
  hasMore = false,
  isLoading = false,
  onLoadMore,
  rootMargin = '400px',
  loadingLabel = 'Loading more…',
}) {
  const ref = useRef(null)

  useEffect(() => {
    if (!enabled || !hasMore || isLoading || typeof onLoadMore !== 'function') return undefined
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onLoadMore()
      },
      { root: null, rootMargin, threshold: 0 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, hasMore, isLoading, onLoadMore, rootMargin])

  if (!enabled || !hasMore) return null

  return (
    <div
      ref={ref}
      className="flex min-h-12 items-center justify-center py-6 text-sm text-muted"
      aria-hidden={isLoading ? undefined : true}
    >
      {isLoading ? loadingLabel : null}
    </div>
  )
}
