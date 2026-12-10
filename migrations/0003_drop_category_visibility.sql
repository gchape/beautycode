-- Categories are always visible; the show/hide switch was removed.
ALTER TABLE categories DROP COLUMN is_active;
