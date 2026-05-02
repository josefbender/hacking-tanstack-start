import { createMiddleware } from "@tanstack/react-start";
import { authMiddleware } from "./auth";
import { isPostAuthor } from "./authorization.server";
import { z } from "zod";

export const editPostAthorizationMiddlewareInput = z.object({
  postId: z.string(),
});

export const editPostAthorizationMiddleware = createMiddleware({ type: "function" })
  .middleware([authMiddleware])
  .inputValidator(editPostAthorizationMiddlewareInput)
  .server(async ({ next, context, data }) => {
    const isAuthor = await isPostAuthor(context.user.email, data.postId);
    if (!isAuthor) {
      throw new Error("Not authorized to perform this action");
    }
    return next();
  });
