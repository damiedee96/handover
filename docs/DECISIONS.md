# Architecture decisions

## Rust and contract

| Dependency | Pinned version | Reason |
|---|---|---|
| `soroban-sdk` | `29.0.1` | Provides the Soroban contract API used by this codebase. The Rust lockfile records the exact resolved version. |
| Rust edition | `2021` | Supported edition for the contract crate and SDK toolchain. |
| `wasm32v1-none` target | Rust target component | Required to compile a Soroban contract to WebAssembly. |

## TypeScript and web

| Dependency | Pinned version | Reason |
|---|---|---|
| `vite` | `6.4.5` | Development server and static production bundler for the React app. |
| `react` / `react-dom` | `19.1.8` | Component rendering and browser UI state. |
| `react-router-dom` | `6.30.1` | Client-side routing between the app's pages. |
| `qrcode.react` | `4.2.0` | Renders recipient and courier share links as QR codes. |
| `@stellar/stellar-sdk` | `13.2.0` | Builds and simulates Soroban transactions and decodes contract values. |
| `@stellar/freighter-api` | `6.0.1` | Requests wallet access and delegates transaction signing to Freighter. |
| `typescript` | `5.8.3` | Type checking for the frontend source. |

The web dependency versions are exact in `web/package.json` and recorded in `web/package-lock.json`. The contract's exact resolved dependency versions are recorded in `Cargo.lock`. These files, rather than machine-specific caches, define the build inputs.

## Security choices

- The recipient's wallet authorization is required for `confirm_receipt`. No bearer secret is generated or sent.
- The web app does not request, store, or transmit wallet secret keys. Freighter signs transactions.
- The project is Testnet-only and rejects a configured non-Testnet network.
- The contract accepts a token contract address. Users must trust that token contract to follow the expected token interface and transfer semantics.

## Numeric precision

Token amounts are stored as `i128` in the contract using the token's smallest unit. The web form currently converts the entered amount using seven decimal places. Use tokens with seven decimals unless the app's amount conversion is updated for the selected token.

## Network configuration

The RPC URL, escrow contract address, and token address come from `VITE_*` environment variables. `web/.env.example` documents the Testnet settings. Real environment values and secret keys must not be committed.
