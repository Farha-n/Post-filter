const axios = require("axios");

const TOPIC_BATCHES = [
  ["pakistan", "road"],
  ["pakistan", "bridge"],
  ["pakistan", "highway"],
  ["pakistan", "railway"],
  ["pakistan", "dam"],
  ["pakistan", "airport"]
];

function upscaleFlickrImage(imageUrl) {
  if (!imageUrl) {
    return imageUrl;
  }

  return imageUrl.replace("_m.", "_b.");
}

async function fetchBatch(tags) {
  try {
    const response = await axios.get("https://www.flickr.com/services/feeds/photos_public.gne", {
      params: {
        format: "json",
        nojsoncallback: 1,
        tags: tags.join(","),
        tagmode: "all"
      },
      timeout: 15000
    });

    return (response.data.items || []).map((item) => ({
      source: "flickr-public",
      sourcePostId: item.link,
      author: item.author,
      caption: item.title || tags.join(" "),
      hashtags: tags.map((tag) => `#${tag}`),
      imageUrl: upscaleFlickrImage(item.media?.m),
      postUrl: item.link,
      publishedAt: item.published,
      locationText: "Pakistan",
      country: "Pakistan",
      region: null,
      city: null,
      latitude: null,
      longitude: null
    }));
  } catch (error) {
    return [];
  }
}

async function fetchFlickrPublicPosts({ limit = 20 }) {
  const batches = await Promise.all(TOPIC_BATCHES.map((tags) => fetchBatch(tags)));
  const combined = batches.flat();
  const deduped = [];
  const seen = new Set();

  for (const item of combined) {
    if (seen.has(item.sourcePostId) || !item.imageUrl) {
      continue;
    }
    seen.add(item.sourcePostId);
    deduped.push(item);
    if (deduped.length >= limit) {
      break;
    }
  }

  return deduped;
}

module.exports = {
  fetchFlickrPublicPosts
};
