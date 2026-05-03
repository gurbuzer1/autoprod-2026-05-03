import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { projects, diffAlerts } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'

export const runtime = 'nodejs'

const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100

async function getProjectForUser(userDbId: string, slug: string) {
  const rows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.userId, userDbId), eq(projects.slug, slug)))
    .limit(1)
  return rows[0] ?? null
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const { userId: clerkUserId } = await auth()
  if (!clerkUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let user
  try {
    user = await requireUser(clerkUserId)
  } catch {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const project = await getProjectForUser(user.id, slug)
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  // Parse pagination params
  const url = new URL(req.url)
  const pageParam = url.searchParams.get('page')
  const pageSizeParam = url.searchParams.get('pageSize')
  const includeResolved = url.searchParams.get('includeResolved') === 'true'

  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, parseInt(pageSizeParam ?? String(DEFAULT_PAGE_SIZE), 10) || DEFAULT_PAGE_SIZE)
  )
  const offset = (page - 1) * pageSize

  // Build where clause: always filter by projectId, optionally filter out resolved
  const whereClause = includeResolved
    ? eq(diffAlerts.projectId, project.id)
    : and(eq(diffAlerts.projectId, project.id), eq(diffAlerts.resolved, false))

  const alerts = await db
    .select()
    .from(diffAlerts)
    .where(whereClause)
    .orderBy(
      // Unresolved first, then by createdAt desc
      desc(diffAlerts.createdAt)
    )
    .limit(pageSize)
    .offset(offset)

  return NextResponse.json({
    alerts,
    pagination: {
      page,
      pageSize,
      hasMore: alerts.length === pageSize,
    },
  })
}
