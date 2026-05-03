'use client'

import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return r.json()
  })

export function useProjects() {
  return useSWR('/api/projects', fetcher)
}

export function useProject(slug: string) {
  return useSWR(slug ? `/api/projects/${slug}` : null, fetcher)
}

export function useAlerts(slug: string) {
  return useSWR(slug ? `/api/projects/${slug}/alerts` : null, fetcher)
}
