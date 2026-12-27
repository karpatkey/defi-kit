import { findVault, base } from "."
import baseVaults from "./_baseInfo"
import ethVaults from "./_ethInfo"
import { NotFoundError } from "../../../errors"

// number of distinct vaults a name or symbol refers to
const candidates = new Map<string, Set<string>>()
for (const vault of baseVaults) {
  for (const key of [vault.name, vault.symbol]) {
    const ids = candidates.get(key.toLowerCase()) || new Set()
    candidates.set(key.toLowerCase(), ids.add(vault.id))
  }
}
const occurrences = (key: string) => candidates.get(key.toLowerCase())!.size

describe("morpho", () => {
  describe("vault lookup", () => {
    it("resolves every vault by its address, case-insensitively", () => {
      for (const vault of baseVaults) {
        expect(findVault(baseVaults, vault.id)).toBe(vault)
        expect(findVault(baseVaults, vault.id.toLowerCase())).toBe(vault)
      }
    })

    it("resolves a name or symbol that identifies a single vault", () => {
      const vault = baseVaults.find(
        (vault) =>
          occurrences(vault.name) === 1 && occurrences(vault.symbol) === 1
      )!
      expect(findVault(baseVaults, vault.name)).toBe(vault)
      expect(findVault(baseVaults, vault.symbol)).toBe(vault)
    })

    it("rejects a name shared by several vaults and lists their addresses", () => {
      const shared = baseVaults.filter(
        (vault) => vault.name === "Steakhouse USDC"
      )
      expect(shared.length).toBeGreaterThan(1)

      let message = ""
      try {
        findVault(baseVaults, "Steakhouse USDC")
      } catch (e) {
        message = (e as Error).message
      }
      expect(message).toMatch(/Ambiguous vault target/)
      for (const vault of shared) {
        expect(message).toContain(vault.id)
      }
    })

    it("never resolves a name or symbol to one of several candidates", () => {
      for (const vault of baseVaults) {
        for (const target of [vault.name, vault.symbol]) {
          if (occurrences(target) > 1) {
            expect(() => findVault(baseVaults, target)).toThrow(/Ambiguous/)
          }
        }
      }
    })

    it("throws NotFoundError for unknown targets", () => {
      expect(() => findVault(baseVaults, "not a vault")).toThrow(NotFoundError)
    })

    it("does not resolve an unknown address to a vault named after it", () => {
      const target: string = "0x5003121c11daf46d7ce8c1ebc1c51cbc3a8002a9"
      expect(ethVaults.some((vault) => vault.name === target)).toBe(true)
      expect(ethVaults.some((vault) => vault.id.toLowerCase() === target)).toBe(
        false
      )
      expect(() => findVault(ethVaults, target)).toThrow(NotFoundError)
    })

    it("rejects names that differ only by whitespace", () => {
      const ids = [
        "0xe108fbc04852B5df72f9E44d7C29F47e7A993aDd", // " kpk USDC Prime"
        "0x4Ef53d2cAa51C447fdFEEedee8F07FD1962C9ee6", // "KPK USDC Prime"
      ]
      for (const target of [" kpk USDC Prime", "KPK USDC Prime"]) {
        for (const id of ids) {
          expect(() => findVault(ethVaults, target)).toThrow(id)
        }
      }
    })

    it("surfaces the ambiguity through the deposit action", async () => {
      await expect(
        base.deposit({ targets: ["Steakhouse USDC"] })
      ).rejects.toThrow(/Ambiguous vault target/)
    })
  })
})
