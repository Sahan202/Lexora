// Next.js may use a canonical hostname in nextUrl. Compare the browser's
// origin with the actual incoming Host instead of that internal hostname.
export function isSameOrigin(origin: string | null, host: string | null, protocol: string): boolean {
  if (!origin) return true;
  if (!host) return false;
  try {
    const source = new URL(origin);
    const target = new URL(`${protocol}//${host}`);
    return (source.protocol === "http:" || source.protocol === "https:")
      && origin === source.origin
      && source.origin === target.origin;
  } catch {
    return false;
  }
}
