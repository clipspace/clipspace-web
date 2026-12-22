// Schema.org description of what this site and this app actually are, for the
// crawlers that read it: Google, Bing, DuckDuckGo (via Bing), and the LLM
// scrapers that increasingly answer "is there a private alternative to X".
//
// Rendered as one <script type="application/ld+json"> block on the homepage.
// A @graph keeps the three entities cross-referenced by @id rather than
// repeating them.

const SITE = "https://clipspace.djt-group.com";

export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "ClipSpace",
      url: SITE,
      logo: `${SITE}/icon.svg`,
      description:
        "ClipSpace builds a free, source-available social network that belongs to the people on it. Its shipping beta, ppipac, encrypts data at rest with password-derived keys; end-to-end encryption is planned.",
      founder: {
        "@type": "Person",
        name: "Jáchym Šolta",
        url: "https://jachym.djt-group.com",
      },
      sameAs: [
        "https://github.com/clipspace",
        "https://github.com/clipspace/ppipac",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "clipspace@djt-group.com",
        url: `${SITE}/#feedback`,
        availableLanguage: ["en", "cs"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: "ClipSpace",
      description:
        "A free, source-available, self-hosted social network. The beta ships as ppipac: encrypted at rest, no ads, no tracking, no big tech.",
      publisher: { "@id": `${SITE}/#organization` },
      inLanguage: "en",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE}/#app`,
      name: "ClipSpace (ppipac beta)",
      applicationCategory: "SocialNetworkingApplication",
      operatingSystem: "Android, Web, Linux, macOS, Windows",
      description:
        "The beta build of ClipSpace, shipping as ppipac. A self-hosted social network with encrypted-at-rest message storage, no ads, no tracking, and no phone number required. The server can read messages while the vault is unlocked; end-to-end encryption between people is planned, not shipped.",
      url: SITE,
      downloadUrl:
        "https://ppipac.solta.tech/downloads/ppipac-mobile-latest.apk",
      installUrl: "https://ppipac.solta.tech",
      isAccessibleForFree: true,
      // Free with nothing held back — the price is the whole point, so it is
      // stated rather than left for a crawler to guess.
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "EUR",
      },
      author: { "@id": `${SITE}/#organization` },
      license: "https://github.com/clipspace/ppipac/blob/beta/LICENSE",
      featureList: [
        "Encryption at rest with password-derived keys",
        "Server-local ppipac lobby and 1:1 rooms",
        "WhatsApp, Telegram, Discord, Slack, Matrix, Instagram, Facebook and SMS",
        "Polls, threads, mentions, labels, reactions and search",
        "Profile photos and avatars",
        "No advertising",
        "No tracking or profiling",
        "No phone number or real name required",
        "Source-available under FSL-1.1-Apache-2.0",
        "Self-hostable",
      ],
    },
  ],
} as const;
