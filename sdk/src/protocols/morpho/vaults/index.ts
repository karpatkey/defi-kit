import { NotFoundError } from "../../../errors"
import ethVaults from "./_ethInfo"
import arb1Vaults from "./_arb1Info"
import baseVaults from "./_baseInfo"
import { EthVault, Arb1Vault, BaseVault, Vault } from "./types"
import { deposit } from "./actions"

export const findVault = (vaults: readonly Vault[], target: string): Vault => {
  const key = target.toLowerCase()

  // The address is the source of truth: it always identifies a single vault.
  const byAddress = vaults.find((vault) => vault.id.toLowerCase() === key)
  if (byAddress) return byAddress

  // Names and symbols are not unique (anyone can deploy a vault under any
  // name), so only accept them if they identify exactly one vault.
  const matches = vaults.filter(
    (vault) =>
      vault.name.toLowerCase() === key || vault.symbol.toLowerCase() === key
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
