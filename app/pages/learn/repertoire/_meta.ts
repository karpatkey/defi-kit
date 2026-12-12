import type { Meta } from "nextra"

const meta: Meta = {
  aave_v3: "Aave v3",
  aura: "Aura",
  balancer_v2: "Balancer",
  lido: "Lido",
}
// Nextra compiles `_meta` modules to `export default () => null` and inlines the meta
// object above into the page map at build time. The cast only satisfies Next 15's
// page type validator, which checks every `pages/` file as a component.
export default meta as unknown as () => null
