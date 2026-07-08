import re

with open("apps/admin-panel/src/index.css", "r") as f:
    content = f.read()

# Replace :root block
root_pattern = re.compile(r":root\s*{[^}]+}", re.MULTILINE | re.DOTALL)
new_root = """
:root {
  --radius: 1rem;

  /* Base surfaces - Light frosted glass background */
  --background: oklch(0.97 0.01 250);
  --foreground: oklch(0.15 0.02 265);
  --card: oklch(1 0 0 / 0.7);
  --card-foreground: oklch(0.15 0.02 265);
  --popover: oklch(1 0 0 / 0.85);
  --popover-foreground: oklch(0.15 0.02 265);
  --muted: oklch(0.95 0.01 250 / 0.5);
  --muted-foreground: oklch(0.45 0.02 260);
  --border: oklch(0.92 0.008 255 / 0.5);
  --input: oklch(0.94 0.008 255 / 0.5);
  --ring: oklch(0.68 0.16 220);

  /* Brand - Teal (#22B2BE approx) */
  --primary: oklch(0.68 0.16 220);
  --primary-foreground: oklch(0.99 0 0);
  --primary-glow: oklch(0.68 0.16 220 / 0.4);
  --secondary: oklch(0.9 0.02 250);
  --secondary-foreground: oklch(0.15 0.02 265);
  --accent: oklch(0.94 0.02 250 / 0.6);
  --accent-foreground: oklch(0.15 0.02 265);

  /* Status */
  --success: oklch(0.68 0.16 155);
  --success-foreground: oklch(0.99 0 0);
  --warning: oklch(0.78 0.16 75);
  --warning-foreground: oklch(0.2 0.03 60);
  --destructive: oklch(0.62 0.24 25);
  --destructive-foreground: oklch(0.99 0 0);

  /* Charts */
  --chart-1: oklch(0.68 0.16 220);
  --chart-2: oklch(0.55 0.24 300);
  --chart-3: oklch(0.72 0.13 210);
  --chart-4: oklch(0.68 0.16 155);
  --chart-5: oklch(0.78 0.16 75);

  /* Sidebar */
  --sidebar: oklch(1 0 0 / 0.6);
  --sidebar-foreground: oklch(0.15 0.02 265);
  --sidebar-primary: oklch(0.68 0.16 220);
  --sidebar-primary-foreground: oklch(0.99 0 0);
  --sidebar-accent: oklch(0.95 0.01 250 / 0.6);
  --sidebar-accent-foreground: oklch(0.15 0.02 265);
  --sidebar-border: oklch(0.9 0.01 255 / 0.4);
  --sidebar-ring: oklch(0.68 0.16 220);

  /* Glass surface */
  --glass: oklch(1 0 0 / 0.6);
  --glass-border: oklch(1 0 0 / 0.8);

  /* Gradients & shadows */
  --gradient-primary: linear-gradient(135deg, oklch(0.68 0.16 220), oklch(0.6 0.16 230));
  --gradient-accent: linear-gradient(135deg, oklch(0.75 0.13 210), oklch(0.68 0.16 220));
  --gradient-surface: linear-gradient(180deg, oklch(1 0 0 / 0.8), oklch(1 0 0 / 0.4));
  --shadow-sm: 0 2px 4px 0 oklch(0.1 0.02 265 / 0.02);
  --shadow-md: 0 8px 24px -4px oklch(0.1 0.02 265 / 0.05), 0 4px 8px -4px oklch(0.1 0.02 265 / 0.02);
  --shadow-lg: 0 16px 40px -8px oklch(0.1 0.02 265 / 0.08), 0 8px 16px -4px oklch(0.1 0.02 265 / 0.04);
  --shadow-glow: 0 0 40px -8px oklch(0.68 0.16 220 / 0.35);
}"""

content = root_pattern.sub(new_root.strip(), content, count=1)

dark_pattern = re.compile(r"\.dark\s*{[^}]+}", re.MULTILINE | re.DOTALL)
new_dark = """
.dark {
  --background: oklch(0.15 0.03 260);
  --foreground: oklch(0.97 0.005 250);
  --card: oklch(0.2 0.03 265 / 0.4);
  --card-foreground: oklch(0.97 0.005 250);
  --popover: oklch(0.2 0.03 265 / 0.7);
  --popover-foreground: oklch(0.97 0.005 250);
  --muted: oklch(0.24 0.02 265 / 0.5);
  --muted-foreground: oklch(0.75 0.02 260);
  --border: oklch(1 0 0 / 0.1);
  --input: oklch(1 0 0 / 0.05);
  --ring: oklch(0.68 0.16 220);

  --primary: oklch(0.68 0.16 220);
  --primary-foreground: oklch(0.12 0.02 265);
  --primary-glow: oklch(0.68 0.16 220 / 0.5);
  --secondary: oklch(0.3 0.03 265 / 0.5);
  --secondary-foreground: oklch(0.97 0.005 250);
  --accent: oklch(0.25 0.03 265 / 0.6);
  --accent-foreground: oklch(0.97 0.005 250);

  --success: oklch(0.72 0.17 155);
  --success-foreground: oklch(0.12 0.02 265);
  --warning: oklch(0.8 0.16 75);
  --warning-foreground: oklch(0.15 0.02 60);
  --destructive: oklch(0.68 0.22 25);
  --destructive-foreground: oklch(0.99 0 0);

  --chart-1: oklch(0.68 0.16 220);
  --chart-2: oklch(0.7 0.2 300);
  --chart-3: oklch(0.75 0.13 210);
  --chart-4: oklch(0.72 0.17 155);
  --chart-5: oklch(0.8 0.16 75);

  --sidebar: oklch(0.15 0.03 260 / 0.4);
  --sidebar-foreground: oklch(0.9 0.008 250);
  --sidebar-primary: oklch(0.68 0.16 220);
  --sidebar-primary-foreground: oklch(0.12 0.02 265);
  --sidebar-accent: oklch(0.24 0.02 265 / 0.5);
  --sidebar-accent-foreground: oklch(0.97 0.005 250);
  --sidebar-border: oklch(1 0 0 / 0.08);
  --sidebar-ring: oklch(0.68 0.16 220);

  --glass: oklch(0.15 0.03 260 / 0.4);
  --glass-border: oklch(1 0 0 / 0.1);

  --gradient-primary: linear-gradient(135deg, oklch(0.68 0.16 220), oklch(0.6 0.16 230));
  --gradient-accent: linear-gradient(135deg, oklch(0.75 0.13 210), oklch(0.68 0.16 220));
  --gradient-surface: linear-gradient(180deg, oklch(0.22 0.025 265 / 0.4), oklch(0.2 0.025 265 / 0.1));
  --shadow-sm: 0 2px 4px 0 oklch(0 0 0 / 0.3);
  --shadow-md: 0 8px 24px -4px oklch(0 0 0 / 0.4), 0 4px 8px -4px oklch(0 0 0 / 0.2);
  --shadow-lg: 0 16px 40px -8px oklch(0 0 0 / 0.6), 0 8px 16px -4px oklch(0 0 0 / 0.3);
  --shadow-glow: 0 0 60px -8px oklch(0.68 0.16 220 / 0.5);
}"""

content = dark_pattern.sub(new_dark.strip(), content, count=1)

glass_pattern = re.compile(r"@utility glass-panel\s*{[^}]+}", re.MULTILINE | re.DOTALL)
new_glass = """
@utility glass-panel {
  background: var(--glass);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-md);
}
@utility hover-glass-glow {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
@utility hover-glass-glow:hover {
  box-shadow: var(--shadow-glow);
  transform: translateY(-1px);
}
@utility hover-glass-glow:active {
  transform: translateY(1px) scale(0.98);
}
"""

content = glass_pattern.sub(new_glass.strip(), content, count=1)

with open("apps/admin-panel/src/index.css", "w") as f:
    f.write(content)
