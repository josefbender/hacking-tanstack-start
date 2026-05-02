import { useSession } from "@tanstack/react-start/server";
import { getServerEnv } from "./env";

type SessionUser = {
  userEmail: string;
};

export async function getSessionUser() {
  const session = await useSession<SessionUser>({
    password: getServerEnv().SESSION_SECRET,
  });
  if (!session.data.userEmail) {
    return null;
  }
  return {
    email: session.data.userEmail,
  };
}
export async function setSessionUser(userEmail: string) {
  const session = await useSession<SessionUser>({
    password: getServerEnv().SESSION_SECRET,
  });
  await session.update({
    userEmail,
  });
}
export async function clearSession() {
  const session = await useSession<SessionUser>({
    password: getServerEnv().SESSION_SECRET,
  });
  await session.clear();
}
