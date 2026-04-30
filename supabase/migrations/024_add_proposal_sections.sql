-- 024: Add proposal sections to quotations
ALTER TABLE quotations ADD COLUMN IF NOT EXISTS sections jsonb DEFAULT '[]'::jsonb;

-- Migrate legacy data into the new sections format for existing quotations
-- We create a default 'pricing' section from existing line_items
-- and a 'narrative' section from notes/terms if they exist.
UPDATE quotations
SET sections = (
  SELECT jsonb_strip_nulls(jsonb_build_array(
    -- Pricing Section (from line_items)
    jsonb_build_object(
      'id', gen_random_uuid(),
      'type', 'pricing',
      'title', 'Pricing',
      'is_active', true,
      'content', jsonb_build_object(
        'items', line_items,
        'show_tax', true,
        'show_discount', true
      )
    ),
    -- Narrative Section (from notes)
    CASE 
      WHEN notes IS NOT NULL AND notes <> '' THEN 
        jsonb_build_object(
          'id', gen_random_uuid(),
          'type', 'narrative',
          'title', 'Notes',
          'is_active', true,
          'content', jsonb_build_object('body', notes)
        )
      ELSE NULL
    END,
    -- Terms Section (from terms_and_conditions)
    CASE 
      WHEN terms_and_conditions IS NOT NULL AND terms_and_conditions <> '' THEN 
        jsonb_build_object(
          'id', gen_random_uuid(),
          'type', 'narrative',
          'title', 'Terms & Conditions',
          'is_active', true,
          'content', jsonb_build_object('body', terms_and_conditions)
        )
      ELSE NULL
    END
  ))
)
WHERE sections = '[]'::jsonb AND (line_items <> '[]'::jsonb OR notes IS NOT NULL OR terms_and_conditions IS NOT NULL);
