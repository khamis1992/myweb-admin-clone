-- Add color field to customerGroups table
ALTER TABLE customerGroups ADD COLUMN color VARCHAR(7) DEFAULT '#3b82f6';

-- Update existing groups with default color
UPDATE customerGroups SET color = '#3b82f6' WHERE color IS NULL;
