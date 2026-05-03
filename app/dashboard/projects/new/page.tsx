'use client'

import { useRouter } from 'next/navigation'
import ProjectForm from '../../../../components/projects/ProjectForm'

export default function NewProjectPage() {
  const router = useRouter()

  async function handleSubmit(data: { name: string; slug: string; githubRepo?: string }) {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body?.error ?? 'Failed to create project')
    }

    router.push(`/dashboard/projects/${data.slug}`)
  }

  return (
    <div className="px-6 py-10 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-100">New Project</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Create a project to start defining and sharing your coding conventions.
        </p>
      </div>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <ProjectForm onSubmit={handleSubmit} />
      </div>
    </div>
  )
}
