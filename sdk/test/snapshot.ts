import { Chain } from "../src"
import { getProvider } from "./provider"

export const snapshot = async (chain: Chain): Promise<string> =>
  await getProvider(chain).send("evm_snapshot", [])

export const revert = async (chain: Chain, snapshotId?: string) =>
  await getProvider(chain).send("evm_revert", [snapshotId])

const BASE_SNAPSHOT_ID = "0x0"

/**
 * anvil CONSUMES a snapshot when it is reverted to, discarding it along with
 * any snapshots taken after it. The base snapshot therefore has to be re-taken
 * after every revert; otherwise only the first couple of test files in a shard
 * run against clean state and every later file inherits its predecessors'
 * positions, approvals and debt.
 *
 * Jest gives each test file its own module registry, so the current id cannot
 * live in a module-level variable. process.env is shared across files because
 * the suite runs with --runInBand.
 */
const envKey = (chain: Chain) => `DEFI_KIT_BASE_SNAPSHOT_ID_${chain}`

const getBaseSnapshotId = (chain: Chain) =>
  process.env[envKey(chain)] || BASE_SNAPSHOT_ID

const setBaseSnapshotId = (chain: Chain, snapshotId: string) => {
  process.env[envKey(chain)] = snapshotId
}

export const baseSnapshot = async (chain: Chain) => {
  const snapshotId = await snapshot(chain)
  if (snapshotId !== BASE_SNAPSHOT_ID) {
    throw new Error(
      `Error taking base snapshot on ${chain} fork: expected base snapshot ID ${BASE_SNAPSHOT_ID} but got ${snapshotId}`
    )
  }
  setBaseSnapshotId(chain, snapshotId)
  console.log("Base snapshot taken on", chain)
}

const revertToBase = async (chain: Chain) => {
  const reverted = await revert(chain, getBaseSnapshotId(chain))
  if (!reverted) {
    throw new Error(
      `Error reverting ${chain} fork to its base snapshot: the snapshot no longer exists, so the next test file would run against dirty state`
    )
  }
  // The revert consumed the snapshot, so take a fresh one at the same state.
  setBaseSnapshotId(chain, await snapshot(chain))
}

export const revertAllToBase = async () => {
  await Promise.all(Object.values(Chain).map(revertToBase))
}
