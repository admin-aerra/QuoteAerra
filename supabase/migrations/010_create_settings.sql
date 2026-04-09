-- 010: Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quotation_prefix text NOT NULL DEFAULT 'QT',
  invoice_prefix text NOT NULL DEFAULT 'INV',
  quotation_start_number integer NOT NULL DEFAULT 1,
  invoice_start_number integer NOT NULL DEFAULT 1,
  default_validity_days integer NOT NULL DEFAULT 30,
  default_due_days integer NOT NULL DEFAULT 30,
  default_currency text NOT NULL DEFAULT 'USD',
  default_tax_rate numeric(5,2) NOT NULL DEFAULT 0,
  default_quotation_terms text,
  default_invoice_terms text,
  company_name text,
  company_logo text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT settings_user_id_unique UNIQUE (user_id)
);

-- Enable RLS
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own settings"
  ON settings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings"
  ON settings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings"
  ON settings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own settings"
  ON settings FOR DELETE
  USING (auth.uid() = user_id);

-- Updated_at trigger
CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
