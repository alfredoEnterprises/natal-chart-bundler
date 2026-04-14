#!/bin/bash

echo "🧹 Cleaning old build..."
rm -rf dist
rm -f lambda.zip

echo "🔨 Compiling TypeScript..."
npx tsc

echo "📦 Creating lambda.zip..."
zip -r lambda.zip dist node_modules package.json > /dev/null

echo "✅ Build complete: lambda.zip is ready for upload"
