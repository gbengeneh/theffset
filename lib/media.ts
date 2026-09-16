export function mediaUrl(value: string): string {
  if (/^(https?:|blob:|data:)/i.test(value)) return value;
  if (value.startsWith('/storage/') || value.startsWith('storage/')) {
    return `${new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api').origin}/${value.replace(/^\/+/, '')}`;
  }
  return value;
}
