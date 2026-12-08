# Deployments and static hosting

Handover has no published deployment. No contract has been deployed to Testnet from this repository, and there are no deployment IDs or transaction hashes to record. The commands below are instructions only; they have not been exercised against Testnet.

## Deploy the contract to Testnet

The deployment requires Rust, the `wasm32v1-none` target, the Stellar CLI, a funded Testnet identity, network access, and a Testnet token contract ID. The CLI's official Testnet guide documents the build and deploy flow and its `--source-account` and `--network testnet` options: [Deploy to Testnet](https://developers.stellar.org/docs/build/smart-contracts/getting-started/deploy-to-testnet). The CLI manual documents `contract build` and `contract deploy`: [Stellar CLI manual](https://developers.stellar.org/docs/tools/cli/stellar-cli).

Install the WebAssembly target and create or fund a CLI identity:

```sh
rustup target add wasm32v1-none
stellar keys generate handover-deployer --network testnet --fund
```

Choose a Testnet token contract that you trust. Set its address and the funded identity, then run the repository script from the repository root:

```sh
STELLAR_IDENTITY=handover-deployer \
HANDOVER_TOKEN_CONTRACT_ID=C… \
scripts/deploy.sh
```

The script builds `handover-escrow`, deploys it to Testnet, prints the returned contract address, and writes `web/.env`. It sets `VITE_STELLAR_NETWORK=TESTNET`, the public Testnet RPC URL, the new escrow address, and the token address. It never selects Mainnet. The generated `.env` is ignored by Git and should not be committed.

The deployer must have enough Testnet XLM for transaction fees. The delivery token address is a configuration input; the script does not deploy or verify a token. `web/.env` contains only public network and contract addresses. Never put private keys or seed phrases in it.

## Use the command-line helper

`scripts/handover-cli.sh` invokes the contract using Stellar CLI. It reads `HANDOVER_CONTRACT_ID`, or falls back to `VITE_ESCROW_CONTRACT_ID` in `web/.env`. Set `STELLAR_IDENTITY` to the CLI identity that must authorize the call. For example:

```sh
STELLAR_IDENTITY=sender scripts/handover-cli.sh create \
  G_SENDER G_COURIER G_RECIPIENT C_TOKEN 10000000 2000 12345678
STELLAR_IDENTITY=courier scripts/handover-cli.sh pickup 1
STELLAR_IDENTITY=recipient scripts/handover-cli.sh receipt 1
STELLAR_IDENTITY=sender scripts/handover-cli.sh inspect 1
```

The `create` amount is an integer number of token base units. `pickup_bps` is measured in basis points, with a maximum of 5000. `expiry_ledger` is a future ledger sequence and must fit the network's maximum storage TTL. Replace the sample accounts, token, amount, and ledger with valid Testnet values. The generated Stellar CLI invocation may request additional Soroban authorization signatures. Use `cancel`, `refund`, and `extend-ttl` for the corresponding contract functions. Run `scripts/handover-cli.sh --help` for the full command list.

A CLI identity that submits a transaction must be the correct signing party when the contract requires sender, courier, or recipient authorization. Read [`AUTHORIZATION.md`](AUTHORIZATION.md) before using real accounts. Confirm transaction details before signing.

## Host the web app as a static site

The front end is a Vite single-page app. It has no server component and can be hosted by any static file host that supports a fallback to `index.html` for client-side routes.

From `web/`, copy `.env.example` to `.env` and replace the placeholder escrow and token contract addresses with the Testnet addresses you intend to use. Then install the locked dependencies and build:

```sh
npm ci --legacy-peer-deps
npm run build
```

Publish the contents of `web/dist/`. Configure the host to serve `index.html` for paths such as `/send`, `/recipient`, and `/status` so direct navigation and refresh work. Set the four `VITE_` values during the build if the host builds the project. Vite embeds them in public JavaScript; they must not contain secrets. Do not configure Mainnet values. The app checks the Stellar Testnet passphrase before allowing a Freighter transaction.

## Deployment record

When a Testnet deployment is performed, add a dated record here with the deployed contract ID, token contract ID, transaction hash, source commit, Wasm SHA-256, and the Stellar CLI and Rust versions used. Do not add a record until deployment and verification have actually completed.
