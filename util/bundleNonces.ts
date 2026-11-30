/**
 * bundleNonces.ts
 *
 * Rules for bundles that carry MORE THAN ONE Safe transaction for a chain.
 *
 * A Safe executes strictly in nonce order, so two entries for one chain are
 * only coherent when they occupy consecutive nonces: the later one cannot
 * execute (or even be simulated against live state) until every earlier one
 * has. These helpers are the single definition of that rule, shared by
 * safe:merge, safe:exec, safe:status, verifyBundleHashes and the fork
 * rehearsal, so none of them can drift into accepting a gap or a collision.
 *
 * Also defines a chain entry's effective intent: a merged bundle of
 * different intents is `"mixed"` at the top level and every entry carries
 * its own `intent`, which is what decides the rules it is checked against.
 */

export interface NonceEntry {
  network: string;
  chainId: number;
  nonce: string;
  intent?: string;
}

/**
 * Throw unless, for every chain, the bundle's nonces are distinct and
 * consecutive. A gap would leave the later entry permanently unexecutable
 * (nothing in the bundle advances the Safe past the gap); a collision means
 * two transactions compete for one nonce and only one could ever run.
 */
export function assertChainNonces(chains: readonly NonceEntry[]): void {
  const byChain = new Map<number, NonceEntry[]>();
  for (const c of chains) {
    const list = byChain.get(c.chainId) ?? [];
    list.push(c);
    byChain.set(c.chainId, list);
  }
  for (const list of byChain.values()) {
    if (list.length < 2) continue;
    const ns = list.map((c) => BigInt(c.nonce)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    for (let i = 1; i < ns.length; i++) {
      if (ns[i] === ns[i - 1]) {
        throw new Error(
          `chain ${list[0].network} (${list[0].chainId}) has two entries at Safe nonce ${ns[i]}; ` +
            `only one could ever execute`,
        );
      }
      if (ns[i] !== ns[i - 1] + 1n) {
        throw new Error(
          `chain ${list[0].network} (${list[0].chainId}) has nonces ${ns.join(", ")}: ` +
            `not consecutive, so the entry after the gap could never execute`,
        );
      }
    }
  }
}

/** Sort by chainId, then nonce: the order in which entries must execute. */
export function sortForExecution<T extends NonceEntry>(chains: readonly T[]): T[] {
  return [...chains].sort((a, b) => {
    if (a.chainId !== b.chainId) return a.chainId - b.chainId;
    const x = BigInt(a.nonce);
    const y = BigInt(b.nonce);
    return x < y ? -1 : x > y ? 1 : 0;
  });
}

/**
 * The entries in this bundle on the same chain at nonces in [live, entry.nonce),
 * provided they cover that range completely; otherwise undefined.
 *
 * Defined means "the gap between the Safe's live nonce and this entry is
 * entirely made up of earlier entries in this same bundle", i.e. this entry
 * is queued behind them rather than stale or orphaned.
 */
export function predecessorsCovering<T extends NonceEntry>(
  chains: readonly T[],
  entry: NonceEntry,
  live: bigint,
): T[] | undefined {
  const target = BigInt(entry.nonce);
  if (live >= target) return undefined;
  const out: T[] = [];
  for (let n = live; n < target; n++) {
    const p = chains.find((c) => c.chainId === entry.chainId && BigInt(c.nonce) === n);
    if (!p) return undefined;
    out.push(p);
  }
  return out;
}

/** 1-based position of an entry among its chain's entries, and their count. */
export function positionOnChain(chains: readonly NonceEntry[], entry: NonceEntry): { index: number; of: number } {
  const same = sortForExecution(chains.filter((c) => c.chainId === entry.chainId));
  return { index: same.findIndex((c) => c.nonce === entry.nonce) + 1, of: same.length };
}

/** The intent that governs one entry: its own, else the bundle's. */
export function chainIntent(bundle: { intent: string }, c: { intent?: string }): string {
  return c.intent ?? bundle.intent;
}
