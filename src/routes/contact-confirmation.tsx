import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IconCheck } from "@tabler/icons-react";

export const Route = createFileRoute("/contact-confirmation")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto p-12">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
              <IconCheck className="dark:text-primary" />
            </div>
          </div>
          <CardTitle className="text-center">
            Message Sent Successfully!
          </CardTitle>
          <CardDescription className="text-center">
            Thank you for reaching out. We&apos;ve received your message and
            will get back to you as soon as possible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-center text-muted-foreground">
              You should receive a confirmation email shortly.
            </p>
            <div className="flex flex-col gap-3 items-center">
              <Link to="/">
                <Button>Back to Home</Button>
              </Link>

              <Link
                to="/contact"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Button size={"xs"} variant={"ghost"}>
                  Send Another Message
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
