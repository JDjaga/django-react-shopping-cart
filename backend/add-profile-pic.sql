-- Add profile_pic column to users table
USE jaga_db;
ALTER TABLE users ADD COLUMN profile_pic VARCHAR(500) NULL;
