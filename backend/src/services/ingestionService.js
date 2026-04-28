const env = require("../config/env");
const { createPostId } = require("../utils/id");
const { normalizeLocation } = require("../utils/location");
const { analyzePost } = require("./visionService");
const { buildFilterDecision } = require("./filterService");
const { fetchSeedPosts } = require("../providers/source/seedProvider");
const { fetchMockExpandedPosts } = require("../providers/source/mockProvider");
const { fetchFlickrPublicPosts } = require("../providers/source/flickrProvider");
const { fetchWikimediaCommonsPosts } = require("../providers/source/wikimediaCommonsProvider");
const { clearPosts, upsertPost } = require("../repositories/postRepository");

const sourceHandlers = {
  seed: fetchSeedPosts,
  "mock-expanded": fetchMockExpandedPosts,
  "flickr-public": fetchFlickrPublicPosts,
  "wikimedia-commons": fetchWikimediaCommonsPosts
};

async function fetchPostsForSource(source, options) {
  const handler = sourceHandlers[source];
  if (!handler) {
    throw new Error(`Unsupported source: ${source}`);
  }

  if (source === "flickr-public" && !env.enableFlickrProvider) {
    return [];
  }

  if (source === "wikimedia-commons" && !env.enableWikimediaProvider) {
    return [];
  }

  return handler(options);
}

async function ingestPosts({
  sources = ["seed", "mock-expanded", "flickr-public", "wikimedia-commons"],
  limit,
  country = env.defaultCountry,
  minConfidence = 0.2,
  reset = false
}) {
  if (reset) {
    await clearPosts();
  }

  const allPosts = [];
  const filteredPosts = [];
  const rejectedPosts = [];

  for (const source of sources) {
    const rawPosts = await fetchPostsForSource(source, { limit });

    for (const rawPost of rawPosts) {
      const location = normalizeLocation(rawPost);
      const detection = await analyzePost(rawPost);
      const decision = buildFilterDecision(
        {
          country: location.country,
          isInfrastructure: detection.isInfrastructure,
          infrastructureConfidence: detection.confidence
        },
        { country, minConfidence }
      );

      const processedPost = {
        id: createPostId(rawPost.source, rawPost.sourcePostId),
        source: rawPost.source,
        sourcePostId: rawPost.sourcePostId,
        author: rawPost.author,
        caption: rawPost.caption,
        imageUrl: rawPost.imageUrl,
        postUrl: rawPost.postUrl,
        country: location.country,
        region: location.region,
        city: location.city,
        latitude: rawPost.latitude ?? null,
        longitude: rawPost.longitude ?? null,
        rawLocationText: location.rawLocationText,
        infrastructureType: detection.category,
        infrastructureConfidence: detection.confidence,
        isInfrastructure: detection.isInfrastructure,
        pipelineStatus: decision.status,
        filterReasons: decision.reasons,
        targetCountry: country || null,
        detectionLabels: detection.labels,
        publishedAt: rawPost.publishedAt,
        ingestedAt: new Date().toISOString(),
        metadata: {
          hashtags: rawPost.hashtags || [],
          analysisProvider: detection.provider,
          sourceLocation: rawPost.locationText || null
        }
      };

      await upsertPost(processedPost);
      allPosts.push(processedPost);

      if (decision.included) {
        filteredPosts.push(processedPost);
      } else {
        rejectedPosts.push(processedPost);
      }
    }
  }

  return {
    count: filteredPosts.length,
    items: filteredPosts,
    rejectedCount: rejectedPosts.length,
    totalProcessed: allPosts.length,
    summary: {
      totalProcessed: allPosts.length,
      filteredIn: filteredPosts.length,
      filteredOut: rejectedPosts.length,
      bySource: sources.map((source) => ({
        source,
        count: allPosts.filter((item) => item.source === source).length
      }))
    }
  };
}

module.exports = {
  ingestPosts
};
