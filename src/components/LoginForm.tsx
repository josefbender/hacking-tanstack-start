import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { z } from "zod";
import { loginFn } from "@/lib/auth";
import { loginFnSchema } from "@/lib/auth";

type LoginFormValues = z.infer<typeof loginFnSchema>;

type LoginFormProps = {
  switchToSignUp: () => void;
};

export function LoginForm({ switchToSignUp }: LoginFormProps) {
  const router = useRouter();
  const clientLoginFn = useServerFn(loginFn);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFnSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await clientLoginFn({ data });
      router.invalidate();
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Sign up failed",
      });
    }
  };

  return (
    <div className={"flex flex-col gap-6 max-w-xl mx-auto p-12"}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  {...register("email")}
                />
                <FieldError errors={[errors.email]} />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                </div>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                />
                <FieldError errors={[errors.password]} />
              </Field>
              <FieldError errors={[errors.root]} />
              <Field>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Logging in..." : "Login"}
                </Button>

                <FieldDescription className="text-center">
                  Don&apos;t have an account?{" "}
                  <button onClick={switchToSignUp} className="underline">
                    Sign up
                  </button>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
