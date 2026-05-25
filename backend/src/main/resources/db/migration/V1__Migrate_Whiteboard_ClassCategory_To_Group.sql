-- Migration: Whiteboard - Rename class_category_id to group_id (MySQL)
-- This migration updates the whiteboards table to reference groups instead of class_categories

-- Drop the foreign key constraint
ALTER TABLE whiteboards DROP FOREIGN KEY IF EXISTS fk_whiteboard_class_category;

-- Drop the unique constraint on the old column
ALTER TABLE whiteboards DROP INDEX IF EXISTS whiteboards_class_category_id_key;

-- Rename the column
ALTER TABLE whiteboards CHANGE COLUMN class_category_id group_id BIGINT NOT NULL;

-- Add unique constraint on the new column
ALTER TABLE whiteboards ADD UNIQUE KEY whiteboards_group_id_key (group_id);

-- Add new foreign key constraint to app_groups table
ALTER TABLE whiteboards ADD CONSTRAINT fk_whiteboard_group 
  FOREIGN KEY (group_id) REFERENCES app_groups(id) ON DELETE CASCADE;
