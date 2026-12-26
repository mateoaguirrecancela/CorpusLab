-- Password reset moves from emailed links to 6-digit codes, so the pending links stop working.
DELETE FROM password_reset_tokens;

-- Two users can receive the same code.
ALTER TABLE password_reset_tokens DROP CONSTRAINT uk_password_reset_tokens_token;

ALTER TABLE password_reset_tokens ADD COLUMN failed_attempts integer NOT NULL;
