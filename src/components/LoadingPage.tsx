import { Spinner } from "@/components/ui/spinner";

export const DefaultPendingPage = () => {
  return (
    <div className="w-full min-h-56 flex items-center justify-center">
      <Spinner className="mx-auto size-16" />
    </div>
  );
};
