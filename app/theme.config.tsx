import type { DocsThemeConfig } from "nextra-theme-docs"
import { useConfig } from "nextra-theme-docs"
import { useRouter } from "next/router"
import Image from "next/image"

const config: DocsThemeConfig = {
  project: {
    link: "https://github.com/karpatkey/defi-kit",
  },
  docsRepositoryBase: "https://github.com/karpatkey/defi-kit/tree/main/app",
  logo: <span className="text-mono">DeFi Kit</span>,
  color: {
    hue: 32,
  },
  darkMode: false,
  nextThemes: {
    defaultTheme: "light",
  },
  head: function useHead() {
    const { asPath } = useRouter()
    const { title } = useConfig()

    return (
      <>
        <title>{asPath === "/" ? title : `${title} – DeFi Kit`}</title>
        <meta name="msapplication-TileColor" content="#eeeded" />
        <meta name="theme-color" content="#eeeded" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content="en" />
        <meta
          name="description"
          content="Permissions for Zodiac Roles covering interactions with DeFi protocols"
        />
        <meta
          name="og:description"
          content="Permissions for Zodiac Roles covering interactions with DeFi protocols"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="/avatar.png" />
        <meta name="og:title" content={title} />
        <meta name="og:image" content="/avatar.png" />
        <meta name="apple-mobile-web-app-title" content="DeFi Kit" />
        <link href="/favicon.png" rel="icon" type="image/png"></link>
        <link href="/avatar.png" rel="apple-touch-icon"></link>
      </>
    )
  },
  editLink: {
    content: "Edit this page on GitHub →",
  },
  feedback: {
    content: "Question? Give us feedback →",
    labels: "feedback",
  },
  sidebar: {
    defaultMenuCollapseLevel: 1,
    toggleButton: true,
  },
  footer: {
    content: (
      <div className="flex w-full flex-col items-center sm:items-start">
        <div>
          <a
            className="pointer-events-none flex place-items-center gap-2 p-8 lg:pointer-events-auto lg:p-0"
            href="https://www.karpatkey.com"
            target="_blank"
          >
            By{" "}
            <Image
              src="/karpatkey.png"
              alt="karpatkey Logo"
              className="dark:invert"
              width={100}
              height={20}
              priority
            />
          </a>
        </div>
      </div>
    ),
  },
}

export default config
