import type { Meta } from "nextra"

const meta: Meta = {
  index: {
    type: "page",
    title: "DeFi Kit",
    display: "hidden",
    theme: {
      layout: "raw",
      navbar: false,
      footer: false,
      sidebar: false,
      toc: false,
      pagination: false,
    },
  },
  learn: {
    type: "page",
    title: "Learn",
  },
  "sdk-playground": {
    type: "page",
    title: "SDK",
    theme: {
      layout: "full",
      timestamp: false,
    },
  },
  "api-docs": {
    type: "page",
    title: "API",
    theme: {
      layout: "full",
      timestamp: false,
    },
  },
  contribute: {
    type: "page",
    title: "Contribute",
    href: "https://github.com/karpatkey/defi-kit",
    newWindow: true,
  },
}
// Nextra compiles `_meta` modules to `export default () => null` and inlines the meta
// object above into the page map at build time. The cast only satisfies Next 15's
// page type validator, which checks every `pages/` file as a component.
export default meta as unknown as () => null
