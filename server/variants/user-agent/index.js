const botPattern =
  /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|ia_archiver|perplexity|gptbot|claudebot|google-extended/i;
const mobilePattern = /android|iphone|ipod|mobile/i;
const tabletPattern = /ipad|tablet/i;

export function getUserAgentProfile(userAgent = "") {
  if (botPattern.test(userAgent)) {
    return { type: "automated-client", layout: "standard" };
  }

  if (tabletPattern.test(userAgent)) {
    return { type: "tablet", layout: "standard" };
  }

  if (mobilePattern.test(userAgent)) {
    return { type: "mobile", layout: "compact" };
  }

  return { type: "desktop-or-unknown", layout: "standard" };
}
