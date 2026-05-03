import AlertCard, { type Alert } from './AlertCard'

interface AlertListProps {
  alerts: Alert[]
  projectSlug: string
  onMutate: () => void
}

export default function AlertList({ alerts, projectSlug, onMutate }: AlertListProps) {
  const openAlerts = alerts.filter((a) => !a.resolved)
  const resolvedAlerts = alerts.filter((a) => a.resolved)

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 px-6 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800">
          <svg className="h-5 w-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-zinc-300 mb-1">No violations detected yet</p>
        <p className="text-xs text-zinc-600 max-w-xs">
          ContextKit will flag pull requests that violate your defined conventions. Open a PR
          to test it.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {openAlerts.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-500">
              Open
            </span>
            <span className="h-px flex-1 bg-zinc-800" />
            <span className="text-xs text-zinc-600">{openAlerts.length}</span>
          </div>
          <div className="space-y-3">
            {openAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                projectSlug={projectSlug}
                onResolve={onMutate}
              />
            ))}
          </div>
        </section>
      )}

      {resolvedAlerts.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
              Resolved
            </span>
            <span className="h-px flex-1 bg-zinc-800" />
            <span className="text-xs text-zinc-600">{resolvedAlerts.length}</span>
          </div>
          <div className="space-y-3">
            {resolvedAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                projectSlug={projectSlug}
                onResolve={onMutate}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
