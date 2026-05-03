'use client'

import { useState, useCallback } from 'react'

interface CopyContextBannerProps {
  projectSlug: string
  version?: number
  tokenCount?: number
}

function getPublicUrl(projectSlug: string): string {
  if (typeof window === 'undefined') return `/api/context/${projectSlug}`
  return `${window.location.origin}/api/context/${projectSlug}`
}

export default function CopyContextBanner({
  projectSlug,
  version,
  tokenCount,
}: CopyContextBannerProps) {
  const [urlCopied, setUrlCopied] = useState(false)
  const [contextCopied, setContextCopied] = useState(false)
  const [fetchingContext, setFetchingContext] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const publicUrl = getPublicUrl(projectSlug)

  const copyToClipboard = useCallback(async (text: string) => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
    } else {
      // Fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.left = '-9999px'
      document.body.appendChild(ta)
      ta.focus()
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
  }, [])

  async function handleCopyUrl() {
    try {
      await copyToClipboard(publicUrl)
      setUrlCopied(true)
      setTimeout(() => setUrlCopied(false), 2000)
    } catch {
      // Silently fail — browser restriction
    }
  }

  async function handleCopyContext() {
    setFetchingContext(true)
    setFetchError(null)
    try {
      const res = await fetch(publicUrl)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      await copyToClipboard(text)
      setContextCopied(true)
      setTimeout(() => setContextCopied(false), 2000)
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to fetch context')
    } finally {
      setFetchingContext(false)
    }
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-zinc-200">Public Context URL</h3>
          {version != null && (
            <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
              v{version}
            </span>
          )}
          {tokenCount != null && (
            <span className="rounded-full border border-emerald-800 bg-emerald-950/40 px-2 py-0.5 text-xs text-emerald-400">
              ~{tokenCount.toLocaleString()} tokens
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* URL input */}
        <div className="flex-1 min-w-0 flex items-center rounded-md border border-zinc-700 bg-zinc-950 overflow-hidden">
          <input
            type="text"
            readOnly
            value={publicUrl}
            className="flex-1 min-w-0 bg-transparent px-3 py-2 text-xs font-mono text-zinc-400 focus:outline-none truncate"
            onFocus={(e) => e.target.select()}
          />
          {/* Copy URL icon button */}
          <button
            type="button"
            onClick={handleCopyUrl}
            title="Copy URL"
            className="flex items-center justify-center h-8 w-9 shrink-0 border-l border-zinc-700 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            {urlCopied ? (
              <svg className="h-3.5 w-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
              </svg>
            )}
          </button>
        </div>

        {/* Copy Context button */}
        <button
          type="button"
          onClick={handleCopyContext}
          disabled={fetchingContext}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-md bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          {fetchingContext ? (
            <>
              <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              Fetching…
            </>
          ) : contextCopied ? (
            <>
              <svg className="h-3.5 w-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 00-9-9z" />
              </svg>
              Copy Context
            </>
          )}
        </button>
      </div>

      {fetchError && (
        <p className="mt-2 text-xs text-red-400">
          Could not fetch context: {fetchError}. The project may have no blocks yet.
        </p>
      )}

      <p className="mt-2.5 text-xs text-zinc-600">
        Paste this URL into your AI agent system prompt, or use{' '}
        <span className="font-mono text-zinc-500">Copy Context</span> to paste the full
        rendered block directly.
      </p>
    </div>
  )
}
