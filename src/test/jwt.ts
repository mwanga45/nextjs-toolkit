/** Builds an UNSIGNED JWT for tests. The frontend only decodes, never verifies. */
function b64url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

export function makeToken(
  claims: Record<string, unknown> = {},
  expiresInSeconds = 300,
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: "test-user",
    role: "user",
    iat: now,
    exp: now + expiresInSeconds,
    ...claims,
  };
  return `${b64url({ alg: "none", typ: "JWT" })}.${b64url(payload)}.signature`;
}
