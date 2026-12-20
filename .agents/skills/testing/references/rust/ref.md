# Rust testing

Use this guide with the [testing skill](../../SKILL.md) when writing, moving, or reviewing Rust tests.

## Placement and naming

- Keep all Rust test implementations, fixtures, fakes, and test helpers in the owning crate's `src/tests/` directory, including unit, integration, and E2E scenarios. Do not create a root-level `tests/` directory.
- Mirror the modules or features being tested: `src/parser.rs` maps to `src/tests/parser_test.rs`, and `src/parsing/header.rs` maps to `src/tests/parsing/header_test.rs`.
- Keep runtime files free of test implementations and inline test blocks. A `#[cfg(test)] mod tests;` declaration is allowed to load separate test files; it contains no test implementation.
- Require the `_test.rs` suffix for every file containing tests, across unit, integration, and E2E scenarios. Module wiring files (`mod.rs`) and helper-only files may keep descriptive names without the suffix; keep test functions in the suffixed files.
- Use Rust's `snake_case` filenames and descriptive test names such as `rejects_empty_header`. Create only the directories and helpers needed by current tests.
- When moving existing tests, preserve their scenarios and assertions and remove the old implementations after verifying the replacement tests are discovered. Update imports and remove obsolete test-target configuration when applicable.

## Module wiring

Files under `src/tests/` are not automatically discovered. Register them as test-only modules so they are excluded from normal builds:

```text
my_crate/
├── Cargo.toml
└── src/
    ├── lib.rs
    ├── parsing/
    │   ├── mod.rs
    │   └── header.rs
    └── tests/
        ├── mod.rs
        └── parsing/
            ├── mod.rs
            └── header_test.rs
```

In `src/lib.rs`:

```rust
#[cfg(test)]
mod tests;
```

In `src/tests/mod.rs`:

```rust
mod parsing;
```

In `src/tests/parsing/mod.rs`:

```rust
mod header_test;
```

Put test functions in `src/tests/parsing/header_test.rs` and import the tested code with `crate::parsing::header::...`. Keep shared helpers under `src/tests/` and declare their modules in the test module tree. For binary-only crates, register the test module from `src/main.rs`; in packages with both targets, register each suite only in the target it tests to avoid duplicate execution.

## Visibility and test scope

- These tests belong to the same crate, so they can use accessible `pub(crate)` APIs. A root test module does not automatically gain access to private items in sibling modules. Prefer testing private logic through observable behavior without widening visibility solely for tests.
- If direct private access is necessary to preserve meaningful existing coverage, load the separate test file as a child of the tested module with a test-gated `#[path = "..."] mod tests;` declaration. Resolve the path relative to the declaring source file and keep the test file physically under `src/tests/`. Register that file only once; do not also load it through the root test tree. Do not include runtime source by path to bypass visibility.
- Keep the testing skill's behavioral distinction regardless of Cargo target naming: isolated logic gets focused unit scenarios, collaborating components get integration scenarios, and controllers, adapters, and route handlers get E2E scenarios through their external interface. All test implementations still live under `src/tests/` and use `_test.rs` files.
- For subprocess E2E tests, explicitly build and locate the executable using the project's existing harness. Do not assume Cargo's integration-test-only executable environment variables are available to these unit-test targets.

## Verification

Run `cargo test --lib -- --list` for the example layout and confirm the intended nested tests appear, then run `cargo test --lib` and the relevant crate's `cargo test`. For binary-only crates, use `cargo test --bin <name>` instead of `--lib`. In a workspace, select the owning package with `-p <package>`. Report commands and actual results; if Cargo is unavailable, report verification as unavailable.

See the official [Rust test organization guide](https://doc.rust-lang.org/book/ch11-03-test-organization.html) for module visibility and test compilation rules. Keeping every test implementation under `src/tests/` is Alpha's project convention.
