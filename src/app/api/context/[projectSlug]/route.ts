import { NextRequest, NextResponse } from 'next/server'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { db } from '@/lib/db'
import { projects, contextSnapshots } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { verifyApiKey } from '@/lib/utils/apiKey'

export const runtime = 'nodejs'

// Initialize rate limiter — 60 requests per minute per identifier
const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(60, '1 m'),
  prefix: 'contextkit:ratelimit',
})

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ projectSlug: string }> }
) {
  const { projectSlug } = await params

  // Extract API key from Authorization: Bearer <key> or X-ContextKit-Token: <key>
  let apiKey: string | null = null

  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    apiKey = authHeader.slice(7).trim()
  }

  if (!apiKey) {
    const tokenHeader = req.headers.get('x-contextkit-token')
    if (tokenHeader) {
      apiKey = tokenHeader.trim()
    }
  }

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Missing API key. Provide Authorization: Bearer <key> or X-ContextKit-Token: <key>' },
      { status: 401 }
    )
  }

  // Rate limit by API key prefix (first 16 chars) to avoid logging the full key
  const rateLimitId = apiKey.slice(0, 16)
  const { success, limit, remaining, reset } = await ratelimit.limit(rateLimitId)

  if (!success) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Max 60 requests per minute.' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': String(limit),
          'X-RateLimit-Remaining': String(remaining),
          'X-RateLimit-Reset': String(reset),
        },
      }
    )
  }

  // Look up project by slug (public endpoint — no auth required beyond API key)
  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.slug, projectSlug))
    .limit(1)

  if (projectRows.length === 0) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const project = projectRows[0]

  // Verify API key against stored hash
  if (!project.apiKeyHash || !verifyApiKey(apiKey, project.apiKeyHash)) {
    return NextResponse.json({ error: 'Invalid API key' }, { status: 403 })
  }

  // Fetch latest snapshot
  const snapshots = await db
    .select()
    .from(contextSnapshots)
    .where(eq(contextSnapshots.projectId, project.id))
    .orderBy(desc(contextSnapshots.version))
    .limit(1)

  if (snapshots.length === 0) {
    return NextResponse.json(
      { error: 'No context snapshot available for this project. Add context blocks and publish a snapshot first.' },
      { status: 404 }
    )
  }

  const snapshot = snapshots[0]

  return NextResponse.json(
    {
      projectSlug,
      version: snapshot.version,
      tokenCount: snapshot.tokenCount,
      renderedText: snapshot.renderedText,
      pushedVia: snapshot.pushedVia,
      createdAt: snapshot.createdAt,
    },
    {
      headers: {
        'X-RateLimit-Limit': String(limit),
        'X-RateLimit-Remaining': String(remaining),
      },
    }
  )
}
