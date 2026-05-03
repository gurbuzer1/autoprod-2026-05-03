import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireUser } from '@/lib/auth/clerk'
import { generateApiKey, hashApiKey } from '@/lib/utils/apiKey'

export const runtime = 'nodejs'

/**
 * POST /api/cli/token
 *
 * Generates a CLI token for the authenticated user.
 * The token is scoped to the user and stored as a hashed value on the first
 * project that belongs to the user (for simplicity in the MVP). A dedicated
 * cli_tokens table would be more appropriate in a production system.
 *
 * The plaintext token is returned ONCE and never stored in cleartext.
 */
export async function POST() {
  const { userId: clerkUserId } = await auth()
  if (!clerkUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let user
  try {
    user = await requireUser(clerkUserId)
  } catch {
    return NextResponse.json(
      { error: 'User not found. Call /api/auth/sync first.' },
      { status: 404 }
    )
  }

  // Generate a CLI token — prefixed "ck_" like API keys but semantically distinct
  const cliToken = generateApiKey()
  const cliTokenHash = hashApiKey(cliToken)

  // In the MVP, we store the CLI token hash in the api_key_hash of the user's
  // first project that has no key set, or update all of their projects' keys.
  // For a real system, add a dedicated cli_tokens table.
  // Here we create a virtual "cli" entry by updating the user record is not
  // possible without a schema change, so we store it in a special project row
  // named "__cli__" if it doesn't already exist, or update the existing one.

  const existingCliProject = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    // Look for a project whose slug starts with __cli__
    .limit(50)

  const cliProject = existingCliProject.find((p) => p.slug === '__cli__')

  if (cliProject) {
    // Rotate the CLI token
    await db
      .update(projects)
      .set({ apiKeyHash: cliTokenHash })
      .where(eq(projects.id, cliProject.id))
  } else {
    // Create the CLI sentinel project
    await db.insert(projects).values({
      userId: user.id,
      slug: '__cli__',
      name: 'CLI Token',
      apiKeyHash: cliTokenHash,
    })
  }

  return NextResponse.json(
    {
      cliToken,
      note: 'Store this token securely — it will not be shown again.',
    },
    { status: 201 }
  )
}
