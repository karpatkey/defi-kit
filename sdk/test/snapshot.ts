import { Chain } from "../src"
import { getProvider } from "./provider"

export const snapshot = async (chain: Chain): Promise<string> =>
  await getProvider(chain).send("evm_snapshot", [])

export const revert = async (chain: Chain, snapshotId?: string) =>
  await getProvider(chain).send("evm_revert", [snapshotId])

const BASE_SNAPSHOT_ID = "0x0"

export const baseSnapshot = async (chain: Chain) => {
  const snapshotId = await snapshot(chain)
  if (snapshotId !== BASE_SNAPSHOT_ID) {
    throw new Error(
      `Error taking base snapshot on ${chain} fork: expected base snapshot ID ${BASE_SNAPSHOT_ID} but got ${snapshotId}`
    )
  }
  console.log("Base snapshot taken on", chain)
}

/**
 * anvil CONSUMES a snapshot when it is reverted to, discarding it along with
 * any snapshots taken after it. Reverting every test file to one shared id
 * therefore only works for the first file: afterwards the revert silently
 * fails and state accumulates, so later files inherit the positions, approvals
 * and debt left by their predecessors.
 *
 * Instead each test file takes its own snapshot before it runs and reverts to
 * that. The id stays within the file, which matters because jest gives every
 * test file its own module registry - a shared module-level variable would not
 * survive the hop, and neither does process.env.
 */
export const snapshotAll = async (): Promise<Record<string, string>> => {
  const chains = Object.values(Chain)
  const ids = await Promise.all(chains.map(snapshot))
  return Object.fromEntries(chains.map((chain, i) => [chain, ids[i]]))
}

export const revertAll = async (snapshotIds: Record<string, string>) => {
  await Promise.all(
    Object.values(Chain).map(async (chain) => {
      const snapshotId = snapshotIds[chain]
      if (!snapshotId) return
      const reverted = await revert(chain, snapshotId)
      if (!reverted) {
        throw new Error(
          `Error reverting ${chain} fork to snapshot ${snapshotId}: the snapshot no longer exists, so the next test file would run against dirty state`
        )
      }
    })
  )
}
