import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "gradient-primary text-primary-foreground shadow hover:opacity-90 hover-glass-glow ring-1 ring-white/20",
        destructive:
          "bg-destructive/80 backdrop-blur-md text-destructive-foreground shadow-sm hover:bg-destructive/90 hover-glass-glow ring-1 ring-destructive/30",
        outline:
          "glass-panel shadow-sm hover:bg-accent/50 hover:text-accent-foreground hover:",
        secondary:
          "bg-secondary/40 backdrop-blur-md text-secondary-foreground shadow-sm hover:bg-secondary/60 hover-glass-glow ring-1 ring-secondary/20",
        ghost: "hover:bg-accent/50 hover:text-accent-foreground transition-all duration-300",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, ref, ...props }: ButtonProps & { ref?: React.RefObject<HTMLButtonElement> | React.RefCallback<HTMLButtonElement> | null }) {
  // We disabled asChild to prevent Radix Slot loops in React 19
  const Comp = "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
}

Button.displayName = "Button";

export { Button, buttonVariants };
