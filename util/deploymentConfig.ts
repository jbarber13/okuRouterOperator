/**
 * deploymentConfig.ts
 *
 * Static, per-chain initialization parameters for the Oku Router deployment
 * tasks and test harness, sourced from `@gfxlabs/oku-chains` (the same
 * chain-config package used across gfx labs projects) plus a small local
 * overrides map for deployment-specific data that package does not (and
 * should not) carry:
 *
 *   - `ownerAddress`       — Oku Router constructor owner
 *   - `supportedRouters`   — backend router names to test/whitelist
 *   - `canonicalPermit2`   — whether this chain uses the canonical Uniswap
 *                            Permit2 deployment (0x000000000022D4730...)
 *   - `create2FactoryAddress` — Safe Singleton Factory address, when deployed
 *   - `rpcUrl`             — resolved from an env var per chain
 *
 * Chain identity (chainId, native currency, WETH/USDC addresses, Permit2,
 * and known router/aggregator contract addresses to whitelist) all come
 * from `@gfxlabs/oku-chains`, which is the single source of truth shared
 * with the rest of gfx labs' infrastructure (and is kept up to date with
 * "marketRouters" data as new third-party routers are deployed).
 *
 * This module replaces `util/networkConfig.ts` (deprecated, see that file).
 *
 * VENDORED, NOT SHARED: this file is a duplicate of okuRouter's copy of the
 * same name, kept here because this repo has no build dependency on that
 * one (see typechain-types/README.md for the same pattern applied to the
 * ABI). Any edit to `DEPLOYMENT_OVERRIDES`, `knownSwapTargets`/
 * `extraSwapTargets`, or anything else here that the two need to agree on
 * (they do) must be applied to both copies by hand. There is currently no
 * shared package enforcing that; a stale copy here degrades to a stale
 * whitelist/config for `whitelist-swap-targets` and `safe:build --intent
 * swap-targets`, not a build failure, so it will not announce itself.
 *
 * `@gfxlabs/oku-chains` is installed from the published npm registry,
 * exact-pinned in `package.json` (currently `1.16.0`, published from
 * chain-config eee4cfd). Bump it deliberately in both repos together: every
 * new `marketRouters` entry becomes a swap target that must be whitelisted
 * through the Safe. 1.15.1 adds the Rango Diamond router on 16 chains and
 * corrects Celo's uniswap SwapRouter02 to 0x5615CDAb10dc425a742d643d949a7F474C01abc4
 * (0x68b3...Fc45 is an unrelated contract on Celo; it is no longer in config
 * but remains whitelisted on the Celo router until explicitly removed).
 * 1.16.0 adds the shared threeroute router 0x333333333c306C76f341028122ae7c90A334D176
 * on mainnet, base, monad, robinhood and etherlink (sonic too, but OkuRouter
 * is not deployed there). On etherlink it replaces threeroute
 * 0x1B62C2CEf163E3120E512F71F6e6E99058c80F6E, which likewise stays
 * whitelisted on-chain until explicitly removed. Arbitrum carries the same
 * threeroute router via `extraSwapTargets` (3route request, 2026-11-30)
 * until chain-config lists it there.
 *
 * Note that 1.12.40 filed the TychoRouterV3 addresses under `fynd` rather
 * than `propellerswap`, so `marketRouters.fynd` on those chains holds two
 * unrelated vendors' routers. That only affects per-market attribution --
 * the on-chain whitelist is keyed on address alone, so it is harmless here.
 */

import { getAddress } from "ethers";
import {
  type IChainInfo,
  type MarketRouterName,
  marketRouterEntries,
  networkByName,
} from "@gfxlabs/oku-chains";

export interface RetiredSwapTarget {
  address: string;
  name: string;
  /** Why, with a citable source. Shown in bundle labels. */
  reason: string;
}

export interface SwapTarget {
  address: string;
  name: string;
  protocol: string;
}

export interface NetworkConfig {
  networkName: string;
  chainId: number;
  chainName: string; // chain-config internalName, e.g. "optimism", "base"
  wethAddress: string;
  usdcAddress?: string;
  nativeSymbol: string;
  supportedRouters: string[];
  knownSwapTargets: SwapTarget[];
  /**
   * Addresses that must NOT be whitelisted on this chain. Excluded from
   * knownSwapTargets even if chain-config still lists them, and revoked
   * (updateSwapTargets(addr, false)) by `safe:build --intent swap-targets`
   * wherever they are currently on.
   */
  retiredSwapTargets: RetiredSwapTarget[];
  ownerAddress: string;
  permit2Address: string;
  canonicalPermit2: boolean;
  rpcUrl?: string;
  create2FactoryAddress?: string;
  /** The underlying chain-config chain object, for anything not surfaced above. */
  chain: IChainInfo;
}

/**
 * Deployment-specific overrides, keyed by hardhat network name.
 *
 * `internalName` is only set where it differs from the hardhat network key
 * (chain-config's naming almost always matches 1:1 -- "op" -> "optimism",
 * "avax" -> "avalanche", and "mainnet" -> "ethereum" are the only
 * exceptions).
 */
interface DeploymentOverride {
  internalName?: string;
  supportedRouters: string[];
  canonicalPermit2: boolean;
  create2FactoryAddress?: string;
  rpcUrl?: string;
  /**
   * Swap targets to whitelist that chain-config's `marketRouters` does not
   * (yet) carry. Merged into `knownSwapTargets`; chain-config wins on a
   * duplicate address, so this degrades to a no-op once upstream catches up
   * rather than producing a duplicate entry.
   *
   * ONLY add an address here that Oku's own backend has explicitly named --
   * i.e. one that appeared in an `OKU_ROUTER_SWAP_TARGET_NOT_ALLOWED`
   * response. Never add an address inferred from another chain, from
   * bytecode similarity, or from a vendor's documentation.
   *
   * The reason is the blast radius of `updateSwapTargets`: a whitelisted
   * target receives ERC20 approvals and an arbitrary `.call{value:}()` from
   * the router, so a wrong address is a direct path to draining in-flight
   * user funds and accumulated fees. Every entry must cite the response that
   * named it.
   */
  extraSwapTargets?: SwapTarget[];
  /** See NetworkConfig.retiredSwapTargets. */
  retiredSwapTargets?: RetiredSwapTarget[];
}

/**
 * TychoRouterV3 rotation, 2026-11-16.
 *
 * PropellerHeads patched a TychoRouterV3 vulnerability ("reverts on
 * out-of-range delta casts"), redeployed the router on every chain, and
 * PAUSED the previous routers. Source: their notice to Oku, and
 * propeller-heads/tycho commit 8aab8905 ("list the redeployed TychoRouterV3
 * on every chain", 2026-11-16T17:41Z), which replaced each chain's router in
 * deployment_registry.json, router_addresses.json and the contract-address
 * docs. Verified on chain 2026-11-16: every `next` has code and
 * paused() == false; every `prev` and `aug` has paused() == true.
 *
 * This is a deliberate, user-approved exception to the extraSwapTargets rule
 * above (backend-named addresses only): the source is the vendor's own
 * versioned registry plus a direct security notice, cross-checked on chain.
 *
 *   prev : the vulnerable router (whitelisted on every chain below) -> revoke
 *   aug  : the 2026-08-01 router it superseded, also paused, still listed in
 *          chain-config `fynd` -> revoke
 *   next : the patched router -> whitelist
 *
 * chain-config 1.23.0 still carries prev/aug under `marketRouters.fynd`;
 * the retire list keeps them out of knownSwapTargets until upstream updates.
 */
const TYCHO_ROTATION_2026_11_16: Record<string, { prev: string; aug: string; next: string }> = {
  mainnet: { prev: "0x1644D2477f809cc2C71bCCFd6Dc9497E3F83210d", aug: "0xea290cE3Eae57BdB37E57872a5a14DC0d2f6e614", next: "0xe41c726421007e133a59365432fE886a73B45126" },
  base: { prev: "0xAbA5B53b03eAfaD1C5fc8BD5Fc765fC85Bb3de67", aug: "0x9bA632d83e9eF57571256Cf4cc951b8aF1158e9C", next: "0xd374c00614f95492D816b5957E3797ce3f0c445C" },
  unichain: { prev: "0xCba5574597Ad00EA250Fd106DAB4Fc7461949635", aug: "0xa0498D0Fa4081c9a735b137a2E6A1910FaA0E0bC", next: "0x556dff14e4A42259ebCE4fa087323c1047e9a55A" },
  arbitrum: { prev: "0x924F147c50eA59f5180a26031A8b65B2aA1e81Cd", aug: "0x8A8Ba3973C84252BF7D357E4C0244b7EedB8B658", next: "0x1B82e8C16Ce8E17535C9B6b8AD107f61b0b192B5" },
  bsc: { prev: "0x7f3D12BBaFb8955E51B3ab9588b34c8ad95BDA4e", aug: "0x712d0213439d99e56eFe5453253C12131C4019C9", next: "0xEe7eCe626064BDA1c6aFDb8A281afe44Eabd3242" },
  polygon: { prev: "0xbd4e6011F03355C2A377Fd9Af939322A7d0A1bC1", aug: "0x0C85409014d6c8cAEF60C837198c931246BD6296", next: "0x4dB0B661dc706f7e09e54273028B22f61f8F94C2" },
  plasma: { prev: "0x0953c7E23B44259e5e5630e9b97C31D7278C4c85", aug: "0xa7df4a8EeCA477c8A869fB5A6578A3D39AbE9A18", next: "0x43c747a86e84CE280c4c41909E6e4A5adC3A0BEf" },
  robinhood: { prev: "0x09215a470bD585E59EB3F4B612fBD2678131fF9e", aug: "0x345e48768a65Ae596ac6A2Aee71202753C4866F5", next: "0x6F460540B03651d2Ad0ec28f777e4A0480A756a5" },
};

function tychoRotation(network: string): { add: SwapTarget[]; retire: RetiredSwapTarget[] } {
  const r = TYCHO_ROTATION_2026_11_16[network];
  if (!r) return { add: [], retire: [] };
  return {
    add: [{ address: r.next, name: "tycho", protocol: "fynd" }],
    retire: [
      { address: r.prev, name: "tycho", reason: "TychoRouterV3 vulnerable+paused, replaced 2026-11-16 (tycho 8aab8905)" },
      { address: r.aug, name: "tycho", reason: "TychoRouterV3 superseded 2026-09-01, paused" },
    ],
  };
}

// Every chain shares the same Oku Router constructor owner.
const OWNER_ADDRESS = "0x3CB68a6762041aA05E762814A8791CA9d98E79A0";

// Canonical Uniswap Permit2 deployment address, used as a fallback when
// chain-config has not (yet) recorded a chain's permit2 address but the
// chain is known to use the canonical deployment.
const CANONICAL_PERMIT2_ADDRESS = "0x000000000022D473030F116dDEE9F6B43aC78BA3";

const DEPLOYMENT_OVERRIDES: Record<string, DeploymentOverride> = {
  op: {
    internalName: "optimism",
    supportedRouters: ["enso","icecreamswap","odos","oneinch","paraswap","kyberswap","unizen","okx","zeroex","openocean","usor"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.OP_URL,
  },
  base: {
    supportedRouters: ["kyberswap","icecreamswap","openocean","enso","odos","oneinch","okx","paraswap","fabric","usor","zeroex"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.BASE_URL,
  },
  worldchain: {
    supportedRouters: ["icecreamswap","enso","usor","zeroex"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.WORLDCHAIN_URL,
  },
  bsc: {
    supportedRouters: ["oneinch","odos","kyberswap","paraswap","zeroex","okx","icecreamswap","openocean","enso","usor"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.BSC_URL,
  },
  polygon: {
    supportedRouters: ["oneinch","odos","kyberswap","paraswap","zeroex","okx","openocean","enso","icecreamswap","usor"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.POLYGON_URL,
  },
  arbitrum: {
    supportedRouters: ["oneinch","odos","kyberswap","paraswap","zeroex","okx","icecreamswap","openocean","enso","fabric","usor","threeroute"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.ARB_URL,
    // threeroute's shared router, at the same address chain-config already
    // lists for threeroute on mainnet/base/monad/robinhood/etherlink, but not
    // (as of 1.23.0) on arbitrum. Added at 3route's direct request to Oku
    // (2026-11-30). This is a deliberate, user-approved exception to the
    // backend-named-only rule on `extraSwapTargets`, like the Tycho rotation.
    // Verified on chain 2026-11-30: has code, is a UUPS (ERC-1967) proxy with
    // bytecode identical to mainnet's threeroute proxy, implementation
    // 0x7b7e191687a92c75c639c01fcde86a089985ecb0 (differs from mainnet's --
    // the vendor can upgrade it, as on every chain where it is already
    // whitelisted), and NOT yet whitelisted on our arbitrum router. Drops out
    // automatically once chain-config publishes arbitrum marketRouters.threeroute.
    extraSwapTargets: [
      {
        address: "0x333333333c306C76f341028122ae7c90A334D176",
        name: "threeroute",
        protocol: "threeroute",
      },
    ],
  },
  taiko: {
    supportedRouters: ["kyberswap"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.TAIKO_URL,
  },
  celo: {
    supportedRouters: ["icecreamswap","openocean"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.CELO_URL,
  },
  avax: {
    internalName: "avalanche",
    supportedRouters: ["oneinch","odos","kyberswap","zeroex","okx","icecreamswap","openocean","enso","usor"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.AVAX_URL,
  },
  linea: {
    supportedRouters: ["oneinch","odos","kyberswap","zeroex","icecreamswap","openocean","enso","okx","usor"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.LINEA_URL,
  },
  blast: {
    supportedRouters: ["zeroex","icecreamswap","openocean"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.BLAST_URL,
  },
  scroll: {
    supportedRouters: ["odos","kyberswap","zeroex","icecreamswap","openocean"],
    // chain-config has scroll's canonical Permit2 recorded (and it's
    // confirmed on-chain at 0xb1f3a7B8… matching the canonical prediction),
    // so this was a stale `false` left over from before that data existed.
    // Harmless in practice (chain-config's `permit2` field wins via
    // resolvePermit2Address()), but corrected so this flag isn't a trap for
    // future readers.
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.SCROLL_URL,
  },
  zksync: {
    supportedRouters: ["odos","kyberswap","oneinch","openocean"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.ZKSYNC_URL,
  },
  monad: {
    supportedRouters: ["enso","icecreamswap","kyberswap","okx","openocean","usor","zeroex"],
    canonicalPermit2: true,
    rpcUrl: process.env.MONAD_URL,
  },
  sei: {
    supportedRouters: ["enso","icecreamswap","openocean","usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.SEI_URL,
  },
  rootstock: {
    supportedRouters: ["openocean","icecreamswap","usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.ROOTSTOCK_URL,
  },
  filecoin: {
    supportedRouters: ["usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.FILECOIN_URL,
  },
  boba: {
    supportedRouters: ["icecreamswap","usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.BOBA_URL,
  },
  telos: {
    supportedRouters: ["icecreamswap","openocean"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.TELOS_URL,
  },
  lightlink: {
    supportedRouters: ["icecreamswap"],
    canonicalPermit2: false,
    rpcUrl: process.env.LIGHTLINK_URL,
  },
  hemi: {
    supportedRouters: ["icecreamswap","usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.HEMI_URL,
  },
  xdc: {
    supportedRouters: ["icecreamswap","usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.XDC_URL,
  },
  unichain: {
    supportedRouters: ["odos","kyberswap","openocean","propellerswap","enso","icecreamswap","okx","paraswap","usor","zeroex"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.UNICHAIN_URL,
  },
  sonic: {
    supportedRouters: ["kyberswap","odos","openocean"],
    canonicalPermit2: true,
    rpcUrl: process.env.SONIC_URL,
  },
  redbelly: {
    supportedRouters: ["usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.REDBELLY_URL,
  },
  lens: {
    supportedRouters: [],
    canonicalPermit2: false,
    rpcUrl: process.env.LENS_URL,
  },
  goat: {
    supportedRouters: ["icecreamswap","usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.GOAT_URL,
  },
  mantle: {
    supportedRouters: ["odos","zeroex","icecreamswap","openocean","okx","usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.MANTLE_URL,
  },
  nibiru: {
    supportedRouters: ["usor"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.NIBIRU_URL,
  },
  plasma: {
    supportedRouters: ["kyberswap","openocean","enso","icecreamswap","okx","usor","zeroex"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.PLASMA_URL,
  },
  etherlink: {
    supportedRouters: ["kyberswap","threeroute","usor"],
    canonicalPermit2: false,
    rpcUrl: process.env.ETHERLINK_URL,
  },
  bob: {
    supportedRouters: ["icecreamswap","usor"],
    canonicalPermit2: false,
    rpcUrl: process.env.BOB_URL,
  },
  corn: {
    supportedRouters: [],
    canonicalPermit2: false,
    rpcUrl: process.env.CORN_URL,
  },
  gnosis: {
    supportedRouters: ["oneinch","paraswap","openocean","enso","icecreamswap","usor"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.GNOSIS_URL,
  },
  gensyn: {
    supportedRouters: ["icecreamswap","usor"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.GENSYN_URL,
  },
  robinhood: {
    supportedRouters: ["enso","fabric","icecreamswap","kyberswap","native","okx","openocean","uniswap","zeroex"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
  },
  // --- Full-scope expansion additions below ---
  mainnet: {
    internalName: "ethereum",
    // chain-config's `uniswap.permit2` is now populated for ethereum (see
    // src/definitions/mainnet.ts upstream), but canonicalPermit2 is kept
    // `true` here too as a belt-and-suspenders fallback in case an older
    // published chain-config version (without that field) is installed.
    supportedRouters: ["binance","enso","icecreamswap","kyberswap","native","odos","okx","openocean","paraswap","uniswap","zeroex"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.MAINNET_URL,
  },
  saga: {
    supportedRouters: ["uniswap"],
    canonicalPermit2: false,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.SAGA_URL,
  },
  zerog: {
    supportedRouters: ["icecreamswap","uniswap"],
    // Same stale-flag correction as scroll above -- chain-config has
    // zerog's canonical Permit2 recorded and it's confirmed on-chain at
    // 0xb1f3a7B8… matching the canonical prediction.
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.ZEROG_URL,
  },
  hyperevm: {
    // Same belt-and-suspenders note as `mainnet` above -- chain-config now
    // has real `uniswap.permit2` data for hyperevm too, manually confirmed
    // via eth_getCode against the canonical Permit2 address.
    supportedRouters: ["enso","icecreamswap","kyberswap","okx","openocean","zeroex"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.HYPEREVM_URL,
  },
  pharos: {
    // chain-config now has real `uniswap.permit2` data for pharos (confirmed
    // canonical per https://docs.pharos.xyz/getting-started/canonical-contracts
    // Pacific Mainnet table, and verified on-chain via eth_getCode). Kept as
    // a belt-and-suspenders fallback per the same pattern as mainnet/hyperevm.
    //
    // `marketRouters` is still empty in chain-config for pharos (0 entries),
    // and `markets` is `{}`, so `buildKnownSwapTargets` yields nothing. The
    // routers below therefore come from `extraSwapTargets` instead. Remove
    // them once chain-config publishes pharos `marketRouters` -- the merge
    // dedupes by address, so leaving them is harmless in the meantime.
    supportedRouters: ["icecreamswap", "okx"],
    canonicalPermit2: true,
    create2FactoryAddress: "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7",
    rpcUrl: process.env.PHAROS_URL,
    // Both addresses were named by Oku's own backend in
    // `OKU_ROUTER_SWAP_TARGET_NOT_ALLOWED` responses for
    // chain_id=1672 oku_router=0xb1f3a7B816B0681188F54dFa400991B93ADf00ed
    // (PROS -> USDC quotes). Both verified on-chain as contracts and as not
    // currently whitelisted.
    //
    // Deliberately NOT included: okx runs three contracts per chain
    // elsewhere (~24.5KB / ~13.3KB / ~1.6KB) and only the 13.3KB one was
    // named here. The other two are not inferred -- if an okx route later
    // fails naming a new address, that response is the authority for adding
    // it. `usor` is absent for a different reason: its pharos quote failed
    // with an upstream HTTP 500 from the market, not a whitelist rejection,
    // so there is no target to add.
    extraSwapTargets: [
      {
        address: "0x2Ca37ff95caF25366eF16fc2E655b78a165D125F",
        name: "icecreamswap",
        protocol: "icecreamswap",
      },
      {
        address: "0x974d1cF6FFA4fCE5a4d62955AFc02F45aAC29f35",
        name: "okx",
        protocol: "okx",
      },
    ],
  },
};

/**
 * Resolve the wrapped-native ("WETH-equivalent") address for a chain.
 *
 * Prefers chain-config's `uniswap.wrappedNativeAddress` (the address
 * actually used for wrap/unwrap and as the "WETH" leg of swaps on this
 * chain -- e.g. WMATIC/WPOL on Polygon, WAVAX on Avalanche). Falls back to
 * `token.wethAddress`, and then `token.nativeAddress` for chains like Celo
 * where the native gas token is itself an ERC-20 and chain-config models it
 * under `token.nativeAddress` rather than `uniswap.wrappedNativeAddress`.
 */
function resolveWethAddress(chain: IChainInfo): string {
  return (
    chain.uniswap.wrappedNativeAddress ??
    chain.token.wethAddress ??
    chain.token.nativeAddress ??
    ""
  );
}

/**
 * Resolve the Permit2 address for a chain. Chain-config has this for every
 * chain except a handful that use the canonical Uniswap deployment but
 * haven't had it recorded upstream yet -- fall back to the canonical
 * address in that case (canonicalPermit2 is only set `true` for chains that
 * are, in fact, canonical).
 */
function resolvePermit2Address(
  chain: IChainInfo,
  canonicalPermit2: boolean,
): string {
  return (
    chain.uniswap.permit2 ??
    (canonicalPermit2 ? CANONICAL_PERMIT2_ADDRESS : "")
  );
}

/**
 * Build the `knownSwapTargets` whitelist for a chain from chain-config's
 * `marketRouters` data. Each `{market, address}` entry becomes a
 * `SwapTarget`; `name` and `protocol` are both set to the market name since
 * chain-config groups addresses by market rather than tracking individual
 * per-address display names.
 *
 * Addresses are re-checksummed via `getAddress(addr.toLowerCase())` rather
 * than passed through verbatim. chain-config is consumed by both Go and TS:
 * Go's `common.HexToAddress` ignores EIP-55 casing entirely, so an address
 * with a malformed mixed-case checksum round-trips fine there and can ship
 * in a published package unnoticed. ethers v6, by contrast, *throws*
 * ("bad address checksum") the moment such a string is encoded into a call.
 *
 * That is not hypothetical: `@gfxlabs/oku-chains@1.12.38` shipped mainnet's
 * `marketRouters.fabric` as 0x4296339B4Ff8E67f07De40D97A49a680F2598e0F,
 * whose correct EIP-55 form is 0x4296339B4FF8E67f07de40D97A49A680F2598e0f
 * (same 20 bytes, wrong casing). Left unnormalized it would blow up both
 * the swap-target whitelist and any subsequent mainnet deploy that calls
 * `registerSwapTargets`. Lowercasing first discards the (untrusted) casing
 * and lets ethers recompute the canonical checksum, so upstream casing bugs
 * degrade to a no-op here instead of a hard failure.
 */
function buildKnownSwapTargets(
  chain: IChainInfo,
  extra: SwapTarget[] = [],
  retired: RetiredSwapTarget[] = [],
): SwapTarget[] {
  const retiredSet = new Set(retired.map((r) => r.address.toLowerCase()));
  // Annotated explicitly: without it TS infers `name`/`protocol` as
  // `keyof MarketRouters` from chain-config's `market` field, which then
  // rejects the plain-string names carried by `extraSwapTargets`.
  const targets: SwapTarget[] = marketRouterEntries(chain).map(
    ({ market, address }) => ({
      address: getAddress(address.toLowerCase()),
      name: market,
      protocol: market,
    }),
  );

  // Merge locally-configured supplements, deduped by address with
  // chain-config taking precedence. That ordering matters: once upstream
  // publishes a router we are carrying in `extraSwapTargets`, the local entry
  // silently drops out instead of producing a duplicate whitelist write.
  const seen = new Set(targets.map((t) => t.address.toLowerCase()));
  for (const t of extra) {
    const address = getAddress(t.address.toLowerCase());
    if (seen.has(address.toLowerCase())) continue;
    seen.add(address.toLowerCase());
    targets.push({ ...t, address });
  }
  // Retired addresses never count as desired, whatever chain-config says.
  return targets.filter((t) => !retiredSet.has(t.address.toLowerCase()));
}

function resolveNetworkConfig(
  networkName: string,
  override: DeploymentOverride,
): NetworkConfig {
  const internalName = override.internalName ?? networkName;
  const chain = networkByName(internalName);
  const rotation = tychoRotation(networkName);
  const retired: RetiredSwapTarget[] = [...(override.retiredSwapTargets ?? []), ...rotation.retire].map(
    (r) => ({ ...r, address: getAddress(r.address.toLowerCase()) }),
  );

  return {
    networkName,
    chainId: chain.id,
    chainName: chain.internalName,
    wethAddress: resolveWethAddress(chain),
    usdcAddress: chain.token.usdcAddress,
    nativeSymbol: chain.nativeCurrency.symbol,
    supportedRouters: override.supportedRouters,
    knownSwapTargets: buildKnownSwapTargets(
      chain,
      [...(override.extraSwapTargets ?? []), ...rotation.add],
      retired,
    ),
    retiredSwapTargets: retired,
    ownerAddress: OWNER_ADDRESS,
    permit2Address: resolvePermit2Address(chain, override.canonicalPermit2),
    canonicalPermit2: override.canonicalPermit2,
    rpcUrl: override.rpcUrl,
    create2FactoryAddress: override.create2FactoryAddress,
    chain,
  };
}

/**
 * All supported network configs, keyed by hardhat network name. Resolved
 * eagerly at module load (mirrors the old static `NETWORK_CONFIGS` const in
 * `networkConfig.ts`) so a bad chain-config lookup fails loudly at import
 * time rather than being deferred to whenever a given network is first
 * touched.
 */
export const NETWORK_CONFIGS: Record<string, NetworkConfig> = Object.fromEntries(
  Object.entries(DEPLOYMENT_OVERRIDES).map(([networkName, override]) => [
    networkName,
    resolveNetworkConfig(networkName, override),
  ]),
);

// Get network config by network name (e.g., "op", "base", "worldchain")
export function getNetworkConfig(networkName: string): NetworkConfig {
  const config = NETWORK_CONFIGS[networkName];

  if (!config) {
    throw new Error(
      `No configuration found for network: ${networkName}. ` +
        `Available networks: ${Object.keys(NETWORK_CONFIGS).join(", ")}`,
    );
  }

  return config;
}

// Get network config by chain ID
export function getNetworkConfigByChainId(chainId: number): NetworkConfig {
  const config = Object.values(NETWORK_CONFIGS).find(
    (c) => c.chainId === chainId,
  );

  if (!config) {
    throw new Error(
      `No configuration found for chain ID: ${chainId}. ` +
        `Available chain IDs: ${Object.values(NETWORK_CONFIGS)
          .map((c) => c.chainId)
          .join(", ")}`,
    );
  }

  return config;
}

// Check if a network supports a specific router
export function isRouterSupported(
  networkName: string,
  routerName: string,
): boolean {
  const config = NETWORK_CONFIGS[networkName];
  return config ? config.supportedRouters.includes(routerName) : false;
}

// Get all supported network names
export function getSupportedNetworks(): string[] {
  return Object.keys(NETWORK_CONFIGS);
}

export type { MarketRouterName };
