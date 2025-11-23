#!/bin/bash
set -e

echo "Adding Cortex-M4 Target..."
rustup target add thumbv7em-none-eabihf

echo "Building Static Library for Flipper Zero..."
cd quantum-guard
cargo build --release --target thumbv7em-none-eabihf --no-default-features

echo "Artifact created at: target/thumbv7em-none-eabihf/release/libquantum_guard.a"
