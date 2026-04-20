-- 025: Add theme column to quotations
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS theme jsonb DEFAULT '{
  "primaryColor": "#3b82f6",
  "secondaryColor": "#8b5cf6",
  "headingFont": "inter",
  "bodyFont": "inter",
  "spacing": "standard",
  "preset": "corporate"
}'::jsonb;
