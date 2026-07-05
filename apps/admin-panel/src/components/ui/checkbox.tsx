import * as React from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

function Checkbox({ className, ref, checked, onCheckedChange, ...props }: Omit<React.ComponentProps<"input">, "checked" | "onChange"> & { checked?: boolean, onCheckedChange?: (checked: boolean) => void, ref?: React.Ref<HTMLInputElement> }) {
  return (
    <div className="relative inline-flex items-center justify-center">
      <input
        type="checkbox"
        ref={ref}
        checked={checked}
        onChange={(e) => onCheckedChange?.(e.target.checked)}
        className={cn(
          "peer h-4 w-4 shrink-0 rounded-sm border border-primary shadow cursor-pointer appearance-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 checked:bg-primary checked:text-primary-foreground",
          className,
        )}
        {...props}
      />
      {checked && (
        <Check className="absolute h-3 w-3 pointer-events-none text-primary-foreground" />
      )}
    </div>
  );
}

Checkbox.displayName = "Checkbox";

export { Checkbox };
