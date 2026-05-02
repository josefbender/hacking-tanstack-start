CREATE TABLE users (
  email TEXT PRIMARY KEY,
  password TEXT NOT NULL
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  author_email TEXT NOT NULL REFERENCES users(email),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Seed data
INSERT INTO users (email, password) VALUES ('example@example.com', 'password123');

INSERT INTO posts (title, content, author_email)
SELECT 'Getting Started with TanStack Router', pg_read_file('/var/data/posts/01-getting-started-with-tanstack-router.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Type-Safe Search Params with TanStack Router', pg_read_file('/var/data/posts/02-type-safe-search-params-with-tanstack-router.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'TanStack Query: The Complete Guide to Data Fetching', pg_read_file('/var/data/posts/03-tanstack-query-complete-guide-to-data-fetching.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Mutations Made Easy with TanStack Query', pg_read_file('/var/data/posts/04-mutations-made-easy-with-tanstack-query.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Infinite Scrolling with TanStack Query', pg_read_file('/var/data/posts/05-infinite-scrolling-with-tanstack-query.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Building Data Tables with TanStack Table', pg_read_file('/var/data/posts/06-building-data-tables-with-tanstack-table.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Advanced Sorting and Filtering in TanStack Table', pg_read_file('/var/data/posts/07-advanced-sorting-and-filtering-in-tanstack-table.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Virtual Scrolling with TanStack Virtual', pg_read_file('/var/data/posts/08-virtual-scrolling-with-tanstack-virtual.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'TanStack Form: Type-Safe Form Management', pg_read_file('/var/data/posts/09-tanstack-form-type-safe-form-management.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Nested Routes and Layouts in TanStack Router', pg_read_file('/var/data/posts/10-nested-routes-and-layouts-in-tanstack-router.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Optimistic Updates in TanStack Query', pg_read_file('/var/data/posts/11-optimistic-updates-in-tanstack-query.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Prefetching and Caching Strategies in TanStack Query', pg_read_file('/var/data/posts/12-prefetching-and-caching-strategies-in-tanstack-query.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Integrating TanStack Router with TanStack Query', pg_read_file('/var/data/posts/13-integrating-tanstack-router-with-tanstack-query.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Server-Side Rendering with TanStack Start', pg_read_file('/var/data/posts/14-server-side-rendering-with-tanstack-start.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Column Pinning and Resizing in TanStack Table', pg_read_file('/var/data/posts/15-column-pinning-and-resizing-in-tanstack-table.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Dependent Queries and Parallel Queries in TanStack Query', pg_read_file('/var/data/posts/16-dependent-queries-and-parallel-queries-in-tanstack-query.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Row Selection and Expansion in TanStack Table', pg_read_file('/var/data/posts/17-row-selection-and-expansion-in-tanstack-table.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'File-Based Routing in TanStack Router', pg_read_file('/var/data/posts/18-file-based-routing-in-tanstack-router.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Testing Components That Use TanStack Query', pg_read_file('/var/data/posts/19-testing-components-that-use-tanstack-query.md'), 'example@example.com';
INSERT INTO posts (title, content, author_email)
SELECT 'Migrating from React Router to TanStack Router', pg_read_file('/var/data/posts/20-migrating-from-react-router-to-tanstack-router.md'), 'example@example.com';
