import { eth } from "."
import { applyPermissions, stealErc20 } from "../../../../test/helpers"
import { contracts } from "../../../../eth-sdk/config"
import { eth as kit } from "../../../../test/kit"
import { parseUnits } from "ethers"
import { Chain } from "../../../../src"

const recipient = "0xC01318baB7ee1f5ba734172bF7718b5DC6Ec90E1"

// Skipped: Circle has switched CCTP v1 off for USDC on mainnet. The v1
// TokenMinter (0xc4922d64a24675E16e1586e3e3Aa56C06fABe907) now reports
// burnLimitsPerMessage(USDC) == 0, and TokenMinter.burn() requires that
// limit to be > 0, so every v1 depositForBurn reverts ("Burn token not
// supported"). Verified on mainnet 2026-12-17, with CCTP v2 as a control:
//
//   v1 minter  burnLimitsPerMessage(USDC) = 0
//   v2 minter  burnLimitsPerMessage(USDC) = 10,000,000 USDC
//
// Neither contract is paused and the remote messenger for domain 3
// (Arbitrum) is still configured, so this is Circle retiring v1 rather
// than a routing problem or anything wrong with the permissions we
// generate. The failure surfaces as ModuleTransactionFailed (0xd27b44a9),
// i.e. the Roles mod allowed the call and the inner call reverted.
//
// NOTE: circle_v1 still ships and is held by three client policies
// (renaissance-fund, usd-fund-v1, usd-stable-fund), so those permissions
// now point at a path that always reverts. Dead weight rather than risk.
//
// These tests fork at latest, so they will keep failing until Circle
// restores the limit. Un-skip once burnLimitsPerMessage(USDC) is non-zero
// again; if v1 is gone for good, delete this suite and the circle_v1
// exports, as was done for Aura.
describe.skip("circleV1", () => {
  describe("bridge", () => {
    beforeAll(async () => {
      await applyPermissions(
        Chain.eth,
        await eth.bridge({ targets: ["Arbitrum"], recipient: recipient })
      )
    })

    it("bridge USDC from Ethereum to Arbitrum", async () => {
      await stealErc20(
        Chain.eth,
        contracts.mainnet.usdc,
        parseUnits("1000", 6),
        contracts.mainnet.balancerV2.vault
      )
      await expect(
        kit.asMember.usdc.approve(
          contracts.mainnet.circleV1.tokenMessenger,
          parseUnits("1000", 6)
        )
      ).not.toRevert()
      await expect(
        kit.asMember.circleV1.tokenMessenger.depositForBurn(
          parseUnits("1000", 6),
          3, // Destination: Arbitrum Domain
          "0x" + recipient.slice(2).padStart(64, "0"),
          contracts.mainnet.usdc
        )
      ).not.toRevert()
    })
  })
})
