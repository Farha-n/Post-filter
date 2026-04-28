const PAKISTAN_BOUNDS = {
  minLat: 23.5,
  maxLat: 37.1,
  minLon: 60.8,
  maxLon: 77.9
};

const cityMap = {
  karachi: { city: "Karachi", region: "Sindh", country: "Pakistan" },
  sukkur: { city: "Sukkur", region: "Sindh", country: "Pakistan" },
  lahore: { city: "Lahore", region: "Punjab", country: "Pakistan" },
  islamabad: { city: "Islamabad", region: "Islamabad Capital Territory", country: "Pakistan" },
  peshawar: { city: "Peshawar", region: "Khyber Pakhtunkhwa", country: "Pakistan" },
  tarbela: { city: "Tarbela", region: "Khyber Pakhtunkhwa", country: "Pakistan" },
  quetta: { city: "Quetta", region: "Balochistan", country: "Pakistan" },
  multan: { city: "Multan", region: "Punjab", country: "Pakistan" },
  rawalpindi: { city: "Rawalpindi", region: "Punjab", country: "Pakistan" }
};

function isWithinPakistan(latitude, longitude) {
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return false;
  }

  return (
    latitude >= PAKISTAN_BOUNDS.minLat &&
    latitude <= PAKISTAN_BOUNDS.maxLat &&
    longitude >= PAKISTAN_BOUNDS.minLon &&
    longitude <= PAKISTAN_BOUNDS.maxLon
  );
}

function normalizeLocation(post) {
  const combinedText = [
    post.locationText,
    post.caption,
    Array.isArray(post.hashtags) ? post.hashtags.join(" ") : "",
    post.country,
    post.region,
    post.city
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let normalized = {
    country: post.country || null,
    region: post.region || null,
    city: post.city || null
  };

  Object.entries(cityMap).forEach(([needle, mapped]) => {
    if (combinedText.includes(needle)) {
      normalized = { ...normalized, ...mapped };
    }
  });

  if (combinedText.includes("pakistan")) {
    normalized.country = "Pakistan";
  }

  if (!normalized.country && isWithinPakistan(post.latitude, post.longitude)) {
    normalized.country = "Pakistan";
  }

  return {
    ...normalized,
    rawLocationText: post.locationText || null,
    inPrimaryRegion: normalized.country === "Pakistan"
  };
}

module.exports = {
  normalizeLocation,
  isWithinPakistan
};

