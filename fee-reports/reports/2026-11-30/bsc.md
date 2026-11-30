# Fee Sweep - Execution Record

| | |
|---|---|
| Date | 2026-11-30 (2026-W49) |
| Network | bsc (chainId 56) |
| Bundle | `ops-2026-11-30` |
| Router | `0xb1f3a7B816B0681188F54dFa400991B93ADf00ed` |
| Safe | `0x37333A9626E99eC2012F3cC47a062649CF741303` |
| Recipient | `0x7C547b4760feC978a26c76FE451BA3F5B00237C6` |
| Tx | `0x22d81f8fb1c60a9f98b7eab8f09097b0b4bf8b9a53c7445ade61e979e62a4c3f` |
| Block | 136663076 (2026-11-30T18:34:38.000Z) |
| Safe nonce | 4 |
| Signers | `0x46e9CF7694535b4Ba5a7ba09f6c54B05CE7A85E3`, `0x5348bb6318f5Dc05C4501BA8D9b543666ec772e8` |
| Gas | 2883615 @ 50000000 wei = 0.00014418075 ($0.08) |
| Status | success |
| Generated | 2026-11-30T18:34:46.657Z |

## Assets swept (27)

| Asset | Amount | USD | Price source | Verified |
|---|---:|---:|---|---|
| WBTC | 0.00008378 | $4.90 | llama-historical@1796063648 | yes |
| INTWB | 0.00758421 | $0.04 | llama-historical@1796062983 | yes |
| AAOIB | 0.0051923025 | $0.22 | llama-historical@1796062983 | yes |
| TLOS | 142.1 | $1.85 | llama-historical@1796062967 | yes |
| DAI | 2.60414068297266982 | $2.61 | llama-historical@1796062982 | yes |
| USDon | 0.000000000000000014 | $0.00 | llama-historical@1796062983 | yes |
| ETH | 0.00171 | $2.80 | llama-historical@1796063219 | yes |
| CRWVB | 0.002114415 | $0.10 | llama-historical@1796062982 | yes |
| BTW | 0.095 | $0.17 | llama-historical@1796063224 | yes |
| USDT.z | 52425.821080934439275449 | $14.92 | gecko-current:$161k | yes |
| BEB | 0.0001663335 | $0.03 | llama-historical@1796062982 | yes |
| USDT | 154.580053957306841047 | $154.45 | llama-historical@1796063628 | yes |
| SOL | 0.050715 | $3.59 | llama-historical@1796062983 | yes |
| PARTI | 29.94514155 | $1.29 | llama-historical@1796063648 | yes |
| BTCB | 0.00002 | $1.17 | llama-historical@1796062982 | yes |
| ZTC | 4872.91389 | $2.59 | gecko-current:$149k | yes |
| USDC | 32.618924575142352875 | $32.60 | llama-historical@1796063224 | yes |
| CAP | 0.17 | $0.02 | llama-historical@1796063648 | yes |
| AAPLx | 0.0 | $0.00 | llama-historical@1796063648 | **MISMATCH** |
| SNXXB | 0.014250735 | $0.03 | llama-historical@1796062983 | yes |
| SPCXB | 0.001816124555726307 | $0.25 | llama-historical@1796063219 | yes |
| NVDAx | 0.0 | $0.00 | llama-historical@1796063648 | **MISMATCH** |
| MAV | 7.1142972 | $0.05 | llama-historical@1796062967 | yes |
| RIVER | 27.98698077048329608 | $19.57 | llama-historical@1796063207 | yes |
| CBRSB | 0.000495 | $0.05 | llama-historical@1796062983 | yes |
| GOOGLx | 0.0 | $0.00 | llama-historical@1796063648 | **MISMATCH** |
| BNB | 0.030204002115588894 | $16.54 | llama-historical@1796063628 | yes |

**Notional:** $259.82  

Priced as of the execution block (DefiLlama historical; reviewed aliases; GeckoTerminal current price only when recorded within an hour of execution), so this figure does not move when the report is regenerated. Only firm prices are counted.

## Reconciliation

- Router fully drained: **NO**
- Events match measured balance deltas: **NO**

### Residual balances remaining on the router

- AAPLx: 0.000000000000000001 (`0x9d275685dC284C8eB1C79f6ABA7a63Dc75ec890a`)
- NVDAx: 0.000000000000000001 (`0xc845b2894dBddd03858fd2D643B4eF725fE0849d`)
- GOOGLx: 0.000000000000000001 (`0xe92f673Ca36C5E2Efd2DE7628f815f84807e803F`)

### Discrepancies

- AAPLx (0x9d275685dC284C8eB1C79f6ABA7a63Dc75ec890a): event reported 0.000000000000000001 but recipient received 0.0 -- consistent with a fee-on-transfer or rebasing token
- NVDAx (0xc845b2894dBddd03858fd2D643B4eF725fE0849d): event reported 0.000000000000000001 but recipient received 0.0 -- consistent with a fee-on-transfer or rebasing token
- GOOGLx (0xe92f673Ca36C5E2Efd2DE7628f815f84807e803F): event reported 0.000000000000000001 but recipient received 0.0 -- consistent with a fee-on-transfer or rebasing token
