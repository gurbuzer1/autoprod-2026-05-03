import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const runtime = 'nodejs'

export async function POST() {
  const clerkUser = await currentUser()

  if (!clerkUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const email =
    clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress

  if (!email) {
    return NextResponse.json({ error: 'No email address found on Clerk user' }, { status: 400 })
  }

  const githubAccount = clerkUser.externalAccounts.find(
    (a) => a.provider === 'github'
  )
  const githubLogin = githubAccount?.username ?? null

  // Upsert: insert or update on conflict
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.clerkUserId, clerkUser.id))
    .limit(1)

  let userId: string

  if (existing.length > 0) {
    await db
      .update(users)
      .set({ email, githubLogin })
      .where(eq(users.clerkUserId, clerkUser.id))
    userId = existing[0].id
  } else {
    const inserted = await db
      .insert(users)
      .values({
        clerkUserId: clerkUser.id,
        email,
        githubLogin,
      })
      .returning({ id: users.id })
    userId = inserted[0].id
  }

  return NextResponse.json({ userId, email, githubLogin })
}
