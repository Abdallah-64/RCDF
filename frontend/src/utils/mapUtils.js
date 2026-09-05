export function cleanMapInput(input) {
  if (!input) return '';
  let str = input.trim();
  if (str.includes('<iframe')) {
    const match = str.match(/src=["']([^"']+)["']/i);
    if (match && match[1]) {
      str = match[1].trim();
    }
  }
  return str;
}

export function resolveMapEmbedUrl(url, address, locationName) {
  const clean = cleanMapInput(url);
  if (clean) {
    // If it's a valid embed URL (Google Maps embed or OpenStreetMap embed)
    if (clean.includes('google.com/maps/embed') || clean.includes('openstreetmap.org/export/embed')) {
      return clean;
    }
  }

  // Default interactive embed for Wadajir, Mogadishu, Somalia:
  return 'https://www.openstreetmap.org/export/embed.html?bbox=45.270%2C1.995%2C45.340%2C2.040&layer=mapnik&marker=2.018%2C45.305';
}

export function getGoogleMapsExternalUrl(url, address, locationName) {
  const clean = cleanMapInput(url);
  if (clean && (clean.includes('google.com/maps') || clean.includes('maps.app.goo.gl') || clean.includes('goo.gl/maps'))) {
    if (!clean.includes('google.com/maps/embed')) {
      return clean;
    }
  }
  const query = [locationName, address].filter(Boolean).join(', ') || 'Wadajir District, Mogadishu, Somalia';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
