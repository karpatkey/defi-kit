import { NotFoundError } from "../../../errors"
import ethVaults from "./_ethInfo"
import arb1Vaults from "./_arb1Info"
import baseVaults from "./_baseInfo"
import { EthVault, Arb1Vault, BaseVault, Vault } from "./types"
import { deposit } from "./actions"

const ADDRESS_SHAPE = /^0x[0-9a-f]{40}$/

// Some names differ only by a leading, trailing or doubled space.
const normalize = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLowerCase()

export const findVault = (vaults: readonly Vault[], target: string): Vault => {
  const key = normalize(target)

  // The address is the source of truth: it always identifies a single vault.
  const byAddress = vaults.find((vault) => vault.id.toLowerCase() === key)
  if (byAddress) return byAddress

  // Some vaults are named after an address, so an unknown address must not be
  // looked up as a name.
  if (ADDRESS_SHAPE.test(key)) {
    throw new NotFoundError(`Vault not found: ${target}`)
  }

  // Names and symbols are not unique (anyone can deploy a vault under any
  // name), so only accept them if they identify exactly one vault.
  const matches = vaults.filter(
    (vault) => normalize(vault.name) === key || normalize(vault.symbol) === key
  )
  if (matches.length === 0) {
    throw new NotFoundError(`Vault not found: ${target}`)
  }
  if (matches.length > 1) {
    throw new Error(
      `Ambiguous vault target "${target}" matches ${
        matches.length
      } vaults, use the vault address instead: ${matches
        .map((vault) => `${vault.id} (${vault.version})`)
        .join(", ")}`
    )
  }
  return matches[0]
}

export const eth = {
  deposit: async ({
    targets,
  }: {
    targets: (EthVault["id"] | EthVault["name"] | EthVault["symbol"])[]
  }) => {
    return targets.flatMap((target) => deposit(findVault(ethVaults, target)))
  },
}

export const arb1 = {
  deposit: async ({
    targets,
  }: {
    targets: (Arb1Vault["id"] | Arb1Vault["name"] | Arb1Vault["symbol"])[]
  }) => {
    return targets.flatMap((target) => deposit(findVault(arb1Vaults, target)))
  },
}

export const base = {
  deposit: async ({
    targets,
  }: {
    targets: (BaseVault["id"] | BaseVault["name"] | BaseVault["symbol"])[]
  }) => {
    return targets.flatMap((target) => deposit(findVault(baseVaults, target)))
  },
}
