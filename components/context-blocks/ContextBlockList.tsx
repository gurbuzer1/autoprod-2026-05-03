'use client'

import { useState } from 'react'
import ContextBlock, { type Block } from './ContextBlock'
import BlockEditorSheet from './BlockEditorSheet'

const CATEGORY_ORDER = ['stack', 'conventions', 'file-layout', 'forbidden', 'naming'] as const
type Category = typeof CATEGORY_ORDER[number]

const CATEGORY_LABELS: Record<string, string> = {
  stack: 'Stack',
  conventions: 'Conventions',
  'file-layout': 'File Layout',
  forbidden: 'Forbidden',
  naming: 'Naming',
}

interface ContextBlockListProps {
  blocks: Block[]
  projectSlug: string
  onMutate: () => void
  onAddBlock: () => void
}

export default function ContextBlockList({
  blocks,
  projectSlug,
  onMutate,
  onAddBlock,
}: ContextBlockListProps) {
  const [editingBlock, setEditingBlock] = useState<Block | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  // Group blocks by category preserving CATEGORY_ORDER
  const grouped = new Map<string, Block[]>()
  for (const cat of CATEGORY_ORDER) {
    grouped.set(cat, [])
  }
  for (const block of blocks) {
    const existing = grouped.get(block.category)
    if (existing) {
      existing.push(block)
    } else {
      grouped.set(block.category, [block])
    }
  }

  async function handleDelete(block: Block) {
    await fetch(`/api/projects/${projectSlug}/blocks/${block.id}`, {
      method: 'DELETE',
    })
    onMutate()
  }

  function handleEdit(block: Block) {
    setEditingBlock(block)
    setSheetOpen(true)
  }

  function handleSheetClose() {
    setSheetOpen(false)
    setEditingBlock(null)
  }

  const totalBlocks = blocks.length

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-zinc-100">
          Context Blocks
          {totalBlocks > 0 && (
            <span className="ml-2 text-sm font-normal text-zinc-500">
              ({totalBlocks} block{totalBlocks !== 1 ? 's' : ''})
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={onAddBlock}
          className="inline-flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Block
        </button>
      </div>

      {totalBlocks === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-700 px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800">
            <svg className="h-5 w-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-zinc-300 mb-1">No context blocks yet</p>
          <p className="text-xs text-zinc-600 mb-4">
            Add blocks to define your project conventions for AI agents.
          </p>
          <button
            type="button"
            onClick={onAddBlock}
            className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-200 transition-colors"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add your first block
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(grouped.entries()).map(([category, catBlocks]) => {
            if (catBlocks.length === 0) return null
            const label = CATEGORY_LABELS[category] ?? category
            return (
              <section key={category}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                    {label}
                  </span>
                  <span className="h-px flex-1 bg-zinc-800" />
                  <span className="text-xs text-zinc-600">
                    {catBlocks.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {catBlocks.map((block) => (
                    <ContextBlock
                      key={block.id}
                      block={block}
                      onEdit={() => handleEdit(block)}
                      onDelete={() => handleDelete(block)}
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}

      <BlockEditorSheet
        open={sheetOpen}
        onClose={handleSheetClose}
        projectSlug={projectSlug}
        block={editingBlock ?? undefined}
        onSaved={() => {
          onMutate()
          handleSheetClose()
        }}
      />
    </div>
  )
}
