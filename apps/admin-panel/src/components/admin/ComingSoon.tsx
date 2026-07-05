import { Sparkles } from "lucide-react";

export function ComingSoon({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl gradient-primary shadow-glow">
        <Sparkles className="h-5 w-5 text-primary-foreground" />
      </div>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {description ??
          "This module is being crafted. Come back soon to explore it."}
      </p>
    </div>
  );
}
