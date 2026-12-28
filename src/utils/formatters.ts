export function generateUid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function getFaviconUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=32`;
  } catch {
    return null;
  }
}

export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString();
}
