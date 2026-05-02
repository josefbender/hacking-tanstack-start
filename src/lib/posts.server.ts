import { query } from "./db.server";

export const getPostsWithPagination = async (
  page: number,
  pageSize: number,
) => {
  const offset = (page - 1) * pageSize;
  const [{ rows }, countResult] = await Promise.all([
    query<Post>(
      "SELECT * FROM posts ORDER BY created_at DESC LIMIT $1 OFFSET $2",
      [pageSize, offset],
    ),
    query<{ count: string }>("SELECT COUNT(*) FROM posts"),
  ]);
  const totalItems = parseInt(countResult.rows[0].count, 10);
  return {
    posts: rows,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
    },
  };
};

export const getAllPosts = async (): Promise<Array<Post>> => {
  const { rows } = await query<Post>(
    "SELECT * FROM posts ORDER BY created_at DESC",
  );
  return rows;
};

export const getPostById = async (id: string): Promise<Post | null> => {
  const { rows } = await query<Post>("SELECT * FROM posts WHERE id = $1", [id]);
  return rows[0] ?? null;
};

export const getPostsByAuthor = async (email: string): Promise<Array<Post>> => {
  const { rows } = await query<Post>(
    "SELECT * FROM posts WHERE author_email = $1 ORDER BY created_at DESC",
    [email],
  );
  return rows;
};

export const createPost = async (
  title: string,
  content: string,
  authorEmail: string,
): Promise<Post> => {
  const { rows } = await query<Post>(
    `INSERT INTO posts (title, content, author_email)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [title, content, authorEmail],
  );
  return rows[0];
};

export const updatePost = async (
  id: string,
  title: string,
  content: string,
): Promise<Post> => {
  const { rows } = await query<Post>(
    `UPDATE posts SET title = $1, content = $2, updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [title, content, id],
  );
  return rows[0];
};

export const deletePost = async (id: string): Promise<void> => {
  await query("DELETE FROM posts WHERE id = $1", [id]);
};

// Database types
export type Post = {
  id: string;
  title: string;
  content: string;
  author_email: string;
  created_at: string;
  updated_at: string;
};
