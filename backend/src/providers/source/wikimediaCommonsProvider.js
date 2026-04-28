const axios = require("axios");

const TOPICS = [
  "Pakistan motorway",
  "Pakistan highway",
  "Pakistan bridge",
  "Pakistan railway station",
  "Pakistan road infrastructure",
  "Pakistan dam",
  "Pakistan port",
  "Pakistan airport"
];

function titleToCaption(title) {
  return title
    .replace(/^File:/, "")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[_-]+/g, " ")
    .trim();
}

function inferCategory(topic) {
  const normalized = topic.toLowerCase();
  if (normalized.includes("bridge")) {
    return "bridge";
  }
  if (normalized.includes("rail")) {
    return "railway";
  }
  if (normalized.includes("dam")) {
    return "dam";
  }
  if (normalized.includes("airport")) {
    return "airport";
  }
  if (normalized.includes("port")) {
    return "port";
  }
  if (normalized.includes("motorway") || normalized.includes("highway") || normalized.includes("road")) {
    return "road";
  }
  return "infrastructure";
}

async function fetchTopic(topic, limitPerTopic) {
  try {
    const response = await axios.get("https://commons.wikimedia.org/w/api.php", {
      params: {
        action: "query",
        format: "json",
        generator: "search",
        gsrsearch: topic,
        gsrnamespace: 6,
        gsrlimit: limitPerTopic,
        prop: "imageinfo|info",
        inprop: "url",
        iiprop: "url",
        iiurlwidth: 1600,
        origin: "*"
      },
      timeout: 20000
    });

    const pages = Object.values(response.data?.query?.pages || {});

    return pages
      .filter((page) => page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url)
      .map((page) => {
        const image = page.imageinfo[0];
        const caption = titleToCaption(page.title);
        return {
          source: "wikimedia-commons",
          sourcePostId: String(page.pageid),
          author: "Wikimedia Commons",
          caption: `${caption} in Pakistan`,
          hashtags: [`#${inferCategory(topic)}`, "#pakistan", "#wikimediacommons"],
          imageUrl: image.thumburl || image.url,
          postUrl:
            page.fullurl || image.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
          publishedAt: new Date().toISOString(),
          locationText: "Pakistan",
          country: "Pakistan",
          region: null,
          city: null,
          latitude: null,
          longitude: null
        };
      });
  } catch (error) {
    return [];
  }
}

async function fetchWikimediaCommonsPosts({ limit = 24 }) {
  const limitPerTopic = Math.max(2, Math.ceil(limit / TOPICS.length));
  const batches = await Promise.all(TOPICS.map((topic) => fetchTopic(topic, limitPerTopic)));
  const allPosts = batches.flat();
  const deduped = [];
  const seen = new Set();

  for (const post of allPosts) {
    if (seen.has(post.sourcePostId)) {
      continue;
    }
    seen.add(post.sourcePostId);
    deduped.push(post);
    if (deduped.length >= limit) {
      break;
    }
  }

  return deduped;
}

module.exports = {
  fetchWikimediaCommonsPosts
};
