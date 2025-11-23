#!/bin/bash
set -e

echo "Adding Android Targets..."
rustup target add aarch64-linux-android armv7-linux-androideabi

echo "Initializing Android Project..."
cd aether-client
cargo tauri android init

echo "Building APK..."
cargo tauri android build
