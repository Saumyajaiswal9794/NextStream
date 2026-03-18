import crypto from "node:crypto";

export function buildSignedManifestUrl({
  cloudFrontDomain,
  streamKey,
  secret,
  ttlSeconds = 30,
}) {
  const effectiveDomain = cloudFrontDomain || "https://demo-cdn.nextstream.local";
  const effectiveSecret = secret || "dev-live-secret";

  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const path = `/live/${streamKey}/index.m3u8`;
  const payload = `${path}:${expiresAt}`;

  const sig = crypto.createHmac("sha256", effectiveSecret).update(payload).digest("hex");
  const base = effectiveDomain.replace(/\/$/, "");

  return {
    manifestUrl: `${base}${path}?exp=${expiresAt}&sig=${sig}`,
    expiresAt,
  };
}
