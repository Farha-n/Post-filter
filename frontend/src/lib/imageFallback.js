function toTitle(value) {
  return (value || "infrastructure")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function createFallbackImage(post) {
  const title = encodeURIComponent(toTitle(post.infrastructureType));
  const place = encodeURIComponent(
    [post.city, post.region, post.country].filter(Boolean).join(", ") || "Location unavailable"
  );
  const source = encodeURIComponent(post.source || "Open source feed");
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#0E7C66" />
          <stop offset="100%" stop-color="#DA8B2C" />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#bg)" />
      <rect x="60" y="60" width="1080" height="680" rx="36" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.35)" />
      <text x="100" y="220" font-family="Georgia, serif" font-size="72" fill="#fff">${decodeURIComponent(title)}</text>
      <text x="100" y="320" font-family="Arial, sans-serif" font-size="34" fill="rgba(255,255,255,0.88)">${decodeURIComponent(place)}</text>
      <text x="100" y="390" font-family="Arial, sans-serif" font-size="28" fill="rgba(255,255,255,0.72)">Source: ${decodeURIComponent(source)}</text>
      <text x="100" y="640" font-family="Arial, sans-serif" font-size="24" fill="rgba(255,255,255,0.7)">Image unavailable from upstream host</text>
    </svg>
  `)}`;
}

