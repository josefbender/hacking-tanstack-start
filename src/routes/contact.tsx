import { createFileRoute } from "@tanstack/react-router";
import { ContactForm } from "@/components/ContactForm";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  component: RouteComponent,
  head: () =>
    seoHead({
      title: "Contact Us - Tech Blog",
      description:
        "Have questions or want to get in touch? Contact the Tech Blog team for support, feedback, or inquiries.",
    }),
});

function RouteComponent() {
  const navigate = Route.useNavigate();
  return (
    <ContactForm onSubmit={() => navigate({ to: "/contact-confirmation" })} />
  );
}
