-- Products no longer have an internal SKU / code.
DROP INDEX IF EXISTS products_sku_index;
ALTER TABLE products DROP COLUMN sku;
