'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { projectSchema } from '../../lib/validators'
import type { z } from 'zod'

type ProjectFormData = z.infer<typeof projectSchema>

interface ProjectFormProps {
  onSubmit: (data: ProjectFormData) => Promise<void>
  defaultValues?: Partial<ProjectFormData>
}

export default function ProjectForm({ onSubmit, defaultValues }: ProjectFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: defaultValues ?? {},
  })

  const nameValue = watch('name')

  // Auto-derive slug from name
  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
    register('name').onChange(e)
    if (!defaultValues?.slug) {
      const derived = raw
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
      setValue('slug', derived, { shouldValidate: true })
    }
  }

  async function onValid(data: ProjectFormData) {
    setSubmitError(null)
    try {
      await onSubmit(data)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className="space-y-5">
      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-200 mb-1.5">
          Project Name <span className="text-red-400">*</span>
        </label>
        <input
          id="name"
          type="text"
          placeholder="My Awesome App"
          {...register('name')}
          onChange={handleNameChange}
          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
        />
        {errors.name && (
          <p className="mt-1.5 text-xs text-red-400">{errors.name.message}</p>
        )}
      </div>

      {/* Slug */}
      <div>
        <label htmlFor="slug" className="block text-sm font-medium text-zinc-200 mb-1.5">
          Slug <span className="text-red-400">*</span>
        </label>
        <div className="flex items-center rounded-md border border-zinc-700 bg-zinc-950 focus-within:border-zinc-500 focus-within:ring-1 focus-within:ring-zinc-500 transition-colors overflow-hidden">
          <span className="pl-3 pr-1 text-sm text-zinc-600 select-none shrink-0">/api/context/</span>
          <input
            id="slug"
            type="text"
            placeholder="my-awesome-app"
            {...register('slug')}
            className="flex-1 bg-transparent py-2 pr-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
          />
        </div>
        {errors.slug && (
          <p className="mt-1.5 text-xs text-red-400">{errors.slug.message}</p>
        )}
        <p className="mt-1 text-xs text-zinc-600">
          Lowercase letters, numbers, and hyphens only.
        </p>
      </div>

      {/* GitHub Repo */}
      <div>
        <label htmlFor="githubRepo" className="block text-sm font-medium text-zinc-200 mb-1.5">
          GitHub Repository{' '}
          <span className="text-zinc-500 font-normal">(optional)</span>
        </label>
        <input
          id="githubRepo"
          type="text"
          placeholder="owner/repo"
          {...register('githubRepo')}
          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
        />
        {errors.githubRepo && (
          <p className="mt-1.5 text-xs text-red-400">{errors.githubRepo.message}</p>
        )}
        <p className="mt-1 text-xs text-zinc-600">
          Required for Diff Alerts. Format: <code className="font-mono">owner/repo</code>
        </p>
      </div>

      {/* Submit error */}
      {submitError && (
        <div className="rounded-md border border-red-800 bg-red-950/30 px-3 py-2.5 text-sm text-red-400">
          {submitError}
        </div>
      )}

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? 'Creating…' : 'Create Project'}
        </button>
      </div>
    </form>
  )
}
