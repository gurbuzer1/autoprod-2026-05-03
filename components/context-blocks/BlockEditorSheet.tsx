'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { blockSchema } from '../../lib/validators'
import type { z } from 'zod'
import type { Block } from './ContextBlock'

type BlockFormData = z.infer<typeof blockSchema>

const CATEGORY_OPTIONS: { value: BlockFormData['category']; label: string }[] = [
  { value: 'stack', label: 'Stack' },
  { value: 'conventions', label: 'Conventions' },
  { value: 'file-layout', label: 'File Layout' },
  { value: 'forbidden', label: 'Forbidden' },
  { value: 'naming', label: 'Naming' },
]

interface BlockEditorSheetProps {
  open: boolean
  onClose: () => void
  projectSlug: string
  block?: Block
  onSaved: () => void
}

export default function BlockEditorSheet({
  open,
  onClose,
  projectSlug,
  block,
  onSaved,
}: BlockEditorSheetProps) {
  const [saveError, setSaveError] = useState<string | null>(null)
  const isEditing = !!block

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BlockFormData>({
    resolver: zodResolver(blockSchema),
    defaultValues: {
      category: 'conventions',
      content: '',
    },
  })

  // Reset form when block or open state changes
  useEffect(() => {
    if (open) {
      reset({
        category: (block?.category as BlockFormData['category']) ?? 'conventions',
        content: block?.content ?? '',
      })
      setSaveError(null)
    }
  }, [open, block, reset])

  // Close on Escape key
  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  async function onValid(data: BlockFormData) {
    setSaveError(null)
    try {
      const url = isEditing
        ? `/api/projects/${projectSlug}/blocks/${block!.id}`
        : `/api/projects/${projectSlug}/blocks`
      const method = isEditing ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error ?? 'Failed to save block')
      }

      onSaved()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  if (!open) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? 'Edit context block' : 'Add context block'}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-zinc-900 border-l border-zinc-800 shadow-2xl"
        style={{ animation: 'slideInFromRight 0.2s ease-out' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-100">
            {isEditing ? 'Edit Block' : 'Add Context Block'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center h-8 w-8 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onValid)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-zinc-200 mb-1.5">
                Category <span className="text-red-400">*</span>
              </label>
              <select
                id="category"
                {...register('category')}
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1.5 text-xs text-red-400">{errors.category.message}</p>
              )}
            </div>

            {/* Content */}
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-zinc-200 mb-1.5">
                Content <span className="text-red-400">*</span>
              </label>
              <textarea
                id="content"
                rows={12}
                placeholder={`Describe your conventions here. For example:\n\n- Use TypeScript for all new files\n- Prefer named exports over default exports\n- Use Zod for runtime validation`}
                {...register('content')}
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors resize-none leading-relaxed"
              />
              {errors.content && (
                <p className="mt-1.5 text-xs text-red-400">{errors.content.message}</p>
              )}
              <p className="mt-1 text-xs text-zinc-600">
                Markdown supported. This text will be injected verbatim into agent prompts.
              </p>
            </div>

            {saveError && (
              <div className="rounded-md border border-red-800 bg-red-950/30 px-3 py-2.5 text-sm text-red-400">
                {saveError}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-800 bg-zinc-900">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Block'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes slideInFromRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  )
}
