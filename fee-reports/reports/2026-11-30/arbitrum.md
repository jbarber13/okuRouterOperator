# Fee Sweep - Execution Record

| | |
|---|---|
| Date | 2026-11-30 (2026-W49) |
| Network | arbitrum (chainId 42161) |
| Bundle | `ops-2026-11-30` |
| Router | `0xb1f3a7B816B0681188F54dFa400991B93ADf00ed` |
| Safe | `0x37333A9626E99eC2012F3cC47a062649CF741303` |
| Recipient | `0x7C547b4760feC978a26c76FE451BA3F5B00237C6` |
| Tx | `0x0e7ad33b56c3782e5ff3b59e5cf2aa3ed7f95f4a33a9bc8d37ab25d2ea8474aa` |
| Block | 528923511 (2026-11-30T18:37:09.000Z) |
| Safe nonce | 4 |
| Signers | `0x46e9CF7694535b4Ba5a7ba09f6c54B05CE7A85E3`, `0x5348bb6318f5Dc05C4501BA8D9b543666ec772e8` |
| Gas | 2126249 @ 20000000 wei = 0.00004252498 ($0.07) |
| Status | success |
| Generated | 2026-11-30T18:37:09.815Z |

## Assets swept (19)

| Asset | Amount | USD | Price source | Verified |
|---|---:|---:|---|---|
| AIDOGE | 125639252157.321 | $0.64 | llama-historical@1796054871 | yes |
| WBTC | 0.00165165 | $96.45 | llama-historical@1796063803 | yes |
| GRAIL | 0.003033350358422938 | $0.05 | llama-historical@1796054883 | yes |
| PYUSD | 0.507358 | $0.51 | llama-historical@1796063780 | yes |
| USDe | 0.281251162542276135 | $0.28 | llama-historical@1796063780 | yes |
| ZRO | 0.000335204431976233 | $0.00 | llama-historical@1796063780 | yes |
| aArbUSDCn | 5.678345 | $5.68 | llama-historical@1796063824 | yes |
| GHO | 0.1605 | $0.16 | llama-historical@1796063716 | yes |
| ARB | 8.367692650930520665 | $0.90 | llama-historical@1796063780 | yes |
| AAPLx | 0.00124014320550934 | $0.44 | llama-historical@1796063780 | yes |
| USDC | 88.053193 | $88.01 | llama-historical@1796063824 | yes |
| VTIx | 0.0 | $0.00 | llama-historical@1796062983 | **MISMATCH** |
| NVDAx | 0.000642969802404434 | $0.10 | llama-historical@1796063780 | **MISMATCH** |
| cbBTC | 0.00000597 | $0.35 | llama-historical@1796063824 | yes |
| DAI | 0.348817270479185777 | $0.35 | llama-historical@1796062983 | yes |
| USD₮0 | 777.797577 | $777.00 | llama-historical@1796063758 | yes |
| thBILL | 2.95 | $3.08 | llama-historical@1796063705 | yes |
| USDC | 2.464898 | $2.46 | llama-historical@1796062983 | yes |
| ETH | 0.124218144277995073 | $203.06 | llama-historical@1796063200 | yes |

**Notional:** $1179.52  

Priced as of the execution block (DefiLlama historical; reviewed aliases; GeckoTerminal current price only when recorded within an hour of execution), so this figure does not move when the report is regenerated. Only firm prices are counted.

## Reconciliation

- Router fully drained: **NO**
- Events match measured balance deltas: **NO**

### Residual balances remaining on the router

- AAPLx: 0.000000000000000001 (`0x9d275685dC284C8eB1C79f6ABA7a63Dc75ec890a`)
- VTIx: 0.000000000000000001 (`0xbD730E618bcD88C82dDeE52e10275CF2f88A4777`)
- NVDAx: 0.000000000000000001 (`0xc845b2894dBddd03858fd2D643B4eF725fE0849d`)

### Discrepancies

- VTIx (0xbD730E618bcD88C82dDeE52e10275CF2f88A4777): event reported 0.000000000000000001 but recipient received 0.0 -- consistent with a fee-on-transfer or rebasing token
- NVDAx (0xc845b2894dBddd03858fd2D643B4eF725fE0849d): event reported 0.000642969802404435 but recipient received 0.000642969802404434 -- consistent with a fee-on-transfer or rebasing token
