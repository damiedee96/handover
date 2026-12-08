# Handover completion report

Status as of December 8, 2026. Repository: [github.com/damiedee96/handover](https://github.com/damiedee96/handover). Verified Testnet contract: [`CBO4KRO3PZITZRJZRUWFFFVUN2JU3DKQDCVPF5HX4Y2RXOHB6VBJHCXZ`](https://stellar.expert/explorer/testnet/contract/CBO4KRO3PZITZRJZRUWFFFVUN2JU3DKQDCVPF5HX4Y2RXOHB6VBJHCXZ). Live app URL: none. The [v0.1.0 release](https://github.com/damiedee96/handover/releases/tag/v0.1.0) is published. All twenty requested issues are posted as #1–#20.

## 1. Merge phase branches and run checks — done and pushed

The five phase branches were integrated into `main` in the requested order. Their current rewritten commit IDs are `6fb3524` (`docs/honesty-and-naming`), `a082032` (`feat/contract-hardening`), `bc5114e` (`feat/web-status-wallet`), `29376ff` (`feat/deployment-readiness`), and `c47ece7` (`feat/contributor-materials`). The follow-up report commit is `1caad8e`; deployment and Pages changes were pushed in `a71fea5` and `52361b5`. The resulting linear history is on `origin/main`.

GitHub rejected the first push with GH007 because the confirmed `gmail.com` author address was private. You supplied `167187208+damiedee96@users.noreply.github.com`; the seven unpushed commits were rewritten only in their author and committer email fields. Names, messages, dates, trees, and order were preserved. All author and committer names are `damiedee96`, with no co-author trailer. The five local phase branch refs now point to the matching rewritten commits.

Commands used for the author fix and push:

```sh
git config --local user.name 'damiedee96'
git config --local user.email '167187208+damiedee96@users.noreply.github.com'
git filter-branch --force --env-filter '
export GIT_AUTHOR_EMAIL="167187208+damiedee96@users.noreply.github.com"
export GIT_COMMITTER_EMAIL="167187208+damiedee96@users.noreply.github.com"
' -- main --not origin/main
git push origin main
```

The earlier branch-merge command transcript was not retained, so I have not reconstructed it. The resulting commit order is listed above.

These Rust checks passed on `main`:

```sh
cargo fmt --check
cargo clippy -- -D warnings
cargo test
```

All 43 Rust tests and doc-tests passed. The remotely triggered [CI run](https://github.com/damiedee96/handover/actions/runs/48189559899) also passed its Rust and web jobs, including the Wasm build.

## 2. Install Stellar CLI, add the Wasm target, and build — done

`cargo install --locked stellar-cli` was attempted, but it was still downloading after about ten minutes. Stellar CLI 30.0.1 was installed from the official release binary instead. The target was installed with `rustup target add wasm32v1-none`.

The verified build command was:

```sh
stellar contract build --package handover-escrow --locked
```

It produced `target/wasm32v1-none/release/handover_escrow.wasm`, 10,639 bytes, with SHA-256 `1e12c82db16140170ad473cc17b0fa6ccac7f88959f9a3da2bd7d33d8e5cf67e`. The same Wasm hash was verified on-chain. `sha256sum target/wasm32v1-none/release/handover_escrow.wasm` was also run.

## 3. Fund identities, use native XLM SAC, and deploy — done

Four funded Testnet identities were created: `handover-sender`, `handover-courier`, `handover-recipient`, and `handover-sender2`. The native XLM SAC was derived with `stellar contract id asset --asset native --network testnet`; its address is `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC`.

The deployed contract ID is `CBO4KRO3PZITZRJZRUWFFFVUN2JU3DKQDCVPF5HX4Y2RXOHB6VBJHCXZ`. The install and deployment transactions, ledgers, and Stellar Expert links are in [`docs/DEPLOYMENTS.md`](docs/DEPLOYMENTS.md). Horizon verified both transactions. The Wasm was deployed from local `main` at original `0ffb8aa` plus an uncommitted `Cargo.toml` production-feature change; that source change is included in pushed commit `a71fea5`. The exact interactive deployment invocation was not retained, so this report does not reconstruct one. A reproducible `scripts/deploy.sh` invocation is documented in `docs/DEPLOYMENTS.md`.

## 4. Test lifecycle transactions and negative cases — done

Nine successful lifecycle transactions were verified on Horizon. Delivery 0 is `Completed`; delivery 1 is `Cancelled`; delivery 2 is `Refunded` after expiry; and delivery 3 is `PickedUp`. All four states were read back from the contract. The recipient-authorized receipt and cancellation/refund outcomes are recorded in [`docs/DEPLOYMENTS.md`](docs/DEPLOYMENTS.md).

The readback command was:

```sh
for id in 0 1 2 3; do
  STELLAR_IDENTITY=handover-sender scripts/handover-cli.sh inspect "$id"
done
```

The courier's unauthorized `confirm_receipt` simulation failed because recipient authorization was absent. The duplicate-party create simulation failed with contract error `#9` (`DuplicateParty`). Neither negative case submitted a transaction, so neither has a transaction hash.

## 5. Fix npm audit and split the SDK bundle — done

Both `npm audit --omit=dev` and full `npm audit` reported zero vulnerabilities. Vite 8 uses `build.rolldownOptions.output.codeSplitting`; the largest JavaScript chunk is 397.76 kB, below Vite's 500 kB warning threshold. A smaller split failed during Stellar XDR schema initialization and was discarded. The retained split was tested in a browser against Testnet delivery 0.

Commands run from `web/`:

```sh
npm run typecheck
npm test
npm audit --omit=dev
npm audit
npm run build -- --base=/handover/
```

Typecheck passed and all 18 web tests passed.

## 6. Validate YAML and add the CI Wasm build — done and verified remotely

PyYAML parsed the two issue forms and both workflow files. CI includes `stellar contract build --package handover-escrow --locked`. The GitHub Actions CI run linked in step 1 passed both Rust and web jobs.

Local validation commands:

```sh
python3 - <<'PY'
import glob, yaml
files = sorted(glob.glob('.github/**/*.yml', recursive=True) + glob.glob('.github/**/*.yaml', recursive=True))
for path in files:
    with open(path, encoding='utf-8') as f:
        yaml.safe_load(f)
print(f'YAML parsed: {len(files)} files')
PY
bash -n scripts/deploy.sh scripts/handover-cli.sh
git diff --check
```

## 7. Build, verify, and host the static app — build and local verification done; public hosting not done

The local production build used the real Testnet contract and token IDs with base `/handover/`. The local Status page queried delivery 0 and rendered its `Completed` state and three on-chain events. The desktop and mobile screenshots are [`docs/screenshots/status-testnet-delivery-0-desktop.png`](docs/screenshots/status-testnet-delivery-0-desktop.png) and [`docs/screenshots/status-testnet-delivery-0-mobile.png`](docs/screenshots/status-testnet-delivery-0-mobile.png). They are local-preview captures, not hosted-site screenshots.

The Pages workflow embeds the public Testnet IDs, builds the SPA fallback, and uploads a Pages artifact. The build and upload passed in [Pages Actions run 48189559725](https://github.com/damiedee96/handover/actions/runs/48189559725), but `actions/deploy-pages` failed with `HttpError: Not Found`. `gh api repos/damiedee96/handover/pages` also returned 404, and the attempt to create the site returned 403, `Resource not accessible by integration`. There is no live app URL.

The GitHub `configure-pages` action states that enabling Pages requires a token other than `GITHUB_TOKEN` in its [`enablement` input documentation](https://github.com/actions/configure-pages/blob/main/action.yml). The GitHub integration lacks Pages administration permission, and the browser sign-in could not be completed. A repository owner must enable Pages or provide an appropriately scoped token before public hosting can be verified.

## 8. Push, labels, issues, and release — done

`git push origin main` succeeded after the authorized noreply email update. Six requested labels are present. All twenty drafts were posted as issues #1–#20, and the remote issue count is twenty. No Drips or Wave program label was added.

Release command:

```sh
gh release create v0.1.0 --repo damiedee96/handover --target main \
  --title 'v0.1.0' --notes-file /tmp/handover-v0.1.0-release-notes.md
```

The release is published at [github.com/damiedee96/handover/releases/tag/v0.1.0](https://github.com/damiedee96/handover/releases/tag/v0.1.0). Its notes use the `v0.1.0` changelog bullets. The stale draft status line was removed from [`CHANGELOG.md`](CHANGELOG.md).

## 9. Completion report and appeal — done

This report records the verified outcomes and commands. [`docs/APPEAL.md`](docs/APPEAL.md) is plain text, under 250 words, and lists completed, verifiable changes only.
