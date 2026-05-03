import { createHash, randomBytes, timingSafeEqual } from 'crypto'

export function generateApiKey(): string {
  const bytes = randomBytes(32).toString('hex')
  return `ck_${bytes}`
}

export function hashApiKey(key: string): string {
  return createHash('sha256').update(key).digest('hex')
}

export function verifyApiKey(key: string, hash: string): boolean {
  const keyHash = hashApiKey(key)
  try {
    return timingSafeEqual(Buffer.from(keyHash, 'hex'), Buffer.from(hash, 'hex'))
  } catch {
    return false
  }
}
