import { query } from "./db.server";

export const isPostAuthor = async (
  userEmail: string,
  postId: string,
): Promise<boolean> => {
  const { rows } = await query<{ is_author: boolean }>(
    `
    SELECT EXISTS (
      SELECT 1 FROM posts
      JOIN users ON posts.author_email = users.email
      WHERE posts.id = $1 AND users.email = $2
    ) as is_author
    `,
    [postId, userEmail],
  );

  return rows[0].is_author;
};
