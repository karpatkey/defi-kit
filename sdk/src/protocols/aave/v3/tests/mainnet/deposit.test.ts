import { eth } from "../../index"
import { wallets } from "../../../../../../test/wallets"
import { applyPermissions, stealErc20 } from "../../../../../../test/helpers"
import { contracts } from "../../../../../../eth-sdk/config"
import { Status } from "../../../../../../test/types"
import { eth as kit } from "../../../../../../test/kit"
import { parseEther, parseUnits } from "ethers"
import { Chain } from "../../../../../index"

describe("aaveV3", () => {
  describe("deposit", () => {
    beforeAll(async () => {
      await applyPermissions(
        Chain.eth,
        await eth.deposit({ market: "Core", targets: ["ETH", "USDC", "WETH"] })
      )
    })

    // Test with ETH
    it("only allows depositing ETH on behalf of avatar", async () => {
      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayCoreV3.depositETH(
          contracts.mainnet.aaveV3.poolCoreV3,
          wallets.avatar,
          0,
          { value: parseEther("1") }
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayCoreV3.depositETH(
          contracts.mainnet.aaveV3.poolCoreV3,
          wallets.member,
          0,
          { value: parseEther("1") }
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("only allows withdrawing ETH from avatars' position", async () => {
      await expect(
        kit.asMember.aaveV3.aEthWeth.approve(
          contracts.mainnet.aaveV3.wrappedTokenGatewayCoreV3,
          parseEther("0.5")
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayCoreV3.withdrawETH(
          contracts.mainnet.aaveV3.poolCoreV3,
          parseEther("0.5"),
          wallets.avatar
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayCoreV3.withdrawETH(
          contracts.mainnet.aaveV3.poolCoreV3,
          parseEther("0.5"),
          wallets.member
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("allow setting the deposited ETH as collateral", async () => {
      let reserveConfig: Array<any> =
        await kit.asAvatar.aaveV3.protocolDataProviderCoreV3.getReserveConfigurationData(
          contracts.mainnet.weth
        )
      // usageAsCollateralEnabled is not sufficient: Aave zeroed the base LTV
      // of every major stablecoin, and setUserUseReserveAsCollateral reverts
      // UserHasAssetWithZeroLtv (0x21e5c4ae) for a reserve whose LTV is 0
      // even while the flag stays true.
      //
      // The else branch asserts toBeAllowed(), not toRevert(): the point of
      // this test is that the *permission* permits the call. A bare
      // toRevert() passes on any CALL_EXCEPTION, so it would also pass if the
      // Roles mod blocked the call with ConditionViolation - i.e. it would go
      // green on exactly the regression this suite exists to catch.
      // toBeAllowed() accepts the protocol-level revert and fails only on
      // ConditionViolation.
      const ltv: bigint = BigInt(reserveConfig[1])
      const collateralizable: boolean = reserveConfig[5] && ltv > 0n
      if (collateralizable) {
        await expect(
          kit.asMember.aaveV3.poolCoreV3.setUserUseReserveAsCollateral(
            contracts.mainnet.weth,
            true
          )
        ).not.toRevert()
      } else {
        await expect(
          kit.asMember.aaveV3.poolCoreV3.setUserUseReserveAsCollateral(
            contracts.mainnet.weth,
            true
          )
        ).toBeAllowed()
      }
    })

    // Test with WETH
    it("only allows depositing WETH on behalf of avatar", async () => {
      await stealErc20(
        Chain.eth,
        contracts.mainnet.weth,
        parseEther("1"),
        contracts.mainnet.balancerV2.vault
      )
      await expect(
        kit.asMember.weth.approve(
          contracts.mainnet.aaveV3.poolCoreV3,
          parseEther("1")
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolCoreV3.supply(
          contracts.mainnet.weth,
          parseEther("1"),
          wallets.avatar,
          0
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolCoreV3.supply(
          contracts.mainnet.weth,
          parseEther("1"),
          wallets.member,
          0
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("only allows withdrawing WETH from avatars' position", async () => {
      await expect(
        kit.asMember.aaveV3.poolCoreV3.withdraw(
          contracts.mainnet.weth,
          parseEther("0.5"),
          wallets.avatar
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolCoreV3.withdraw(
          contracts.mainnet.weth,
          parseEther("0.5"),
          wallets.member
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    // Test with USDC
    it("only allows depositing USDC on behalf of avatar", async () => {
      await stealErc20(
        Chain.eth,
        contracts.mainnet.usdc,
        parseUnits("1000", 6),
        contracts.mainnet.balancerV2.vault
      )
      await expect(
        kit.asMember.usdc.approve(
          contracts.mainnet.aaveV3.poolCoreV3,
          parseUnits("1000", 6)
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolCoreV3.supply(
          contracts.mainnet.usdc,
          parseUnits("1000", 6),
          wallets.avatar,
          0
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolCoreV3.supply(
          contracts.mainnet.usdc,
          parseUnits("1000", 6),
          wallets.member,
          0
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("only allows withdrawing USDC from avatars' position", async () => {
      await expect(
        kit.asMember.aaveV3.poolCoreV3.withdraw(
          contracts.mainnet.usdc,
          parseUnits("500", 6),
          wallets.avatar
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolCoreV3.withdraw(
          contracts.mainnet.usdc,
          parseUnits("500", 6),
          wallets.member
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("allow setting the deposited USDC as collateral", async () => {
      let reserveConfig: Array<any> =
        await kit.asAvatar.aaveV3.protocolDataProviderCoreV3.getReserveConfigurationData(
          contracts.mainnet.usdc
        )
      // usageAsCollateralEnabled is not sufficient: Aave zeroed the base LTV
      // of every major stablecoin, and setUserUseReserveAsCollateral reverts
      // UserHasAssetWithZeroLtv (0x21e5c4ae) for a reserve whose LTV is 0
      // even while the flag stays true.
      //
      // The else branch asserts toBeAllowed(), not toRevert(): the point of
      // this test is that the *permission* permits the call. A bare
      // toRevert() passes on any CALL_EXCEPTION, so it would also pass if the
      // Roles mod blocked the call with ConditionViolation - i.e. it would go
      // green on exactly the regression this suite exists to catch.
      // toBeAllowed() accepts the protocol-level revert and fails only on
      // ConditionViolation.
      const ltv: bigint = BigInt(reserveConfig[1])
      const collateralizable: boolean = reserveConfig[5] && ltv > 0n
      if (collateralizable) {
        await expect(
          kit.asMember.aaveV3.poolCoreV3.setUserUseReserveAsCollateral(
            contracts.mainnet.usdc,
            true
          )
        ).not.toRevert()
      } else {
        await expect(
          kit.asMember.aaveV3.poolCoreV3.setUserUseReserveAsCollateral(
            contracts.mainnet.usdc,
            true
          )
        ).toBeAllowed()
      }
    })
  })
})
