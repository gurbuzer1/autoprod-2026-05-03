import { get_encoding } from 'js-tiktoken'

// Use cl100k_base — the encoding used by GPT-4 and most modern models
const enc = get_encoding('cl100k_base')

export function countTokens(text: string): number {
  const tokens = enc.encode(text)
  return tokens.length
}

export function trimToLimit(text: string, maxTokens: number): string {
  const tokens = enc.encode(text)
  if (tokens.length <= maxTokens) {
    return text
  }

  // Trim tokens and decode back to string
  const trimmed = tokens.slice(0, maxTokens)
  const decoder = new TextDecoder()
  return decoder.decode(enc.decode(trimmed))
}
