#!/bin/bash

# EcoReward Quick Deploy Script
# This script helps prepare and deploy to GitHub Pages

echo "🌿 EcoReward Deployment Script"
echo "================================"
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "⚠️  Git repository not initialized."
    echo "Initializing git repository..."
    git init
    echo "✅ Git repository initialized"
fi

# Check for required files
echo "📋 Checking required files..."
required_files=("index.html" "style.css" "script.js" "supabase.js" "config.js")
missing_files=()

for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
        missing_files+=("$file")
    else
        echo "  ✅ $file"
    fi
done

if [ ${#missing_files[@]} -gt 0 ]; then
    echo "⚠️  Missing files: ${missing_files[*]}"
    echo "Please ensure all required files are present."
    exit 1
fi

echo ""
echo "🔧 Preparing for deployment..."

# Add all files
git add .

# Check if there are changes
if git diff --cached --quiet; then
    echo "ℹ️  No changes to commit."
else
    echo "📝 Committing changes..."
    git commit -m "Deploy EcoReward website"
fi

echo ""
echo "🚀 Next steps:"
echo "1. Create a GitHub repository at https://github.com/new"
echo "2. Add remote: git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git"
echo "3. Push to GitHub: git push -u origin main"
echo "4. Enable GitHub Pages in repository settings"
echo "5. Your site will be at: https://YOUR_USERNAME.github.io/REPO_NAME/"
echo ""
echo "📖 See DEPLOYMENT.md for detailed instructions."
