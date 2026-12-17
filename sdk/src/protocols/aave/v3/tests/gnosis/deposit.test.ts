import { gno } from "../../index"
import { wallets } from "../../../../../../test/wallets"
import { applyPermissions, stealErc20 } from "../../../../../../test/helpers"
import { contracts } from "../../../../../../eth-sdk/config"
import { Status } from "../../../../../../test/types"
import { parseEther, parseUnits } from "ethers"
import { Chain } from "../../../../../index"
import { gno as kit } from "../../../../../../test/kit"

// Temporarily skipped after Balancer's hack
describe.skip("aaveV3", () => {
  describe("deposit", () => {
    beforeAll(async () => {
      await applyPermissions(
        Chain.gno,
        await gno.deposit({ targets: ["XDAI", "USDC"] })
      )
    })

    // Test with XDAI
    it("only allows depositing XDAI on behalf of avatar", async () => {
      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayV3.depositETH(
          contracts.gnosis.aaveV3.poolV3,
          wallets.avatar,
          0,
          { value: parseEther("10") }
        )
      ).not.toRevert()
      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayV3.depositETH(
          contracts.gnosis.aaveV3.poolV3,
          wallets.member,
          0,
          { value: parseEther("10") }
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("only allows withdrawing XDAI from avatars' position", async () => {
      await expect(
        kit.asMember.aaveV3.aGnoWXDAI.approve(
          contracts.gnosis.aaveV3.wrappedTokenGatewayV3,
          parseEther("1")
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayV3.withdrawETH(
          contracts.gnosis.aaveV3.poolV3,
          parseEther("1"),
          wallets.avatar
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayV3.withdrawETH(
          contracts.gnosis.aaveV3.poolV3,
          parseEther("1"),
          wallets.member
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("allow setting the deposited XDAI as collateral", async () => {
      let reserveConfig: Array<any> =
        await kit.asAvatar.aaveV3.protocolDataProviderV3.getReserveConfigurationData(
          contracts.gnosis.wxdai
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
          kit.asMember.aaveV3.poolV3.setUserUseReserveAsCollateral(
            contracts.gnosis.wxdai,
            true
          )
        ).not.toRevert()
      } else {
        await expect(
          kit.asMember.aaveV3.poolV3.setUserUseReserveAsCollateral(
            contracts.gnosis.wxdai,
            true
          )
        ).toBeAllowed()
      }
    })

    // Test with USDC
    it("only allows depositing USDC on behalf of avatar", async () => {
      await stealErc20(
        Chain.gno,
        contracts.gnosis.usdc,
        parseUnits("1000", 6),
        contracts.gnosis.balancerV2.vault
      )
      await expect(
        kit.asMember.usdc.approve(
          contracts.gnosis.aaveV3.poolV3,
          parseUnits("1000", 6)
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolV3.supply(
          contracts.gnosis.usdc,
          parseUnits("1000", 6),
          wallets.avatar,
          0
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolV3.supply(
          contracts.gnosis.usdc,
          parseUnits("1000", 6),
          wallets.member,
          0
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("only allows withdrawing USDC from avatars' position", async () => {
      await expect(
        kit.asMember.aaveV3.poolV3.withdraw(
          contracts.gnosis.usdc,
          parseUnits("500", 6),
          wallets.avatar
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolV3.withdraw(
          contracts.gnosis.usdc,
          parseUnits("500", 6),
          wallets.member
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("allow setting the deposited USDC as collateral", async () => {
      let reserveConfig: Array<any> =
        await kit.asAvatar.aaveV3.protocolDataProviderV3.getReserveConfigurationData(
          contracts.gnosis.usdc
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
          kit.asMember.aaveV3.poolV3.setUserUseReserveAsCollateral(
            contracts.gnosis.usdc,
            true
          )
        ).not.toRevert()
      } else {
        await expect(
          kit.asMember.aaveV3.poolV3.setUserUseReserveAsCollateral(
            contracts.gnosis.usdc,
            true
          )
        ).toBeAllowed()
      }
    })
  })
})
