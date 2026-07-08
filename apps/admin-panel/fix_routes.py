import re

file_path = "src/routeTree.gen.ts"
with open(file_path, "r") as f:
    content = f.read()

# Routes to remove
routes_to_remove = [
    "analytics", "announcements", "blog", "interviews", 
    "programs", "recruiters", "roles", "students"
]

for route in routes_to_remove:
    # Remove import
    content = re.sub(rf"import {{ Route as AuthenticatedAdmin{route.capitalize()}RouteImport }} from '\./routes/_authenticated/dashboard/{route}'\n", "", content)
    
    # Remove route update block
    content = re.sub(rf"const AuthenticatedAdmin{route.capitalize()}Route =[\s\S]*?}} as any\)\n", "", content)
    
    # Remove from FileRoutesByFullPath
    content = re.sub(rf"\s*'/dashboard/{route}': typeof AuthenticatedAdmin{route.capitalize()}Route\n", "\n", content)
    
    # Remove from FileRoutesByTo
    content = re.sub(rf"\s*'/dashboard/{route}': typeof AuthenticatedAdmin{route.capitalize()}Route\n", "\n", content)
    
    # Remove from FileRoutesById
    content = re.sub(rf"\s*'/_authenticated/dashboard/{route}': typeof AuthenticatedAdmin{route.capitalize()}Route\n", "\n", content)
    
    # Remove from fullPaths
    content = re.sub(rf"\s*\| '/dashboard/{route}'", "", content)
    
    # Remove from to
    content = re.sub(rf"\s*\| '/dashboard/{route}'", "", content)
    
    # Remove from id
    content = re.sub(rf"\s*\| '/_authenticated/dashboard/{route}'", "", content)
    
    # Remove from FileRoutesByPath
    content = re.sub(rf"\s*'/_authenticated/dashboard/{route}': {{[\s\S]*?parentRoute: typeof AuthenticatedAdminRouteRoute\n\s*}}\n", "", content)
    
    # Remove from AuthenticatedAdminRouteRouteChildren
    content = re.sub(rf"\s*AuthenticatedAdmin{route.capitalize()}Route: typeof AuthenticatedAdmin{route.capitalize()}Route\n", "\n", content)
    
    # Remove from AuthenticatedAdminRouteRouteChildren object
    content = re.sub(rf"\s*AuthenticatedAdmin{route.capitalize()}Route: AuthenticatedAdmin{route.capitalize()}Route,\n", "\n", content)


with open(file_path, "w") as f:
    f.write(content)
