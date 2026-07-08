import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ref, ...props }: React.ComponentProps<"input"> & { ref?: React.RefObject<HTMLInputElement> | React.RefCallback<HTMLInputElement> | null }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-xl border border-input bg-input/40 backdrop-blur-md px-3 py-1 text-base shadow-sm transition-all duration-300 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:bg-background/80 hover:bg-input/60 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
}

Input.displayName = "Input";

export { Input };
