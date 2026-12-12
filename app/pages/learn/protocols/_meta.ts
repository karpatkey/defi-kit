import type { Meta } from "nextra"

const meta: Meta = {
  aave_v3: "Aave v3",
  ankr: "Ankr",
  aura: "Aura",
  balancer_v2: "Balancer v2",
  compound_v3: "Compound v3",
  convex: "Convex",
  cowswap: "CowSwap",
  fluid: "Fluid",
  gearbox: "Gearbox",
  lido: "Lido",
  morpho_markets: "Morpho Markets",
  morpho_vaults: "Morpho Vaults",
  rocket_pool: "Rocket Pool",
  spark: "Spark",
  stader: "Stader",
  stakewise_v3: "StakeWise v3",
  uniswap_v3: "Uniswap v3",
}
// Nextra compiles `_meta` modules to `export default () => null` and inlines the meta
// object above into the page map at build time. The cast only satisfies Next 15's
// page type validator, which checks every `pages/` file as a component.
export default meta as unknown as () => null
