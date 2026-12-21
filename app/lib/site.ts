const FALLBACK_SITE_URL = "https://z4sk.xyz";

function resolveSiteUrl() {
  const configuredUrl = process.env.SITE_URL?.trim() || FALLBACK_SITE_URL;

  try {
    return new URL(configuredUrl).origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const site = {
  name: "Z4SK",
  domain: "z4sk.xyz",
  url: resolveSiteUrl(),
  title: "Z4SK — Ask. Answer. Dare.",
  description: "Create end-to-end encrypted questions protected by a private link and a separately shared reusable key.",
  socialDescription: "Ask what matters. Share an encrypted invitation, optionally protected by a separate shared key. Receive encrypted answers privately.",
  socialImage: { url: "/og.jpg", width: 1200, height: 629, type: "image/jpeg" },
  themeColor: "#ff5a1f",
  backgroundColor: "#0b0b0b",
} as const;
