export function cva<T>(
  base: string,
  config?: {
    variants?: T;
    defaultVariants?: { [K in keyof T]?: keyof T[K] };
  }
) {
  return (props?: { [K in keyof T]?: keyof T[K] } & { className?: string }) => {
    let result = base;
    const variants = config?.variants as any;
    const defaultVariants = config?.defaultVariants as any;

    if (variants) {
      Object.keys(variants).forEach((key) => {
        const val = (props as any)?.[key] !== undefined ? (props as any)[key] : defaultVariants?.[key];
        if (val !== undefined && variants[key][val]) {
          result += " " + variants[key][val];
        }
      });
    }

    const className = props?.className;
    if (className) {
      result += " " + className;
    }

    return result;
  };
}

export type VariantProps<T extends (...args: any) => any> = NonNullable<Parameters<T>[0]>;
