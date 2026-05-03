import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { projects, contextBlocks } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'
import { z } from 'zod'

export const runtime = 'nodejs'

const VALID_CATEGORIES = ['stack', 'conventions', 'file-layout', 'forbidden', 'naming'] as const

const patchBlockSchema = z.object({
  category: z.enum(VALID_CATEGORIES).optional(),
  content: z.string().min(1).max(10000).optional(),
  position: z.number().int().min(0).optional(),
})

async function getProjectForUser(userDbId: string, slug: string) {
  const rows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.userId, userDbId), eq(projects.slug, slug)))
    .limit(1)
  return rows[0] ?? null
}

async function getBlock(projectId: string, blockId: string) {
  const rows = await db
    .select()
    .from(contextBlocks)
    .where(and(eq(contextBlocks.id, blockId), eq(contextBlocks.projectId, projectId)))
    .limit(1)
  return rows[0] ?? null
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; blockId: string }> }
) {
  const { slug, blockId } = await params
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

  const block = await getBlock(project.id, blockId)
  if (!block) {
    return NextResponse.json({ error: 'Block not found' }, { status: 404 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = patchBlockSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation error', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const { category, content, position } = parsed.data

  if (category === undefined && content === undefined && position === undefined) {
    return NextResponse.json({ block })
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() }
  if (category !== undefined) updates.category = category
  if (content !== undefined) updates.content = content
  if (position !== undefined) updates.position = position

  const updated = await db
    .update(contextBlocks)
    .set(updates)
    .where(eq(contextBlocks.id, block.id))
    .returning()

  return NextResponse.json({ block: updated[0] })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string; blockId: string }> }
) {
  const { slug, blockId } = await params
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

  const block = await getBlock(project.id, blockId)
  if (!block) {
    return NextResponse.json({ error: 'Block not found' }, { status: 404 })
  }

  await db.delete(contextBlocks).where(eq(contextBlocks.id, block.id))

  return NextResponse.json({ deleted: true })
}
