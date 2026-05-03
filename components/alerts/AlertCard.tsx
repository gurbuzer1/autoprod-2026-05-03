'use client'

import { useState } from 'react'

export interface Alert {
  id: string
  violationText: string
  suggestion?: string | null
  resolved: boolean
  createdAt: string
}

interface AlertCardProps {
  alert: Alert
  projectSlug: string
  onResolve: () => void
}

export default function AlertCard({ alert, projectSlug, onResolve }: AlertCardProps) {
  const [resolving, setResolving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleResolve() {
    setResolving(true)
    setError(null)
    try {
      const res = await fetch(`/api/projects/${projectSlug}/alerts/${alert.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolved: true }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error ?? 'Failed to resolve alert')
      }
      onResolve()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setResolving(false)
    }
  }

  const formattedDate = new Date(alert.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        alert.resolved
          ? 'border-zinc-800 bg-zinc-900/30 opacity-60'
          : 'border-amber-800/50 bg-amber-950/20'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Status + Date */}
          <div className="flex items-center gap-2 mb-2">
            {alert.resolved ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-500">
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Resolved
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-900/60 border border-amber-700/50 px-2 py-0.5 text-xs font-medium text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                Open
              </span>
            )}
            <span className="text-xs text-zinc-600">{formattedDate}</span>
          </div>

          {/* Violation text */}
          <p className="text-sm text-zinc-200 leading-relaxed mb-2">{alert.violationText}</p>

          {/* Suggestion */}
          {alert.suggestion && (
            <div className="mt-2 rounded-md border border-zinc-700/60 bg-zinc-900 px-3 py-2">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-1">
                Suggestion
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed">{alert.suggestion}</p>
            </div>
          )}

          {error && (
            <p className="mt-2 text-xs text-red-400">{error}</p>
          )}
        </div>

        {/* Resolve button */}
        {!alert.resolved && (
          <button
            type="button"
            onClick={handleResolve}
            disabled={resolving}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {resolving ? (
              <>
                <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                Resolving…
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Resolve
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
