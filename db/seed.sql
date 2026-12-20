-- Fake data for local development and testing. NEVER run this against production.
-- Load it with: npm run db:seed
-- Safe to run more than once: existing rows are reset to these values instead of duplicated.

-- Test organisations
-- | username | password  | is_active | use it to test...                |
-- |----------|-----------|-----------|----------------------------------|
-- | test     | test-pass | yes       | a normal, working login          |
-- | inactive | demo-pass | no        | an org whose access was revoked  |
-- password_hash values are bcrypt hashes (cost 10) of the passwords above.

INSERT INTO organisations (name, username, password_hash, is_active) VALUES
  ('Test Org',     'test',     '$2b$10$lM5FkBgeg8UWMhHs4tm7vuD.el9kZYbSxhVCM/gpn3NSwX/a68nia', TRUE),
  ('Inactive Org', 'inactive', '$2b$10$REv1iKMfl3ly0Dgkg84ztud97jn07kGOepIP6TZ7D54BKZ52WnX6G', FALSE)
ON DUPLICATE KEY UPDATE
  name          = VALUES(name),
  password_hash = VALUES(password_hash),
  is_active     = VALUES(is_active);
