#!/bin/bash
set -e

echo "🚀 Preparing Project for Hostinger Deployment..."

VERSION="build_v_$(date +"%d-%h_%Ih_%Mm_%Ss_%p")"
echo "📌 Build version: $VERSION"

# Clean up any previous builds
echo "🧹 Cleaning up previous builds..."
rm -rf deploy_hostinger

# Create Hostinger directory structure
mkdir -p deploy_hostinger/core
mkdir -p deploy_hostinger/public_html

# 1. Build React Dashboard
echo "📦 Building React Dashboard Assets..."
cd apps/admin-panel
# npm install
npm run build
cd ../..

# 1.5 Build Main Laravel Vite Assets
echo "🎨 Building Main Web Assets (CSS/JS)..."
cd apps/main
# npm install
npm run build
cd ../..

# 2. Copy Laravel Core (excluding public, node_modules, .git)
echo "📂 Copying backend files to core directory..."
# Using rsync to exclude unnecessary files to keep the zip size small
rsync -a apps/main/ deploy_hostinger/core/ \
    --exclude public \
    --exclude node_modules \
    --exclude tests \
    --exclude storage/framework/cache/data/* \
    --exclude storage/framework/sessions/* \
    --exclude storage/framework/views/* \
    --exclude storage/logs/*

# 3. Copy Public Directory to public_html
echo "🌐 Copying public files to public_html..."
rsync -a apps/main/public/ deploy_hostinger/public_html/

# Remove Vite dev hot file if present
rm -f deploy_hostinger/public_html/hot

# 4. Modify public_html/index.php to point to the core directory and fix public_path()
echo "🔗 Linking public_html to core backend and fixing public path..."
sed -i "s|__DIR__.'/../storage|__DIR__.'/../core/storage|g" deploy_hostinger/public_html/index.php
sed -i "s|__DIR__.'/../vendor|__DIR__.'/../core/vendor|g" deploy_hostinger/public_html/index.php
sed -i "s|__DIR__.'/../bootstrap|__DIR__.'/../core/bootstrap|g" deploy_hostinger/public_html/index.php

# Inject $app->usePublicPath(__DIR__); before handleRequest to fix 404s and Vite issues
sed -i "s|\$app->handleRequest(Request::capture());|\$app->usePublicPath(__DIR__);\n\$app->handleRequest(Request::capture());|g" deploy_hostinger/public_html/index.php

# 5. Compress the release with 7-Zip (max compression, zip format)
echo "🗜 Compressing everything into $VERSION.zip..."
cd deploy_hostinger
7z a -tzip -mx=9 -mmt=on "../$VERSION.zip" core public_html > /dev/null
cd ..

# 6. Clean up
echo "🧹 Cleaning up deploy_hostinger directory..."
rm -rf deploy_hostinger

echo "✅ Build Complete!"
echo "--------------------------------------------------------"
echo "Your deployment file is ready: $VERSION.zip"
echo ""
echo "=== NEXT STEPS FOR HOSTINGER ==="
echo "1. Log into your Hostinger File Manager."
echo "2. Upload '$VERSION.zip' to your root directory (usually /domains/www.your-site.com/)."
echo "3. Extract the zip file."
echo "4. You will now have a 'core' folder and a 'public_html' folder — the structure is already correct."
echo "   - 'public_html/' maps to your Hostinger web root (served over HTTP/S)."
echo "   - 'core/' sits alongside it (not served, but accessible to PHP)."
echo "5. Open the '.env' file inside the 'core' folder and update:"
echo "   APP_URL=https://www.your-site.com"
echo "   DB_DATABASE=your_hostinger_db"
echo "   DB_USERNAME=your_hostinger_db_user"
echo "   DB_PASSWORD=your_hostinger_db_password"
echo "6. Inside 'core/storage', create these directories if missing: framework/cache/data, framework/sessions, framework/views, logs"
echo "7. Run 'php artisan storage:link' to create the public storage symlink (or manually create it)."
echo "8. Run 'php artisan migrate --force' via SSH or Hostinger terminal to create your database tables."
echo "9. Set permissions: chmod -R 775 core/storage core/bootstrap/cache"
echo "========================================================"
