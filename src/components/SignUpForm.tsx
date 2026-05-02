import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { z } from "zod";
import { signUpFn } from "@/lib/auth";
import { signUpFnSchema } from "@/lib/auth";

type SignUpFormValues = z.infer<typeof signUpFnSchema>;

type SignUpFormProps = {
  switchToLogIn: () => void;
};

export function SignUpForm({ switchToLogIn }: SignUpFormProps) {
  const router = useRouter();
  const clientSignUpFn = useServerFn(signUpFn);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFnSchema),
  });

  const onSubmit = async (data: SignUpFormValues) => {
    try {
      await clientSignUpFn({ data });
      router.invalidate();
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Sign up failed",
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto p-12">
      <Card>
        <CardHeader>
          <CardTitle>Create a new account</CardTitle>
          <CardDescription>
            Enter your email below to create your new account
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
                  {isSubmitting ? "Creating account..." : "Create Account"}
                </Button>

                <FieldDescription className="text-center">
                  Already have an account?{" "}
                  <button onClick={switchToLogIn} className="underline">
                    Log In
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
