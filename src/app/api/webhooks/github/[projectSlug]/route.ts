import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { projects, contextBlocks, webhookEvents, diffAlerts } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { verifyGitHubSignature } from '@/lib/webhooks/verify'
import { processDiff } from '@/lib/webhooks/diffProcessor'

export const runtime = 'nodejs'

type GitHubCommit = {
  added?: string[]
  modified?: string[]
  removed?: string[]
  patch?: string
}

type GitHubPushPayload = {
  commits?: GitHubCommit[]
  ref?: string
  repository?: {
    full_name?: string
  }
}

function extractAddedLines(payload: GitHubPushPayload): string[] {
  const addedLines: string[] = []

  if (!payload.commits || !Array.isArray(payload.commits)) {
    return addedLines
  }

  for (const commit of payload.commits) {
    // If the commit has a patch (diff text), extract added lines from it
    if (typeof commit.patch === 'string') {
      const lines = commit.patch.split('\n')
      for (const line of lines) {
        if (line.startsWith('+') && !line.startsWith('+++')) {
          addedLines.push(line.slice(1))
        }
      }
    }
  }

  return addedLines
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectSlug: string }> }
) {
  const { projectSlug } = await params

  // Read raw body for HMAC verification
  const rawBody = await req.text()

  const githubSignature = req.headers.get('x-hub-signature-256') ?? ''
  const githubEvent = req.headers.get('x-github-event') ?? 'unknown'

  // Look up project
  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.slug, projectSlug))
    .limit(1)

  if (projectRows.length === 0) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const project = projectRows[0]

  // HMAC verification — required if webhookSecret is configured
  if (project.webhookSecret) {
    const isValid = verifyGitHubSignature(rawBody, githubSignature, project.webhookSecret)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
    }
  }

  // Parse JSON payload
  let payload: GitHubPushPayload
  try {
    payload = JSON.parse(rawBody) as GitHubPushPayload
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  // Store webhook event
  const eventInserted = await db
    .insert(webhookEvents)
    .values({
      projectId: project.id,
      githubEvent,
      payload: payload as Record<string, unknown>,
    })
    .returning()

  const webhookEvent = eventInserted[0]

  // Only process push events for diff analysis
  let alertsCreated = 0
  if (githubEvent === 'push') {
    const addedLines = extractAddedLines(payload)

    if (addedLines.length > 0) {
      // Fetch project's context blocks for convention checking
      const blocks = await db
        .select({
          category: contextBlocks.category,
          content: contextBlocks.content,
        })
        .from(contextBlocks)
        .where(eq(contextBlocks.projectId, project.id))

      if (blocks.length > 0) {
        const violations = processDiff(addedLines, blocks)

        for (const v of violations) {
          await db.insert(diffAlerts).values({
            projectId: project.id,
            webhookEventId: webhookEvent.id,
            violationText: v.violation,
            suggestion: v.suggestion,
            resolved: false,
          })
          alertsCreated++
        }
      }
    }

    // Mark event as processed
    await db
      .update(webhookEvents)
      .set({ processedAt: new Date() })
      .where(eq(webhookEvents.id, webhookEvent.id))
  }

  return NextResponse.json({
    received: true,
    eventId: webhookEvent.id,
    alertsCreated,
  })
}
