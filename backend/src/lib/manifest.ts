import crypto from "node:crypto";

export function buildSignedManifestUrl(params: {
  cloudFrontDomain: string;
  streamKey: string;
  secret: string;
  ttlSeconds?: number;
}) {
  const ttlSeconds = params.ttlSeconds ?? 30;
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const path = `/live/${params.streamKey}/index.m3u8`;
  const payload = `${path}:${expiresAt}`;

  const signature = crypto
    .createHmac("sha256", params.secret)
    .update(payload)
    .digest("hex");

  const base = params.cloudFrontDomain.replace(/\/$/, "");

  return {
    manifestUrl: `${base}${path}?exp=${expiresAt}&sig=${signature}`,
    expiresAt,
  };
}
