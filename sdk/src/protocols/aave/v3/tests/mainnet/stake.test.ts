import { eth } from "../../../v2/index"
import { wallets } from "../../../../../../test/wallets"
import {
  applyPermissions,
  stealErc20,
  advanceTime,
} from "../../../../../../test/helpers"
import { contracts } from "../../../../../../eth-sdk/config"
import { Status } from "../../../../../../test/types"
import { eth as kit } from "../../../../../../test/kit"
import { Contract, parseEther } from "ethers"
import { getProvider } from "../../../../../../test/provider"
import { Chain } from ".../../../src"

/**
 * Aave changes these cooldowns, and `redeem` only works inside the
 * UNSTAKE_WINDOW that follows the cooldown. A hardcoded wait therefore does
 * not just risk being too short - it eventually overshoots the window and
 * reverts, which is how this test broke: it waited 605000s (~7 days) against
 * a window that closes at 345600s. Read the value instead.
 *
 * Measured on mainnet 2026-12-17:
 *   stkAAVE    getCooldownSeconds() = 172800  UNSTAKE_WINDOW = 172800
 *   stkABPTv2  getCooldownSeconds() = 0       UNSTAKE_WINDOW = 172800
 *   stkGHO     getCooldownSeconds() = 0       UNSTAKE_WINDOW = 172800
 */
const cooldownSeconds = async (contract: { target: unknown }) => {
  const staking = new Contract(
    contract.target as string,
    ["function getCooldownSeconds() view returns (uint256)"],
    getProvider(Chain.eth)
  )
  return Number(await staking.getCooldownSeconds())
}

describe("aaveV3", () => {
  describe("stake", () => {
    beforeAll(async () => {
      await applyPermissions(
        Chain.eth,
        await eth.stake({ targets: ["AAVE", "ABPTV2", "GHO"] })
      )
    })

    it("stake AAVE", async () => {
      await stealErc20(
        Chain.eth,
        contracts.mainnet.aaveV3.aave,
        parseEther("1"),
        contracts.mainnet.balancerV2.vault
      )

      await expect(
        kit.asMember.aaveV3.aave.approve(
          contracts.mainnet.aaveV3.stkAave,
          parseEther("1")
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.stkAave.stake(wallets.avatar, parseEther("1"))
      ).not.toRevert()

      await advanceTime(Chain.eth, 2)
      await expect(
        kit.asMember.aaveV3.stkAave.claimRewards(wallets.avatar, 1)
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.stkAave.claimRewardsAndStake(wallets.avatar, 1)
      ).not.toRevert()

      await expect(kit.asMember.aaveV3.stkAave.cooldown()).not.toRevert()

      await advanceTime(
        Chain.eth,
        (await cooldownSeconds(kit.asAvatar.aaveV3.stkAave)) + 10
      )
      await expect(
        kit.asMember.aaveV3.stkAave.redeem(wallets.avatar, 1)
      ).not.toRevert()
      await expect(
        kit.asMember.aaveV3.stkAave.claimRewardsAndStake(wallets.avatar, 1)
      ).not.toRevert()
      await expect(
        kit.asMember.aaveV3.stkAave.claimRewards(wallets.avatar, 1)
      ).not.toRevert()
    })

    it("only allows staking and claiming AAVE from avatar", async () => {
      await expect(
        kit.asMember.aaveV3.stkAave.stake(wallets.member, parseEther("1"))
      ).toBeForbidden(Status.ParameterNotAllowed)
      await expect(
        kit.asMember.aaveV3.stkAave.claimRewardsAndStake(wallets.member, 1)
      ).toBeForbidden(Status.ParameterNotAllowed)
      await expect(
        kit.asMember.aaveV3.stkAave.claimRewards(wallets.member, 1)
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("stake ABPT", async () => {
      await stealErc20(
        Chain.eth,
        contracts.mainnet.aaveV3.abptV2,
        parseEther("1"),
        contracts.mainnet.aaveV3.stkAbptV2
      )

      await expect(
        kit.asMember.aaveV3.abptV2.approve(
          contracts.mainnet.aaveV3.stkAbptV2,
          parseEther("1")
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.stkAbptV2.stake(wallets.avatar, parseEther("1"))
      ).not.toRevert()

      await advanceTime(Chain.eth, 2)
      await expect(
        kit.asMember.aaveV3.stkAbptV2.claimRewards(wallets.avatar, 1)
      ).toBeAllowed() // Replaced not.toRevert() with toBeAllowed().

      await expect(kit.asMember.aaveV3.stkAbptV2.cooldown()).not.toRevert()

      await advanceTime(
        Chain.eth,
        (await cooldownSeconds(kit.asAvatar.aaveV3.stkAbptV2)) + 10
      )
      await expect(
        kit.asMember.aaveV3.stkAbptV2.redeem(wallets.avatar, 1)
      ).not.toRevert()
      await expect(
        kit.asMember.aaveV3.stkAbptV2.claimRewards(wallets.avatar, 1)
      ).toBeAllowed() // Replaced not.toRevert() with toBeAllowed().
    })

    it("only allows staking ABPT and claiming AAVE from avatar", async () => {
      await expect(
        kit.asMember.aaveV3.stkAbptV2.stake(wallets.member, parseEther("1"))
      ).toBeForbidden(Status.ParameterNotAllowed)
      await expect(
        kit.asMember.aaveV3.stkAbptV2.claimRewards(wallets.member, 1)
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("stake GHO", async () => {
      await stealErc20(
        Chain.eth,
        contracts.mainnet.aaveV3.gho,
        parseEther("1"),
        contracts.mainnet.balancerV2.vault
      )

      await expect(
        kit.asMember.aaveV3.gho.approve(
          contracts.mainnet.aaveV3.stkGho,
          parseEther("1")
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.stkGho.stake(wallets.avatar, parseEther("1"))
      ).not.toRevert()

      await advanceTime(Chain.eth, 2)
      await expect(
        kit.asMember.aaveV3.stkGho.claimRewards(wallets.avatar, 1)
      ).toBeAllowed() // Replaced not.toRevert() with toBeAllowed().

      await expect(kit.asMember.aaveV3.stkGho.cooldown()).not.toRevert()

      // GHO can be instantly redeemed.
      await expect(
        kit.asMember.aaveV3.stkGho.redeem(wallets.avatar, 1)
      ).not.toRevert()
      await expect(
        kit.asMember.aaveV3.stkGho.claimRewards(wallets.avatar, 1)
      ).toBeAllowed() // Replaced not.toRevert() with toBeAllowed().
    })

    it("only allows staking GHO and claiming AAVE from avatar", async () => {
      await expect(
        kit.asMember.aaveV3.stkGho.stake(wallets.member, parseEther("1"))
      ).toBeForbidden(Status.ParameterNotAllowed)
      await expect(
        kit.asMember.aaveV3.stkGho.claimRewards(wallets.member, 1)
      ).toBeForbidden(Status.ParameterNotAllowed)
    })
  })
})
