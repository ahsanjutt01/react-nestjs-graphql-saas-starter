import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { api } from './client';
import type { Session } from './client';

export function AccountGate({ publicEntry = false }: { publicEntry?: boolean }) {
  const [session, setSession] = useState<Session>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    api<Session>('/api/auth/get-session')
      .then(result => { if (active) setSession(result?.user.emailVerified ? result : null); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  if (failed) return <main id="main-content" className="grid min-h-dvh place-content-center gap-3 p-6 text-center">
    <p role="alert">Couldn’t check your session. Make sure the API is running and try again.</p>
    <Button variant="outline" onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>Try again</Button>
  </main>;
  if (session === undefined) return <main id="main-content" className="grid min-h-dvh place-content-center p-6">
    <p role="status">Checking your session…</p>
  </main>;
  if (publicEntry && session) return <Navigate to="/dashboard" replace />;
  if (!publicEntry && !session) return <Navigate to="/signin" replace />;
  return <Outlet context={session} />;
}
