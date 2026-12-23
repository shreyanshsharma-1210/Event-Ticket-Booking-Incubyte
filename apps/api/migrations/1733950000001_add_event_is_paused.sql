-- Up Migration
ALTER TABLE events
ADD COLUMN is_paused BOOLEAN NOT NULL DEFAULT FALSE;

-- Down Migration
ALTER TABLE events
DROP COLUMN IF EXISTS is_paused;
