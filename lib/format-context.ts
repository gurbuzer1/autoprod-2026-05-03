const CATEGORY_ORDER = [
  'stack',
  'conventions',
  'file-layout',
  'forbidden',
  'naming',
] as const

const CATEGORY_LABELS: Record<string, string> = {
  stack: 'Stack',
  conventions: 'Conventions',
  'file-layout': 'File Layout',
  forbidden: 'Forbidden',
  naming: 'Naming',
}

export function formatContextForCopy(
  blocks: { category: string; content: string }[],
  projectName: string,
  version = 1
): string {
  const sections: string[] = []

  sections.push(`# ContextKit: ${projectName} (v${version})`)
  sections.push('')

  // Group blocks by category preserving canonical order
  const grouped = new Map<string, { category: string; content: string }[]>()
  for (const cat of CATEGORY_ORDER) {
    grouped.set(cat, [])
  }

  for (const block of blocks) {
    const existing = grouped.get(block.category)
    if (existing) {
      existing.push(block)
    } else {
      // Unknown category — append at end with its own bucket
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
