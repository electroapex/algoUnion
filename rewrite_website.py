import re

with open("apps/admin-panel/src/routes/_authenticated/dashboard/website.tsx", "r") as f:
    content = f.read()

# I will just write a new file instead of complex parsing.
