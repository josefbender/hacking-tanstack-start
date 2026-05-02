import { createServerFn } from "@tanstack/react-start"

import {
  createPost,
  deletePost,
  getAllPosts,
  getPostById,
  getPostsByAuthor,
  getPostsWithPagination,
  updatePost,
} from "@/lib/posts.server"
import { z } from "zod"
import { authMiddleware } from "./auth"
import { editPostAthorizationMiddleware } from "./authorization"

export const getAllPostsFn = createServerFn({
  method: "GET",
}).handler(() => getAllPosts())

export const getAllPostsWithPaginationSchema = z.object({
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
})

export const getAllPostsWithPaginationFn = createServerFn({
  method: "GET",
})
  .inputValidator(getAllPostsWithPaginationSchema)
  .handler(({ data }) => getPostsWithPagination(data.page, data.pageSize))

export const getPostSchema = z.object({
  postId: z.string(),
})

export const getPostFn = createServerFn({ method: "GET" })
  .inputValidator(getPostSchema)
  .handler(({ data }) => getPostById(data.postId))

export const createPostInputSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
})

export const createPostFn = createServerFn({ method: "POST" })
  .inputValidator(createPostInputSchema)
  .middleware([authMiddleware])
  .handler(async ({ data, context }) =>
    createPost(data.title, data.content, context.user.email)
  )

export const getAllCurrentUserPostsFn = createServerFn({
  method: "GET",
})
  .middleware([authMiddleware])
  .handler(async ({ context }) => getPostsByAuthor(context.user.email))

export const updatePostInputSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
})

export const updatePostFn = createServerFn({ method: "POST" })
  .inputValidator(updatePostInputSchema)
  .middleware([editPostAthorizationMiddleware])
  .handler(({ data }) => updatePost(data.postId, data.title, data.content))

export const deletePostFn = createServerFn({ method: "POST" })
  .middleware([editPostAthorizationMiddleware])
  .handler(({ data }) => deletePost(data.postId))

export const getPostForEditingFn = createServerFn({ method: "GET" })
  .inputValidator(getPostSchema)
  .middleware([authMiddleware])
  .handler(async ({ data }) => getPostById(data.postId))
