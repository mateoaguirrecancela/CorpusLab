-- Included in the session tokens. Increasing it closes the open sessions of the user.
ALTER TABLE users ADD COLUMN session_version integer NOT NULL DEFAULT 0;
