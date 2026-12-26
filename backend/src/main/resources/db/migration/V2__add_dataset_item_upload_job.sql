-- Identifies the upload job that created the item, so that a job delivered twice is not stored twice.
-- Null in the items created before this migration.
ALTER TABLE dataset_items ADD COLUMN upload_job_id varchar(36);
