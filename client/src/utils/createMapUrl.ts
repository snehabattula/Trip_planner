export function createMapUrl(stopTitle: string, destination: string): string {
  const query = destination ? `${stopTitle}, ${destination}` : stopTitle;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
