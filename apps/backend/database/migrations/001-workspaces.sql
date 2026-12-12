CREATE TABLE starter_workspace (
  id uuid PRIMARY KEY,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE starter_member (
  workspace_id uuid NOT NULL REFERENCES starter_workspace(id),
  user_id text NOT NULL REFERENCES "user"(id),
  role text NOT NULL CHECK (role IN ('owner','admin','member')),
  PRIMARY KEY (workspace_id, user_id)
);
CREATE INDEX starter_member_user ON starter_member(user_id, workspace_id);

CREATE TABLE starter_invite (
  workspace_id uuid NOT NULL REFERENCES starter_workspace(id),
  id uuid NOT NULL,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin','member')),
  inviter_id text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '2 days',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','revoked')),
  PRIMARY KEY (workspace_id, id)
);
CREATE INDEX starter_invite_pending ON starter_invite(workspace_id, expires_at) WHERE status = 'pending';

CREATE TABLE starter_audit (
  id uuid PRIMARY KEY,
  workspace_id uuid NOT NULL REFERENCES starter_workspace(id),
  actor_id text NOT NULL,
  action text NOT NULL,
  target text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE starter_workspace ENABLE ROW LEVEL SECURITY;
ALTER TABLE starter_member ENABLE ROW LEVEL SECURITY;
ALTER TABLE starter_invite ENABLE ROW LEVEL SECURITY;
ALTER TABLE starter_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY workspace_scope ON starter_workspace
  USING (id = nullif(current_setting('starter.workspace', true), '')::uuid)
  WITH CHECK (id = nullif(current_setting('starter.workspace', true), '')::uuid);
CREATE POLICY workspace_list ON starter_workspace FOR SELECT USING (
  EXISTS (SELECT 1 FROM starter_member m WHERE m.workspace_id = id
    AND m.user_id = current_setting('starter.actor', true))
);
CREATE POLICY member_scope ON starter_member
  USING (workspace_id = nullif(current_setting('starter.workspace', true), '')::uuid)
  WITH CHECK (workspace_id = nullif(current_setting('starter.workspace', true), '')::uuid);
CREATE POLICY member_self ON starter_member FOR SELECT
  USING (user_id = current_setting('starter.actor', true));
CREATE POLICY invite_scope ON starter_invite
  USING (workspace_id = nullif(current_setting('starter.workspace', true), '')::uuid)
  WITH CHECK (workspace_id = nullif(current_setting('starter.workspace', true), '')::uuid);
CREATE POLICY audit_write ON starter_audit FOR INSERT
  WITH CHECK (workspace_id = nullif(current_setting('starter.workspace', true), '')::uuid
    AND actor_id = current_setting('starter.actor', true));

GRANT SELECT, INSERT, UPDATE ON starter_workspace TO starter_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON starter_member TO starter_runtime;
GRANT SELECT, INSERT, UPDATE ON starter_invite TO starter_runtime;
GRANT INSERT ON starter_audit TO starter_runtime;
