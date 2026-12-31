// Returns the normalised URL, or null if it is not a usable http(s) URL.
export function normalizeUrl(value) {
  if (typeof value !== 'string') return null;

  const input = value.trim();
  if (!/^https?:\/\//i.test(input) || /\s/.test(input) || input.length > 2048) return null;

  try {
    const url = new URL(input);
    // Credentials in the URL would be shown to everyone using the dashboard.
    if (!url.hostname || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}
