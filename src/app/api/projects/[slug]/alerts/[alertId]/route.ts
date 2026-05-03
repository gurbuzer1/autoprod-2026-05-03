import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { projects, diffAlerts } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'
import { z } from 'zod'

export const runtime = 'nodejs'

const patchAlertSchema = z.object({
  resolved: z.boolean(),
})

async function getProjectForUser(userDbId: string, slug: string) {
  const rows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.userId, userDbId), eq(projects.slug, slug)))
    .limit(1)
  return rows[0] ?? null
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; alertId: string }> }
) {
  const { slug, alertId } = await params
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

  // Verify alert belongs to this project
  const alertRows = await db
    .select()
    .from(diffAlerts)
    .where(and(eq(diffAlerts.id, alertId), eq(diffAlerts.projectId, project.id)))
    .limit(1)

  if (alertRows.length === 0) {
    return NextResponse.json({ error: 'Alert not found' }, { status: 404 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = patchAlertSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation error', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const updated = await db
    .update(diffAlerts)
    .set({ resolved: parsed.data.resolved })
    .where(eq(diffAlerts.id, alertId))
    .returning()

  return NextResponse.json({ alert: updated[0] })
}
