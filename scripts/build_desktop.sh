#!/bin/bash
set -e

echo "Building Core Library..."
cargo build --release

echo "Building Client App..."
cd aether-client
npm install
npm run tauri build
