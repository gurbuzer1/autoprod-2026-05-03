import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { projects, contextBlocks } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'
import { z } from 'zod'

export const runtime = 'nodejs'

const patchSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  githubRepo: z.string().nullable().optional(),
})

async function getProjectForUser(userDbId: string, slug: string) {
  const rows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.userId, userDbId), eq(projects.slug, slug)))
    .limit(1)
  return rows[0] ?? null
}

export async function GET(
  _req: NextRequest,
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

  const blocks = await db
    .select()
    .from(contextBlocks)
    .where(eq(contextBlocks.projectId, project.id))
    .orderBy(contextBlocks.position, contextBlocks.createdAt)

  return NextResponse.json({ project, blocks })
}

export async function PATCH(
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

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation error', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const updates: Partial<typeof project> = {}
  if (parsed.data.name !== undefined) updates.name = parsed.data.name
  if (parsed.data.githubRepo !== undefined) updates.githubRepo = parsed.data.githubRepo

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ project })
  }

  const updated = await db
    .update(projects)
    .set(updates)
    .where(eq(projects.id, project.id))
    .returning()

  return NextResponse.json({ project: updated[0] })
}

export async function DELETE(
  _req: NextRequest,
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

  await db.delete(projects).where(eq(projects.id, project.id))

  return NextResponse.json({ deleted: true })
}
