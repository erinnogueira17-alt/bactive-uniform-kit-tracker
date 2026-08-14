import { verifyToken } from '@clerk/backend';
import type { VercelRequest } from '@vercel/node';

export interface AuthedUser {
  userId: string;
  role: 'admin' | 'coach';
  coachId: string | null;
}

// Requires the "metadata" custom claim ({"metadata": "{{user.public_metadata}}"})
// added to the Clerk session token template — see README setup steps.
export async function requireAuth(req: VercelRequest): Promise<AuthedUser | null> {
  const header = req.headers.authorization;
  const token = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;

  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) throw new Error('Missing CLERK_SECRET_KEY environment variable.');

  try {
    const payload = await verifyToken(token, { secretKey });
    const metadata = (payload as unknown as { metadata?: { role?: string; coachId?: string | null } }).metadata;
    return {
      userId: payload.sub,
      role: metadata?.role === 'admin' ? 'admin' : 'coach',
      coachId: metadata?.coachId ?? null,
    };
  } catch {
    return null;
  }
}

export function isAdmin(user: AuthedUser | null): user is AuthedUser & { role: 'admin' } {
  return !!user && user.role === 'admin';
}
