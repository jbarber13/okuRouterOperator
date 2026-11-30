# Fee Sweep - Execution Record

| | |
|---|---|
| Date | 2026-11-30 (2026-W49) |
| Network | hyperevm (chainId 999) |
| Bundle | `ops-2026-11-30` |
| Router | `0xb1f3a7B816B0681188F54dFa400991B93ADf00ed` |
| Safe | `0x37333A9626E99eC2012F3cC47a062649CF741303` |
| Recipient | `0x7C547b4760feC978a26c76FE451BA3F5B00237C6` |
| Tx | `0x22144e03fe472d81a08616e397aa4ff24663249367487f4dd60197c1eb24beb2` |
| Block | 52670114 (2026-11-30T18:35:40.000Z) |
| Safe nonce | 4 |
| Signers | `0x46e9CF7694535b4Ba5a7ba09f6c54B05CE7A85E3`, `0x5348bb6318f5Dc05C4501BA8D9b543666ec772e8` |
| Gas | 844498 @ 196487707 wei = 0.000165933475586086 ($0.01) |
| Status | success |
| Generated | 2026-11-30T18:35:48.865Z |

## Assets swept (13)

| Asset | Amount | USD | Price source | Verified |
|---|---:|---:|---|---|
| KNTQ | 108.15734295264906777 | $25.42 | llama-historical@1796063536 | yes |
| NEST | 14.565755905416955511 | $0.16 | llama-historical@1796062983 | yes |
| UPUMP | 240.0 | $0.63 | llama-historical@1796054883 | yes |
| WHYPE | 0.141508513237720614 | $9.12 | llama-historical@1796063696 | yes |
| RAM | 0.069046837044205948 | $0.00 | llama-historical@1796062967 | yes |
| SKHYx | 0.0 | $0.00 | llama-historical@1796062983 | **MISMATCH** |
| USDe | 0.050527545763160029 | $0.05 | llama-historical@1796063716 | yes |
| wstHYPE | 0.035426476928344994 | $2.38 | llama-historical@1796063707 | yes |
| UBTC | 0.00000419 | $0.25 | llama-historical@1796063219 | yes |
| USDHL | 0.7 | $0.70 | llama-historical@1796063716 | yes |
| USDC | 30.105233 | $30.10 | llama-historical@1796063716 | yes |
| USD₮0 | 0.450106 | $0.45 | llama-historical@1796063219 | yes |
| HYPE | 0.238449846509173156 | $15.36 | llama-historical@1796063696 | yes |

**Notional:** $84.61  

Priced as of the execution block (DefiLlama historical; reviewed aliases; GeckoTerminal current price only when recorded within an hour of execution), so this figure does not move when the report is regenerated. Only firm prices are counted.

## Reconciliation

- Router fully drained: **NO**
- Events match measured balance deltas: **NO**

### Residual balances remaining on the router

- SKHYx: 0.000000000000000001 (`0x58100046a4Afcd4eE4faDbD4244f3f895a341c56`)

### Discrepancies

- SKHYx (0x58100046a4Afcd4eE4faDbD4244f3f895a341c56): event reported 0.000000000000000001 but recipient received 0.0 -- consistent with a fee-on-transfer or rebasing token
