type Convention = {
  category: string
  content: string
}

type Violation = {
  violation: string
  suggestion: string
}

/**
 * Extract forbidden patterns from convention content.
 * Looks for phrases like "no <word>", "never <word>", "forbidden: <word>".
 */
function extractForbiddenPatterns(conventions: Convention[]): string[] {
  const patterns: string[] = []

  const forbiddenRegexes = [
    /\bno\s+([`'"]?[\w.-]+[`'"]?)/gi,
    /\bnever\s+(?:use\s+)?([`'"]?[\w.-]+[`'"]?)/gi,
    /\bforbidden:\s*([`'"]?[\w.-]+[`'"]?)/gi,
    /\bdo\s+not\s+(?:use\s+)?([`'"]?[\w.-]+[`'"]?)/gi,
    /\bavoid\s+([`'"]?[\w.-]+[`'"]?)/gi,
  ]

  for (const convention of conventions) {
    for (const regex of forbiddenRegexes) {
      regex.lastIndex = 0
      let match: RegExpExecArray | null
      while ((match = regex.exec(convention.content)) !== null) {
        const pattern = match[1].replace(/[`'"]/g, '').toLowerCase().trim()
        if (pattern.length > 1 && !patterns.includes(pattern)) {
          patterns.push(pattern)
        }
      }
    }
  }

  return patterns
}

/**
 * Build a suggestion message for a violated pattern by looking for context
 * in the conventions text.
 */
function buildSuggestion(pattern: string, conventions: Convention[]): string {
  for (const convention of conventions) {
    const lowerContent = convention.content.toLowerCase()
    if (lowerContent.includes(pattern)) {
      // Find the sentence containing the pattern
      const sentences = convention.content.split(/[.\n]/)
      for (const sentence of sentences) {
        if (sentence.toLowerCase().includes(pattern)) {
          const trimmed = sentence.trim()
          if (trimmed.length > 0) {
            return `Convention from [${convention.category}]: ${trimmed}`
          }
        }
      }
    }
  }
  return `Usage of "${pattern}" is not allowed per project conventions.`
}

export function processDiff(
  addedLines: string[],
  conventions: Convention[]
): Violation[] {
  const violations: Violation[] = []
  const forbiddenPatterns = extractForbiddenPatterns(conventions)

  if (forbiddenPatterns.length === 0 || addedLines.length === 0) {
    return violations
  }

  const seenViolations = new Set<string>()

  for (const line of addedLines) {
    const lowerLine = line.toLowerCase()

    for (const pattern of forbiddenPatterns) {
      // Match whole-word occurrences to reduce false positives
      const wordBoundaryRegex = new RegExp(`\\b${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
      if (wordBoundaryRegex.test(lowerLine)) {
        const violationKey = `${pattern}::${line.trim()}`
        if (!seenViolations.has(violationKey)) {
          seenViolations.add(violationKey)
          violations.push({
            violation: `Forbidden pattern "${pattern}" found in added line: ${line.trim()}`,
            suggestion: buildSuggestion(pattern, conventions),
          })
        }
      }
    }
  }

  return violations
}
