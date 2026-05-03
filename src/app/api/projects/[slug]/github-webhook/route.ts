import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { Octokit } from '@octokit/rest'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'
import { randomBytes } from 'crypto'
import { z } from 'zod'

export const runtime = 'nodejs'

const registerWebhookSchema = z.object({
  // Optional override — if omitted, uses project's githubRepo
  githubRepo: z.string().optional(),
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

  let body: Record<string, unknown> = {}
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    // Body is optional — use defaults
  }

  const parsed = registerWebhookSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation error', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const repoFullName = parsed.data.githubRepo ?? project.githubRepo
  if (!repoFullName) {
    return NextResponse.json(
      { error: 'No GitHub repo configured. Set githubRepo on the project first.' },
      { status: 400 }
    )
  }

  // Parse "owner/repo" format
  const repoParts = repoFullName.split('/')
  if (repoParts.length !== 2) {
    return NextResponse.json(
      { error: 'githubRepo must be in "owner/repo" format' },
      { status: 400 }
    )
  }
  const [owner, repo] = repoParts

  const githubToken = process.env.GITHUB_TOKEN
  if (!githubToken) {
    return NextResponse.json(
      { error: 'Server misconfiguration: GITHUB_TOKEN not set' },
      { status: 500 }
    )
  }

  const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.VERCEL_URL
  if (!appBaseUrl) {
    return NextResponse.json(
      { error: 'Server misconfiguration: NEXT_PUBLIC_APP_URL not set' },
      { status: 500 }
    )
  }

  // Generate a fresh webhook secret
  const webhookSecret = randomBytes(32).toString('hex')

  const webhookUrl = `${appBaseUrl.replace(/\/$/, '')}/api/webhooks/github/${slug}`

  const octokit = new Octokit({ auth: githubToken })

  let hookId: number
  try {
    const response = await octokit.repos.createWebhook({
      owner,
      repo,
      config: {
        url: webhookUrl,
        content_type: 'json',
        secret: webhookSecret,
        insecure_ssl: '0',
      },
      events: ['push', 'pull_request'],
      active: true,
    })
    hookId = response.data.id
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json(
      { error: `Failed to register GitHub webhook: ${message}` },
      { status: 502 }
    )
  }

  // Store the webhook secret and (optionally) update the githubRepo
  const updateValues: Partial<typeof project> = { webhookSecret }
  if (parsed.data.githubRepo && !project.githubRepo) {
    updateValues.githubRepo = parsed.data.githubRepo
  }

  await db
    .update(projects)
    .set(updateValues)
    .where(eq(projects.id, project.id))

  return NextResponse.json({
    registered: true,
    hookId,
    webhookUrl,
    repo: repoFullName,
  })
}
