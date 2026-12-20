# Testnet deployment and static hosting

## Verified Testnet deployment

The Handover escrow contract was deployed on Stellar Testnet on 2026-12-08. The contract is [`CBO4KRO3PZITZRJZRUWFFFVUN2JU3DKQDCVPF5HX4Y2RXOHB6VBJHCXZ`](https://stellar.expert/explorer/testnet/contract/CBO4KRO3PZITZRJZRUWFFFVUN2JU3DKQDCVPF5HX4Y2RXOHB6VBJHCXZ). It uses the native XLM Stellar Asset Contract, [`CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`](https://stellar.expert/explorer/testnet/contract/CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC).

The deployed Wasm artifact is 10,639 bytes. Its SHA-256 is `1e12c82db16140170ad473cc17b0fa6ccac7f88959f9a3da2bd7d33d8e5cf67e`, matching the Wasm hash verified on-chain. The build used Rust 1.97.1 and Stellar CLI 30.0.1.

The deployment used local `main` at original commit `0ffb8aa` plus a root `Cargo.toml` production-feature change that removed `testutils`. That source change is included in pushed commit `a71fea5`; no contract-source changes followed deployment. The deployed Wasm hash matches the recorded build hash.

The verified deployment transactions are:

- Wasm installation, ledger 6149382: [`baa4b56ea5180be90a9aaabecdf0bfd5d84998a165639bd381e96362d066c86e`](https://stellar.expert/explorer/testnet/tx/baa4b56ea5180be90a9aaabecdf0bfd5d84998a165639bd381e96362d066c86e).
- Contract deployment, ledger 6149386: [`5321561bb9347fc0ed0aef1886bae2454eab21023b88ccb95e2ca2a2d4a7b194`](https://stellar.expert/explorer/testnet/tx/5321561bb9347fc0ed0aef1886bae2454eab21023b88ccb95e2ca2a2d4a7b194).

## Testnet lifecycle verification

Horizon confirmed successful results for all nine lifecycle transactions. Contract readback confirmed all four recorded states. The web Status page independently read delivery 0 and rendered its three-event timeline. Event-history gaps and RPC lookup failures are documented under [RPC event history on the Status page](LIMITATIONS.md#rpc-event-history-on-the-status-page); they do not change on-chain delivery state.

Delivery 0 completed. It contains 1.0000000 XLM. The sender created it at ledger 6149412 with transaction [`a7f6bdf79e606cb37d7a07f71aa56666a88398f299cc7d741005b0ffdd64acd7`](https://stellar.expert/explorer/testnet/tx/a7f6bdf79e606cb37d7a07f71aa56666a88398f299cc7d741005b0ffdd64acd7). The courier confirmed pickup at ledger 6149416 with transaction [`23a74884c2ec2bd7856f48fde654e2a4aacfbef7a8759443bb9061d9130d4fd0`](https://stellar.expert/explorer/testnet/tx/23a74884c2ec2bd7856f48fde654e2a4aacfbef7a8759443bb9061d9130d4fd0). The recipient confirmed receipt at ledger 6149419 with transaction [`c8701b06a844c9eec74ef4425ba031805d8246919c0b58793cc38ed95f5d2136`](https://stellar.expert/explorer/testnet/tx/c8701b06a844c9eec74ef4425ba031805d8246919c0b58793cc38ed95f5d2136). Readback showed `Completed`, with 0.2000000 XLM released at pickup and 0.8000000 XLM released after receipt.

Delivery 1 was cancelled before pickup. Creation succeeded at ledger 6149424 with transaction [`8bb24d2ea9b7954f72ede0bc610103381008d2dfc4c7e38449723d5a11d800cc`](https://stellar.expert/explorer/testnet/tx/8bb24d2ea9b7954f72ede0bc610103381008d2dfc4c7e38449723d5a11d800cc). Cancellation succeeded at ledger 6149428 with transaction [`7f1348c29b5b7f2c60825def8cdf0caffb5d5981883e3af64616edaf5779a2b6`](https://stellar.expert/explorer/testnet/tx/7f1348c29b5b7f2c60825def8cdf0caffb5d5981883e3af64616edaf5779a2b6). Readback showed `Cancelled` and a 0.5000000 XLM return.

Delivery 2 expired at ledger 6149438. Creation succeeded at ledger 6149435 with transaction [`abc680645d0a161c2184d22f4ed530fc29907842a0ff637335f93c6117cc7379`](https://stellar.expert/explorer/testnet/tx/abc680645d0a161c2184d22f4ed530fc29907842a0ff637335f93c6117cc7379). After ledger 6149439, the sender refunded it at ledger 6149442 with transaction [`e317d0747b09b1af95d6311fad232a0891a36b142306d268de8b012931ab5fbd`](https://stellar.expert/explorer/testnet/tx/e317d0747b09b1af95d6311fad232a0891a36b142306d268de8b012931ab5fbd). Readback showed `Refunded` and a 0.1000000 XLM return.

Delivery 3 was created at ledger 6149447 with transaction [`2556db5afda94313fc6fd7964a0add0aa9f127cbed9cf4955bf4aa9301281b12`](https://stellar.expert/explorer/testnet/tx/2556db5afda94313fc6fd7964a0add0aa9f127cbed9cf4955bf4aa9301281b12) and picked up at ledger 6149450 with transaction [`446017ebf695fb1dcac69e05d48e79ce76cebf6338cfbd1613d3fe081e1fa76e`](https://stellar.expert/explorer/testnet/tx/446017ebf695fb1dcac69e05d48e79ce76cebf6338cfbd1613d3fe081e1fa76e). It remained `PickedUp` for the authorization check.

Two negative cases were simulated and did not submit transactions. A courier calling `confirm_receipt` failed because the recipient's signing authorization was missing. Creating a delivery with duplicate parties failed with contract error `#9` (`DuplicateParty`). These simulations have no transaction hashes.

The four funded Testnet identities used public addresses only; no seed material is recorded here:

- Sender: `GCFOLLYMEYILCACTNNXHWZSIFZF5DJDIJ6MONFQ223V3IPAGF3SQ3AYP`
- Courier: `GDAX7YJXE5VGKNOUOM4LBNY6I7DXZFSDUPB2UKG2Q74FVWEN7Q4DZPZS`
- Recipient: `GAMO4KHDJNNWKCLK3ORLL3NESFIFXC47JZMVGIELVUYLMS523O7D3TD3`
- Second sender: `GADGKKCDBX6OLKX64PM5F6RH3Z2U3GYD3LLWGJ4JYG43PCRVUBWN5FQB`

## Static web app status

The Pages workflow is in `.github/workflows/pages.yml`. It embeds the public Testnet contract and token IDs, builds with `/handover/` as its base path, and copies `index.html` to `404.html` for SPA fallback. The build and artifact-upload job passed in [Actions run 48189559725](https://github.com/damiedee96/handover/actions/runs/48189559725), but the deployment job failed with `HttpError: Not Found`. `gh api repos/damiedee96/handover/pages` also returned 404. GitHub Pages is not enabled for the repository, so there is no live app URL.

Creating the Pages site through `gh api --method POST repos/damiedee96/handover/pages -f build_type=workflow` returned 403, `Resource not accessible by integration`. GitHub's [configure-pages action metadata](https://github.com/actions/configure-pages/blob/main/action.yml) states that enabling Pages requires a token other than `GITHUB_TOKEN`. Browser sign-in was unavailable, so Pages could not be enabled.

The local production preview was built with the verified Testnet contract and token IDs. Its Status page loaded delivery 0 and displayed the completed contract event timeline. Desktop and mobile captures are in [`screenshots/status-testnet-delivery-0-desktop.png`](screenshots/status-testnet-delivery-0-desktop.png) and [`screenshots/status-testnet-delivery-0-mobile.png`](screenshots/status-testnet-delivery-0-mobile.png). They show a local preview, not a hosted site. The preview browser had no Freighter extension, so it showed a wallet warning; read-only status lookup succeeded.

## Reproduce a Testnet deployment

Install the target and create or fund a Testnet identity. The repository script deploys the current contract and writes the public IDs to ignored `web/.env`:

```sh
rustup target add wasm32v1-none
stellar keys generate handover-deployer --network testnet --fund
STELLAR_IDENTITY=handover-deployer \
HANDOVER_TOKEN_CONTRACT_ID=CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC \
scripts/deploy.sh
```

The script uses `stellar contract build --package handover-escrow --locked` and deploys to Testnet. `web/.env` contains public addresses only. Never put a secret key or seed phrase in it.

Use [`scripts/handover-cli.sh`](../scripts/handover-cli.sh) for lifecycle operations. It invokes `stellar contract invoke` with `--send=yes` for state changes and uses Soroban's snake_case arguments, including `--pickup_bps` and `--expiry_ledger`. Set `STELLAR_IDENTITY` to the account that must authorize each call. See [`AUTHORIZATION.md`](AUTHORIZATION.md) before using real accounts.

## Static hosting instructions

The front end is a Vite single-page app. A host must support a fallback to `index.html` for paths such as `/send`, `/recipient`, and `/status`. Set the public `VITE_` values during the build; these values are embedded in JavaScript and must not contain secrets. Do not configure Mainnet values. The app checks the Stellar Testnet passphrase before allowing a Freighter transaction.
