import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, workspacesApi } from './client';
import type { Role, Session, Team, Workspace } from './client';

const roleNames: Record<Role, string> = { owner: 'Owner', admin: 'Admin', member: 'Member' };

function Field({ name, label, type = 'text', autoComplete, minLength, maxLength }: {
  name: string; label: string; type?: string; autoComplete?: string; minLength?: number; maxLength?: number;
}) {
  return <div className="space-y-2">
    <Label htmlFor={name}>{label}</Label>
    <Input id={name} name={name} type={type} autoComplete={autoComplete} minLength={minLength} maxLength={maxLength} required />
  </div>;
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent>{children}</CardContent></Card>;
}

function AccountForm({ mode, onSignedIn, onCancel }: {
  mode: 'login' | 'signup' | 'forgot' | 'reset'; onSignedIn: () => void; onCancel?: () => void;
}) {
  const [search] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const title = { login: 'Sign in', signup: 'Create account', forgot: 'Request password reset', reset: 'Set new password' }[mode];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const callbackURL = window.location.origin + '/signin';
    setBusy(true);
    setNotice('');
    setError('');
    try {
      if (mode === 'login') {
        await api('/api/auth/sign-in/email', 'POST', { ...values, callbackURL });
        onSignedIn();
      } else if (mode === 'signup') {
        await api('/api/auth/sign-up/email', 'POST', { ...values, callbackURL });
        setNotice('Check your email for a verification link, then sign in.');
      } else if (mode === 'forgot') {
        await api('/api/auth/request-password-reset', 'POST', { ...values, redirectTo: window.location.origin + '/reset-password' });
        setNotice('If this address has an account, a reset link will arrive by email.');
      } else {
        const token = search.get('token');
        if (!token) throw new Error('Open the reset link from your email.');
        await api('/api/auth/reset-password', 'POST', { token, newPassword: values.password });
        setNotice('Password updated. Sign in with your new password.');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Please try again.');
    } finally { setBusy(false); }
  }
  return <Panel title={title}>
    <form onSubmit={submit} className="space-y-4">
      {mode === 'signup' && <Field name="name" label="Name" autoComplete="name" maxLength={100} />}
      {mode !== 'reset' && <Field name="email" label="Email" type="email" autoComplete="email" maxLength={254} />}
      {mode !== 'forgot' && <Field name="password" label="Password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? undefined : 12} maxLength={128} />}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="text-sm">{notice}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={busy}>{title}</Button>
        {onCancel ? <Button type="button" variant="ghost" onClick={onCancel}>Back to sign in</Button> :
          mode === 'login' ? <>
            <Button variant="ghost" asChild><Link to="/signup">Create account</Link></Button>
            <Button variant="ghost" asChild><Link to="/forgot-password">Forgot password?</Link></Button>
          </> : <Button variant="ghost" asChild><Link to="/signin">Sign in</Link></Button>}
      </div>
    </form>
  </Panel>;
}

export function SaasPage({ mode = 'workspaces' }: { mode?: 'workspaces' | 'login' | 'signup' | 'forgot' | 'reset' | 'join' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const workspaceSession = useOutletContext<Session | undefined>();
  const [version, refresh] = useState(0);
  const [session, setSession] = useState<Session>();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [chosen, setChosen] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [inviteSignup, setInviteSignup] = useState(false);
  const fragment = new URLSearchParams(location.hash.slice(1));
  const invitation = { workspace: fragment.get('workspace'), token: fragment.get('token') };
  const workspace = workspaces.find(item => item.id === chosen) ?? workspaces[0];
  useEffect(() => {
    if (mode !== 'workspaces' && mode !== 'join') return;
    let active = true;
    const account = mode === 'workspaces' ? Promise.resolve(workspaceSession ?? null) : api<Session>('/api/auth/get-session');
    account.then(async current => {
      const list = current && mode === 'workspaces' ? await workspacesApi.list() : [];
      if (active) { setWorkspaces(list); setSession(current); }
    }).catch(error => { if (active) setError(error.message); });
    return () => { active = false; };
  }, [mode, version, workspaceSession]);
  async function act(run: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await run(); } catch (error) { setError(error instanceof Error ? error.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  function signedIn() { refresh(value => value + 1); }
  const accountMode = mode === 'workspaces' || mode === 'join' ? null : mode;
  return <div className={mode === 'workspaces' ? 'mx-auto w-full max-w-4xl space-y-4 p-4 sm:p-6' : 'w-full max-w-md space-y-4'}>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {accountMode ? <AccountForm key={accountMode} mode={accountMode} onSignedIn={() => navigate('/dashboard', { replace: true })} /> :
      session === undefined ? (!error && <p role="status">Loading account…</p>) :
      !session ? <>
        {mode === 'join' && <p>Sign in with the email address that received the invitation. After verifying a new account, reopen the invitation link.</p>}
        <AccountForm key={inviteSignup ? 'signup' : 'login'} mode={inviteSignup ? 'signup' : 'login'} onSignedIn={signedIn} onCancel={inviteSignup ? () => setInviteSignup(false) : undefined} />
        {mode === 'join' && !inviteSignup && <Button variant="outline" onClick={() => setInviteSignup(true)}>Register invited account</Button>}
      </> : <>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">Signed in as {session.user.email}</p>
          <Button variant="outline" disabled={busy} onClick={() => void act(async () => {
            await api('/api/auth/sign-out', 'POST', {});
            setSession(null);
            setWorkspaces([]);
            if (mode === 'workspaces') navigate('/signin', { replace: true });
          })}>Sign out</Button>
        </div>
        {mode === 'join' ? <Panel title="Workspace invitation">
          <Button disabled={busy || !invitation.workspace || !invitation.token} onClick={() => void act(async () => {
            const joined = await workspacesApi.accept(invitation.workspace!, invitation.token!);
            setChosen(joined.id);
            navigate('/workspaces', { replace: true });
          })}>Accept invitation</Button>
          {(!invitation.workspace || !invitation.token) && <p role="alert">Open the invitation link from your email.</p>}
        </Panel> : <>
          <Panel title="Workspaces">
            <div className="space-y-4">
              {workspace && <div className="space-y-2">
                <Label htmlFor="workspace">Active workspace</Label>
                <select id="workspace" className="w-full rounded-md border bg-background p-2" value={workspace.id} onChange={event => setChosen(event.target.value)}>
                  {workspaces.map(item => <option key={item.id} value={item.id}>{item.name} · {roleNames[item.role]}</option>)}
                </select>
              </div>}
              <form className="space-y-3" onSubmit={event => {
                event.preventDefault();
                const form = event.currentTarget;
                const name = String(new FormData(form).get('workspace-name') ?? '');
                void act(async () => {
                  const created = await workspacesApi.create(name);
                  setChosen(created.id);
                  form.reset();
                  refresh(value => value + 1);
                });
              }}>
                <Field name="workspace-name" label="Workspace name" maxLength={100} />
                <Button disabled={busy}>Create workspace</Button>
              </form>
            </div>
          </Panel>
          {workspace && <TeamPanel key={workspace.id} workspace={workspace} />}
        </>}
      </>}
  </div>;
}

function TeamPanel({ workspace }: { workspace: Workspace }) {
  const [team, setTeam] = useState<Team>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [version, refresh] = useState(0);
  const workspaceId = workspace.id;
  useEffect(() => {
    let active = true;
    workspacesApi.team(workspaceId).then(data => { if (active) setTeam(data); })
      .catch(error => { if (active) { setTeam(undefined); setError(error.message); } });
    return () => { active = false; };
  }, [workspaceId, version]);
  async function change(operation: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try { await operation(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Please try again.'); }
    finally { setBusy(false); refresh(value => value + 1); }
  }
  return <Panel title={workspace.name + ' team'}>
    {error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}
    {team && <div className="space-y-5">
      <ul className="divide-y">
        {team.members.map(member => {
          const canManage = member.role !== 'owner' && (team.role === 'owner' || (team.role === 'admin' && member.role === 'member'));
          return <li key={member.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div className="min-w-0 break-words"><p className="font-medium">{member.name} · {roleNames[member.role]}</p><p className="text-sm text-muted-foreground">{member.email}</p></div>
            {canManage && <div className="flex flex-wrap gap-2">
              {team.role === 'owner' && <>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => void change(() => workspacesApi.updateRole(workspaceId, member.id, member.role === 'admin' ? 'member' : 'admin'))}>{member.role === 'admin' ? 'Make member' : 'Make admin'}</Button>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => {
                  if (window.confirm('Transfer workspace ownership to ' + member.name + '? You will become an admin.')) void change(() => workspacesApi.transfer(workspaceId, member.id));
                }}>Transfer ownership</Button>
              </>}
              <Button variant="outline" size="sm" disabled={busy} onClick={() => {
                if (window.confirm('Remove ' + member.name + ' from this workspace?')) void change(() => workspacesApi.remove(workspaceId, member.id));
              }}>Remove</Button>
            </div>}
          </li>;
        })}
      </ul>
      {team.role !== 'member' && <>
        <form className="space-y-3" onSubmit={event => {
          event.preventDefault();
          const values = Object.fromEntries(new FormData(event.currentTarget));
          void change(() => workspacesApi.invite(workspaceId, String(values.email), values.role === 'admin' ? 'admin' : 'member'));
        }}>
          <Field name="email" label="Invite by email" type="email" maxLength={254} />
          <div className="space-y-2">
            <Label htmlFor="invite-role">Role</Label>
            <select id="invite-role" name="role" className="w-full rounded-md border bg-background p-2">
              <option value="member">Member</option>
              {team.role === 'owner' && <option value="admin">Admin</option>}
            </select>
          </div>
          <Button disabled={busy}>Send invitation</Button>
        </form>
        {team.invites.length > 0 && <div className="space-y-2">
          <h3 className="font-medium">Pending invitations</h3>
          <ul className="divide-y">
            {team.invites.map(invite => <li key={invite.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="break-all text-sm">{invite.email} · {roleNames[invite.role]}</span>
              {(team.role === 'owner' || invite.role === 'member') && <Button variant="outline" size="sm" disabled={busy} onClick={() => void change(() => workspacesApi.revoke(workspaceId, invite.id))}>Revoke</Button>}
            </li>)}
          </ul>
        </div>}
      </>}
    </div>}
  </Panel>;
}
