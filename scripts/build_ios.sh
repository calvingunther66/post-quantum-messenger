#!/bin/bash
set -e

echo "Adding iOS Targets..."
rustup target add aarch64-apple-ios x86_64-apple-ios

echo "Initializing iOS Project..."
cd aether-client
cargo tauri ios init

echo "Building IPA..."
cargo tauri ios build
