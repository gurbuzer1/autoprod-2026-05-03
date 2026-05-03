import Link from 'next/link'

interface ProjectCardProps {
  id: string
  name: string
  slug: string
  github_repo?: string
  alertCount?: number
}

export default function ProjectCard({
  name,
  slug,
  github_repo,
  alertCount,
}: ProjectCardProps) {
  return (
    <div className="group bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors flex flex-col gap-3">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-zinc-100 text-sm leading-tight truncate">{name}</h3>
        {typeof alertCount === 'number' && alertCount > 0 && (
          <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-red-900/60 border border-red-700 px-2 py-0.5 text-xs font-medium text-red-300">
            {alertCount} alert{alertCount !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Repo badge */}
      {github_repo ? (
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <svg className="h-3.5 w-3.5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
          </svg>
          <span className="truncate">{github_repo}</span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 text-xs text-zinc-600">
          <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
          </svg>
          <span>No repo connected</span>
        </div>
      )}

      {/* Slug */}
      <p className="text-xs font-mono text-zinc-600 truncate">{slug}</p>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-auto pt-1">
        <Link
          href={`/dashboard/projects/${slug}`}
          className="inline-flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition-colors"
        >
          Open
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
        {typeof alertCount === 'number' && alertCount > 0 && (
          <Link
            href={`/dashboard/projects/${slug}/alerts`}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-800/60 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-900/20 transition-colors"
          >
            View alerts
          </Link>
        )}
      </div>
    </div>
  )
}
