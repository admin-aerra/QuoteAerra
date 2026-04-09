-- 012: Create share_tokens table
CREATE TABLE IF NOT EXISTS share_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  token text NOT NULL UNIQUE,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE share_tokens ENABLE ROW LEVEL SECURITY;

-- RLS Policies (authenticated users)
CREATE POLICY "Users can view own share tokens"
  ON share_tokens FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own share tokens"
  ON share_tokens FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own share tokens"
  ON share_tokens FOR DELETE
  USING (auth.uid() = user_id);

-- Public access policy for token lookup (no auth required)
CREATE POLICY "Public can lookup valid share tokens"
  ON share_tokens FOR SELECT
  USING (
    expires_at IS NULL OR expires_at > now()
  );
