-- Runs automatically the first time the MySQL container starts with an empty data volume.

CREATE TABLE IF NOT EXISTS organisations (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  username      VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,            -- bcrypt hash, never the plain password
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE, -- set to FALSE to revoke access (e.g. unpaid)
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
