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
| `vite` | `8.4.2` | Development server and static production bundler for the React app. |
| `@vitejs/plugin-react` | `6.3.1` | React transform and development integration for Vite. |
| `react` / `react-dom` | `19.1.8` | Component rendering and browser UI state. |
| `react-router-dom` | `7.18.7` | Client-side routing between the app's pages. |
| `qrcode.react` | `4.2.0` | Renders recipient and courier share links as QR codes. |
| `@stellar/stellar-sdk` | `17.5.0` | Builds and simulates Soroban transactions and decodes contract values. |
| `@stellar/freighter-api` | `6.0.1` | Requests wallet access and delegates transaction signing to Freighter. |
| `typescript` | `5.8.3` | Type checking for the frontend source. |
| `vitest` | `5.1.2` | Runs the frontend unit and component tests. |
| `jsdom` | `31.0.1` | Provides the DOM environment used by component tests. |

The web dependency versions are exact in `web/package.json` and recorded in `web/package-lock.json`. The contract's exact resolved dependency versions are recorded in `Cargo.lock`. These files, rather than machine-specific caches, define the build inputs.

## Dependency audit and bundle size

On 2026-12-08, both `npm audit --omit=dev` and full `npm audit` reported zero vulnerabilities. There are no remaining audit findings to list.

Vite 8 uses Rolldown's `build.rolldownOptions.output.codeSplitting` configuration to group the Stellar SDK and its dependencies. The verified production build emitted a largest JavaScript chunk of 397.76 kB and a main chunk of 274.58 kB. No chunk exceeded Vite's 500 kB warning threshold. The bundle was also exercised in a browser: the Status page queried Testnet delivery 0 and rendered its event timeline. A smaller max-size split had failed at Stellar XDR schema initialization, so that configuration was discarded.

## Security choices

- The recipient's wallet authorization is required for `confirm_receipt`. No bearer secret is generated or sent.
- The web app does not request, store, or transmit wallet secret keys. Freighter signs transactions.
- The project is Testnet-only and rejects a configured non-Testnet network.
- The contract accepts a token contract address. Users must trust that token contract to follow the expected token interface and transfer semantics.
- The contract has not had an independent security audit. Testnet use is not evidence of Mainnet readiness.

## Numeric precision

Token amounts are stored as `i128` in the contract using the token's smallest unit. The web form currently converts the entered amount using seven decimal places. Use tokens with seven decimals unless the app's amount conversion is updated for the selected token.

## Network configuration

The RPC URL, escrow contract address, and token address come from `VITE_*` environment variables. `web/.env.example` documents the Testnet settings. Real environment values and secret keys must not be committed.

The GitHub Pages workflow sets the public Testnet contract and token IDs directly because the current GitHub integration cannot create repository Actions variables. These contract addresses are public values, not secrets. The repository Pages site still requires an owner-authorized enablement step.
