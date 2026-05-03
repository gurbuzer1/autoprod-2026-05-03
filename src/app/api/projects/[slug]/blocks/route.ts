import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { projects, contextBlocks } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'
import { z } from 'zod'

export const runtime = 'nodejs'

const VALID_CATEGORIES = ['stack', 'conventions', 'file-layout', 'forbidden', 'naming'] as const

const createBlockSchema = z.object({
  category: z.enum(VALID_CATEGORIES),
  content: z.string().min(1).max(10000),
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

export async function POST(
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

  const parsed = createBlockSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation error', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const { category, content, position } = parsed.data

  const inserted = await db
    .insert(contextBlocks)
    .values({
      projectId: project.id,
      category,
      content,
      position: position ?? 0,
    })
    .returning()

  return NextResponse.json({ block: inserted[0] }, { status: 201 })
}
