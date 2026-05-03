'use client'

import { useParams } from 'next/navigation'
import { useProject, useAlerts } from '../../../../../lib/hooks'
import AlertList from '../../../../../components/alerts/AlertList'
import ConnectGitHubBanner from '../../../../../components/alerts/ConnectGitHubBanner'

export default function AlertsPage() {
  const params = useParams()
  const slug = params.id as string

  const { data: projectData, isLoading: projectLoading } = useProject(slug)
  const { data: alertsData, isLoading: alertsLoading, mutate } = useAlerts(slug)

  const project = projectData?.project ?? null
  const alerts: Array<{
    id: string
    violationText: string
    suggestion?: string
    resolved: boolean
    createdAt: string
  }> = alertsData?.alerts ?? []

  const isLoading = projectLoading || alertsLoading

  if (isLoading) {
    return (
      <div className="px-6 py-10 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-zinc-800 rounded w-1/3" />
          <div className="h-24 bg-zinc-800 rounded" />
          <div className="h-24 bg-zinc-800 rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 py-10 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-100">Convention Violations</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Alerts triggered when pull requests violate your defined conventions.
        </p>
      </div>

      {project && !project.githubRepo && (
        <div className="mb-6">
          <ConnectGitHubBanner />
        </div>
      )}

      {project && project.githubRepo && (
        <AlertList
          alerts={alerts}
          projectSlug={slug}
          onMutate={() => mutate()}
        />
      )}
    </div>
  )
}
