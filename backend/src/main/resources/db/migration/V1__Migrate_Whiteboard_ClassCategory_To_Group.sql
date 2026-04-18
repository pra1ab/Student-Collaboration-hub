-- Migration: Whiteboard - Rename class_category_id to group_id
-- This migration updates the whiteboards table to reference groups instead of class_categories

-- Drop the unique constraint on the old column
ALTER TABLE whiteboards DROP CONSTRAINT IF EXISTS whiteboards_class_category_id_key;

-- Drop the foreign key constraint
ALTER TABLE whiteboards DROP CONSTRAINT IF EXISTS fk_whiteboard_class_category;

-- Rename the column
ALTER TABLE whiteboards RENAME COLUMN class_category_id TO group_id;

-- Add new foreign key constraint to groups table
ALTER TABLE whiteboards ADD CONSTRAINT fk_whiteboard_group 
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE;

-- Add unique constraint on the new column
ALTER TABLE whiteboards ADD CONSTRAINT whiteboards_group_id_key UNIQUE (group_id);

-- Ensure group_id is NOT NULL
ALTER TABLE whiteboards ALTER COLUMN group_id SET NOT NULL;
