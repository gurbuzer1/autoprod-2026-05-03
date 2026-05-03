import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import type { User } from '@/lib/db/schema'

export async function getUserByClerkId(clerkUserId: string): Promise<User | null> {
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.clerkUserId, clerkUserId))
    .limit(1)

  return rows[0] ?? null
}

export async function requireUser(clerkUserId: string): Promise<User> {
  const user = await getUserByClerkId(clerkUserId)
  if (!user) {
    throw new Error(`User not found for clerkUserId: ${clerkUserId}`)
  }
  return user
}
