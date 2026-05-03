'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { useProject } from '../../../../lib/hooks'
import ProjectHeader from '../../../../components/projects/ProjectHeader'
import CopyContextBanner from '../../../../components/copy/CopyContextBanner'
import ContextBlockList from '../../../../components/context-blocks/ContextBlockList'
import BlockEditorSheet from '../../../../components/context-blocks/BlockEditorSheet'

export default function ProjectPage() {
  const params = useParams()
  const slug = params.id as string
  const { data, isLoading, error, mutate } = useProject(slug)
  const [sheetOpen, setSheetOpen] = useState(false)

  const project = data?.project ?? null
  const blocks: Array<{
    id: string
    category: string
    content: string
    position: number
  }> = data?.blocks ?? []

  if (isLoading) {
    return (
      <div className="px-6 py-10 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-zinc-800 rounded w-1/3" />
          <div className="h-20 bg-zinc-800 rounded" />
          <div className="h-40 bg-zinc-800 rounded" />
        </div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="px-6 py-10 max-w-4xl mx-auto">
        <div className="rounded-lg border border-red-800 bg-red-950/30 px-4 py-3 text-sm text-red-400">
          {error ? 'Failed to load project. Please refresh.' : 'Project not found.'}
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 py-10 max-w-4xl mx-auto">
      <ProjectHeader
        name={project.name}
        slug={project.slug}
        githubRepo={project.githubRepo}
      />

      <div className="mt-6">
        <CopyContextBanner
          projectSlug={slug}
          version={data?.latestVersion}
          tokenCount={data?.tokenCount}
        />
      </div>

      <div className="mt-8">
        <ContextBlockList
          blocks={blocks}
          projectSlug={slug}
          onMutate={() => mutate()}
          onAddBlock={() => setSheetOpen(true)}
        />
      </div>

      <BlockEditorSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        projectSlug={slug}
        onSaved={() => {
          mutate()
          setSheetOpen(false)
        }}
      />
    </div>
  )
}
