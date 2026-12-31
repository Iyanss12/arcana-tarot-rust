# Contributing to Arcana Tarot Rust

Thank you for your interest in contributing to **Arcana Tarot Rust**!

## Development Principles
- **Zero External Cargo Crates:** Keep `Cargo.toml` free of third-party crate dependencies so the binary remains self-contained and fast to compile.
- **Offline-First & Bundled Assets:** All card artwork (`tarot-assets/`) and frontend assets (`web/`) are embedded into the binary via `build.rs` / `include_bytes!`.
- **Branches:**
  - `v1` — stable release line (`tarot_rust.exe`)
  - `lab-v2` — multi-deck, skins, mystic UI, and RAM store (`tarot_rust_lab.exe`)

## Pull Request Workflow
1. **Fork** this repository and create a feature/fix branch from `v1` or `lab-v2`.
2. Run tests and verify release compilation:
   ```powershell
   cargo test
   cargo build --release
   ```
3. Open a **Pull Request** targeting the appropriate branch (`v1` or `lab-v2`) with a clear description.
