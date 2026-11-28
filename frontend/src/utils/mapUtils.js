export function cleanMapInput(input) {
  if (!input) return '';
  let str = input.trim();
  if (str.includes('<iframe')) {
    const match = str.match(/src=["']([^"']+)["']/i);
    if (match && match[1]) {
      str = match[1].trim();
    }
  }
  // Strip extraneous quotes or brackets
  str = str.replace(/^["']|["']$/g, '');
  // Unescape HTML entities that might break URLs
  str = str.replace(/&amp;/g, '&');
  return str;
}

export function resolveMapEmbedUrl(url, address, locationName) {
  const clean = cleanMapInput(url);
  if (clean) {
    // If it's a valid Google Maps embed URL with parameters
    if (clean.includes('google.com/maps/embed') && (clean.includes('pb=') || clean.includes('q='))) {
      return clean;
    }
    // If it's a valid OpenStreetMap embed
    if (clean.includes('openstreetmap.org/export/embed')) {
      return clean;
    }
  }

  // Default interactive embed for Wadajir, Mogadishu, Somalia:
  return 'https://www.openstreetmap.org/export/embed.html?bbox=45.270%2C1.995%2C45.340%2C2.040&layer=mapnik&marker=2.018%2C45.305';
}

export function getGoogleMapsExternalUrl(url, address, locationName) {
  const clean = cleanMapInput(url);

  // If user pasted a direct Google Maps web URL (not an embed iframe URL and not an expired/broken goo.gl link)
  if (clean && clean.startsWith('http') && clean.includes('google.com/maps') && !clean.includes('/embed')) {
    try {
      const parsed = new URL(clean);
      if (parsed.pathname.length > 1 || parsed.search.length > 1) {
        return clean;
      }
    } catch {
      // Invalid URL string, fall through to safe query
    }
  }

  // Sanitize address and location name to remove boilerplate/placeholder text
  const cleanAddress = (address || '').replace(/Add your organization['’]?s service area.*/i, '').trim();
  const cleanName = (locationName || '').replace(/Our communities/i, '').trim();

  const queryParts = [cleanName, cleanAddress].filter(Boolean);
  const query = queryParts.length > 0 ? queryParts.join(', ') : 'Wadajir, Mogadishu, Somalia';

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
