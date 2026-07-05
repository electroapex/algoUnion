export function cn(...inputs: any[]) {
  const classes: string[] = [];

  const process = (val: any) => {
    if (!val) return;
    if (typeof val === "string" || typeof val === "number") {
      classes.push(String(val));
    } else if (Array.isArray(val)) {
      val.forEach(process);
    } else if (typeof val === "object") {
      Object.entries(val).forEach(([key, value]) => {
        if (value) {
          classes.push(key);
        }
      });
    }
  };

  inputs.forEach(process);
  return classes.join(" ");
}
