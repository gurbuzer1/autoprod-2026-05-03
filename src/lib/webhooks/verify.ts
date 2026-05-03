import { timingSafeEqual, createHmac } from 'crypto'

export function verifyGitHubSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  if (!signature) return false

  // GitHub sends "sha256=<hex-digest>"
  const prefix = 'sha256='
  if (!signature.startsWith(prefix)) return false

  const receivedHex = signature.slice(prefix.length)
  const expectedHex = createHmac('sha256', secret).update(payload, 'utf8').digest('hex')

  try {
    return timingSafeEqual(
      Buffer.from(receivedHex, 'hex'),
      Buffer.from(expectedHex, 'hex')
    )
  } catch {
    // Buffer lengths mismatch means invalid signature
    return false
  }
}
