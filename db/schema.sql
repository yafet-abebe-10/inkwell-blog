-- ============================================================
-- BlogApp PostgreSQL Schema
-- Run: psql -U postgres -d blogdb -f db/schema.sql
-- ============================================================

-- Create database (run this separately if needed)
-- CREATE DATABASE blogdb;

-- Drop existing tables (order matters for FK constraints)
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ─── Users ────────────────────────────────────────────────
CREATE TABLE users (
  id          SERIAL PRIMARY KEY,
  username    VARCHAR(50)  UNIQUE NOT NULL,
  email       VARCHAR(100) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  bio         TEXT,
  created_at  TIMESTAMP DEFAULT NOW()
);

-- ─── Categories ───────────────────────────────────────────
CREATE TABLE categories (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(100) UNIQUE NOT NULL,
  slug  VARCHAR(100) UNIQUE NOT NULL
);

-- ─── Posts ────────────────────────────────────────────────
CREATE TABLE posts (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  slug         VARCHAR(255) UNIQUE NOT NULL,
  content      TEXT         NOT NULL,
  excerpt      TEXT,
  category_id  INT REFERENCES categories(id) ON DELETE SET NULL,
  author_id    INT REFERENCES users(id) ON DELETE CASCADE,
  published    BOOLEAN   DEFAULT FALSE,
  created_at   TIMESTAMP DEFAULT NOW(),
  updated_at   TIMESTAMP DEFAULT NOW()
);

-- ─── Comments ─────────────────────────────────────────────
CREATE TABLE comments (
  id         SERIAL PRIMARY KEY,
  body       TEXT NOT NULL,
  post_id    INT REFERENCES posts(id) ON DELETE CASCADE,
  author_id  INT REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── Seed Data ────────────────────────────────────────────
INSERT INTO categories (name, slug) VALUES
  ('Technology', 'technology'),
  ('Travel',     'travel'),
  ('Food',       'food'),
  ('Health',     'health'),
  ('General',    'general');

-- NOTE: User passwords must be hashed by the app.
-- Run `node db/seed_users.js` after `npm install` to create seed users.
-- Or simply register accounts through the app at /auth/register.

-- Posts and comments are seeded by db/seed_users.js after users are created.

-- ─── Useful Indexes ───────────────────────────────────────
CREATE INDEX idx_posts_author   ON posts(author_id);
CREATE INDEX idx_posts_category ON posts(category_id);
CREATE INDEX idx_posts_slug     ON posts(slug);
CREATE INDEX idx_comments_post  ON comments(post_id);
