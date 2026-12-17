import { arb1 } from "../../index"
import { wallets } from "../../../../../../test/wallets"
import { applyPermissions, stealErc20 } from "../../../../../../test/helpers"
import { contracts } from "../../../../../../eth-sdk/config"
import { Status } from "../../../../../../test/types"
import { arb1 as kit } from "../../../../../../test/kit"
import { parseEther } from "ethers"
import { Chain } from "../../../../../index"

describe("aaveV3", () => {
  describe("deposit", () => {
    beforeAll(async () => {
      await applyPermissions(
        Chain.arb1,
        await arb1.deposit({ targets: ["ETH", "WETH"] })
      )
    })

    // Test with ETH
    it("only allows depositing ETH on behalf of avatar", async () => {
      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayV3.depositETH(
          contracts.arbitrumOne.aaveV3.poolV3,
          wallets.avatar,
          0,
          { value: parseEther("1") }
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayV3.depositETH(
          contracts.arbitrumOne.aaveV3.poolV3,
          wallets.member,
          0,
          { value: parseEther("1") }
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("only allows withdrawing ETH from avatars' position", async () => {
      await expect(
        kit.asMember.aaveV3.aArbWeth.approve(
          contracts.arbitrumOne.aaveV3.wrappedTokenGatewayV3,
          parseEther("0.5")
        )
      ).not.toRevert()

      await expect(
        // Withdraw half of the 1 ETH deposited, as the other chains' suites
        // do: aToken balances scale by the liquidity index and can land a wei
        // under the amount supplied, so withdrawing the full figure reverts.
        kit.asMember.aaveV3.wrappedTokenGatewayV3.withdrawETH(
          contracts.arbitrumOne.aaveV3.poolV3,
          parseEther("0.5"),
          wallets.avatar
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.wrappedTokenGatewayV3.withdrawETH(
          contracts.arbitrumOne.aaveV3.poolV3,
          parseEther("1"),
          wallets.member
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    // Test with WETH
    it("only allows depositing WETH on behalf of avatar", async () => {
      await stealErc20(
        Chain.arb1,
        contracts.arbitrumOne.weth,
        parseEther("1"),
        contracts.arbitrumOne.balancerV2.vault
      )

      await expect(
        kit.asMember.weth.approve(
          contracts.arbitrumOne.aaveV3.poolV3,
          parseEther("1")
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolV3["supply(address,uint256,address,uint16)"](
          contracts.arbitrumOne.weth,
          parseEther("1"),
          wallets.avatar,
          0
        )
      ).not.toRevert()

      await expect(
        kit.asMember.aaveV3.poolV3["supply(address,uint256,address,uint16)"](
          contracts.arbitrumOne.weth,
          parseEther("1"),
          wallets.member,
          0
        )
      ).toBeForbidden(Status.ParameterNotAllowed)
    })

    it("allow setting the deposited WETH as collateral", async () => {
      let reserveConfig: Array<any> =
        await kit.asAvatar.aaveV3.protocolDataProviderV3.getReserveConfigurationData(
          contracts.arbitrumOne.weth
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
          kit.asMember.aaveV3.poolV3[
            "setUserUseReserveAsCollateral(address,bool)"
          ](contracts.arbitrumOne.weth, true)
        ).not.toRevert()
      } else {
        await expect(
          kit.asMember.aaveV3.poolV3[
            "setUserUseReserveAsCollateral(address,bool)"
          ](contracts.arbitrumOne.weth, true)
        ).toBeAllowed()
      }
    })

    it("allow withdrawing WETH", async () => {
      await expect(
        kit.asMember.aaveV3.poolV3["withdraw(bytes32)"](
          "0x0000000000000000000000000000ffffffffffffffffffffffffffffffff0004"
        )
      ).not.toRevert()
    })
  })
})
