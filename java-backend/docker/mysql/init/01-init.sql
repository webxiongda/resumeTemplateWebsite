-- ================================================================
-- MySQL initialization script (runs on first container start)
-- This seeds the portfolio database with initial data.
-- ================================================================

-- The tables are created by Spring Boot's schema.sql (via spring.sql.init),
-- so this script only handles seed data that must exist before the app starts.

-- Guestbook demo entries (optional — comment out for production)
-- INSERT INTO guestbook_entry (id, name, message, approved, created_at) VALUES
--     ('demo-001', '张三', '很棒的简历站！', 1, NOW()),
--     ('demo-002', '李四', '技术栈很全面 👍', 1, NOW());
