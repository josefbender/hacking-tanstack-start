import { Button } from "@/components/ui/button";
import { logouFn } from "@/lib/auth";
import { Link, useRouteContext, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

export const TopBar = () => {
  const { user } = useRouteContext({ from: "__root__" });
  const router = useRouter();
  const logoutClientFn = useServerFn(logouFn);
  const onLogoutClick = async () => {
    await logoutClientFn();
    router.invalidate();
  };
  return (
    <div className="mx-auto max-w-3xl p-6 flex items-center justify-between">
      <Link to={"/"} className="text-xl font-bold cursor-pointer select-none">
        Tech Blog
      </Link>
      <div className="flex gap-2">
        {user ? (
          <Button variant={"secondary"} onClick={() => onLogoutClick()}>
            Logout
          </Button>
        ) : (
          <Button variant={"secondary"} asChild>
            <Link to={"/login"}>Login</Link>
          </Button>
        )}
        <Link to={"/edit"}>
          <Button>{user ? `My Posts` : "Get Started"}</Button>
        </Link>
      </div>
    </div>
  );
};