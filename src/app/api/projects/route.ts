import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'
import { generateApiKey, hashApiKey } from '@/lib/utils/apiKey'
import { z } from 'zod'

export const runtime = 'nodejs'

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  githubRepo: z.string().optional().nullable(),
})

export async function GET() {
  const { userId: clerkUserId } = await auth()
  if (!clerkUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let user
  try {
    user = await requireUser(clerkUserId)
  } catch {
    return NextResponse.json({ error: 'User not found. Call /api/auth/sync first.' }, { status: 404 })
  }

  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(projects.createdAt)

  return NextResponse.json({ projects: userProjects })
}

export async function POST(req: NextRequest) {
  const { userId: clerkUserId } = await auth()
  if (!clerkUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let user
  try {
    user = await requireUser(clerkUserId)
  } catch {
    return NextResponse.json({ error: 'User not found. Call /api/auth/sync first.' }, { status: 404 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation error', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const { name, slug, githubRepo } = parsed.data

  // Check slug uniqueness for this user
  const slugConflict = await db
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.userId, user.id), eq(projects.slug, slug)))
    .limit(1)

  if (slugConflict.length > 0) {
    return NextResponse.json({ error: 'Slug already in use for this account' }, { status: 409 })
  }

  const apiKey = generateApiKey()
  const apiKeyHash = hashApiKey(apiKey)

  const inserted = await db
    .insert(projects)
    .values({
      userId: user.id,
      name,
      slug,
      githubRepo: githubRepo ?? null,
      apiKeyHash,
    })
    .returning()

  const project = inserted[0]

  // Return plaintext API key only once
  return NextResponse.json(
    {
      project: {
        id: project.id,
        name: project.name,
        slug: project.slug,
        githubRepo: project.githubRepo,
        createdAt: project.createdAt,
      },
      apiKey,
    },
    { status: 201 }
  )
}
