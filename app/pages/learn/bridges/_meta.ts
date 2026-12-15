import type { Meta } from "nextra"

const meta: Meta = {
  circle_v1: "Circle CCTP v1",
  circle_v2: "Circle CCTP v2",
}
// Nextra compiles `_meta` modules to `export default () => null` and inlines the meta
// object above into the page map at build time. The cast only satisfies Next 15's
// page type validator, which checks every `pages/` file as a component.
export default meta as unknown as () => null
