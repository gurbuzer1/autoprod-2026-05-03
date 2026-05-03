const CATEGORY_ORDER = ['stack', 'conventions', 'file-layout', 'forbidden', 'naming'] as const

const CATEGORY_LABELS: Record<string, string> = {
  stack: 'Stack',
  conventions: 'Conventions',
  'file-layout': 'File Layout',
  forbidden: 'Forbidden',
  naming: 'Naming',
}

type Block = {
  category: string
  content: string
}

export function renderContextBlock(
  projectName: string,
  blocks: Block[],
  version: number
): string {
  const sections: string[] = []

  sections.push(`# ContextKit: ${projectName} (v${version})`)
  sections.push('')

  // Group blocks by category, preserving order
  const grouped = new Map<string, Block[]>()
  for (const cat of CATEGORY_ORDER) {
    grouped.set(cat, [])
  }

  for (const block of blocks) {
    const existing = grouped.get(block.category)
    if (existing) {
      existing.push(block)
    } else {
      // Unknown category — append at end
      grouped.set(block.category, [block])
    }
  }

  for (const [category, catBlocks] of grouped) {
    if (catBlocks.length === 0) continue

    const label = CATEGORY_LABELS[category] ?? category
    sections.push(`## ${label}`)
    sections.push('')

    for (const block of catBlocks) {
      sections.push(block.content.trim())
      sections.push('')
    }
  }

  sections.push('---')
  sections.push('# End ContextKit context block')

  return sections.join('\n')
}
