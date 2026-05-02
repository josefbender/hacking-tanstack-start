import { createMiddleware, createServerFn } from "@tanstack/react-start";
import {
  createUser,
  findUserByEmail,
  userExists,
  hashPassword,
} from "./auth.server";
import { clearSession, getSessionUser, setSessionUser } from "./session.server";
import { z } from "zod";

export const signUpFnSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const loginFnSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const getSessionUserFn = createServerFn({ method: "GET" }).handler(
  () => getSessionUser(),
);

export const loginFn = createServerFn({ method: "POST" })
  .inputValidator(loginFnSchema)
  .handler(async ({ data }) => {
    const user = await findUserByEmail(data.email);
    if (!user) {
      throw new Error("User not found");
    }
    const hashedPassword = await hashPassword(data.password);
    if (user.password !== hashedPassword) {
      throw new Error("Invalid password");
    }
    await setSessionUser(user.email);
  });

export const signUpFn = createServerFn({ method: "POST" })
  .inputValidator(signUpFnSchema)
  .handler(async ({ data }) => {
    const userExistsAlready = await userExists(data.email);
    if (userExistsAlready) {
      throw new Error("User already exists");
    }
    const password = await hashPassword(data.password);
    const user = await createUser(data.email, password);
    await setSessionUser(user.email);
  });

export const logouFn = createServerFn({ method: "POST" }).handler(clearSession);

export const authMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next }) => {
    const session = await getSessionUser();
    if (!session) {
      throw new Error("Not authenticated");
    }
    return next({ context: { user: { email: session.email } } });
  },
);
