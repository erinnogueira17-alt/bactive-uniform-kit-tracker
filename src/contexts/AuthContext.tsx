import { useUser, useClerk } from '@clerk/clerk-react';
import type { Profile } from '../lib/types';

interface AuthValue {
  session: { userId: string } | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export function useAuth(): AuthValue {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  if (!isLoaded) {
    return { session: null, profile: null, loading: true, signOut: () => signOut() };
  }

  if (!isSignedIn || !user) {
    return { session: null, profile: null, loading: false, signOut: () => signOut() };
  }

  const metadata = user.publicMetadata as { role?: string; coachId?: string | null; fullName?: string };
  const profile: Profile = {
    id: user.id,
    role: metadata.role === 'admin' ? 'admin' : 'coach',
    full_name: metadata.fullName || user.fullName || user.primaryEmailAddress?.emailAddress || '',
    coach_id: metadata.coachId ?? null,
    created_at: user.createdAt ? user.createdAt.toISOString() : '',
  };

  return { session: { userId: user.id }, profile, loading: false, signOut: () => signOut() };
}
