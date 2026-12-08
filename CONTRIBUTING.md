# Contributing

Handover is a Testnet-only prototype. It has not been independently audited and has no verified Testnet deployment. Contributions must not add Mainnet support or imply that the contract is safe for real funds.

## Project boundaries

Keep changes within the existing Rust, React, Vite, TypeScript, and Soroban stack unless a maintainer approves an architecture change. Do not add server components, analytics, external services, or custom cryptography. Never commit `.env` files, private keys, seed phrases, personal data, or real account credentials.

## Set up a local checkout

Install stable Rust with `rustfmt` and `clippy`, Node.js 22, and npm. The `wasm32v1-none` target and Stellar CLI are needed to build or deploy the contract Wasm. Testnet deployment also requires a funded Stellar CLI identity and Testnet network access.

Fork the repository, then clone your fork:

```sh
git clone https://github.com/<your-account>/handover.git
cd handover
rustup target add wasm32v1-none
```

Install the web dependencies from the lockfile:

```sh
cd web
npm ci --legacy-peer-deps
cd ..
```

The web app needs Testnet configuration values at build time. Copy `web/.env.example` to `web/.env` and replace the placeholder contract IDs only when you have valid Testnet contracts. The file is ignored by Git. Do not put secrets in it.

## Run checks

Run the contract checks from the repository root:

```sh
cargo fmt --check
cargo clippy -- -D warnings
cargo test
```

If the Stellar CLI and WebAssembly target are installed, build the contract with:

```sh
stellar contract build --package handover-escrow --locked
```

Run the web checks from `web/`:

```sh
npm run typecheck
npm run test
npm run build
```

Include the commands relevant to your change in the pull request. If a check cannot run, state the missing prerequisite and do not claim it passed.

## Branch and pull request flow

Open or find an issue before starting a larger change. Create a focused branch from `main` using `feat/<topic>`, `fix/<topic>`, or `docs/<topic>`. Keep commits small and limited to one logical change. Push your branch to your fork and open a pull request against `main`.

A pull request should explain the problem, the change, the commands run, and any manual checks that remain. Update the README, changelog, authorization notes, limitations, threat model, or roadmap when behavior or project status changes. Record new Soroban behavior in `docs/SOROBAN_NOTES.md` with a source link. Record dependency or architecture decisions in `docs/DECISIONS.md`.

Do not deploy to Testnet as part of routine CI. Do not submit a Mainnet deployment or use real funds. The project remains Testnet-only because it has not been audited, deployment and recovery operations are not complete, and the contract cannot verify physical delivery or resolve disputes.

## Code conventions

Rust uses standard `rustfmt` formatting, explicit contract errors, checked arithmetic, and authorization checks on privileged entrypoints. Avoid `unwrap` and `expect` in production contract code. TypeScript is strict; explain any `any` use in a nearby comment. Keep source files focused and under 600 lines where practical.

## Report security issues privately

Do not open a public issue for an unpatched vulnerability. Follow the private reporting instructions in [`SECURITY.md`](SECURITY.md).
