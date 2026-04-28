const STORAGE_KEY = "infrastructure-monitor:saved-posts";

function getStorage() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
}

export function loadSavedPosts() {
  const storage = getStorage();
  if (!storage) {
    return [];
  }

  try {
    const rawValue = storage.getItem(STORAGE_KEY);
    if (!rawValue) {
      return [];
    }

    const parsedValue = JSON.parse(rawValue);
    return Array.isArray(parsedValue) ? parsedValue : [];
  } catch {
    return [];
  }
}

export function persistSavedPosts(posts) {
  const storage = getStorage();
  if (!storage) {
    return posts;
  }

  storage.setItem(STORAGE_KEY, JSON.stringify(posts));
  return posts;
}

export function buildSavedPost(post, existingPost = {}) {
  const now = new Date().toISOString();

  return {
    id: post.id,
    source: post.source,
    sourcePostId: post.sourcePostId,
    author: post.author,
    caption: post.caption,
    imageUrl: post.imageUrl,
    postUrl: post.postUrl,
    country: post.country,
    region: post.region,
    city: post.city,
    infrastructureType: post.infrastructureType,
    infrastructureConfidence: post.infrastructureConfidence,
    detectionLabels: post.detectionLabels || [],
    publishedAt: post.publishedAt,
    note: existingPost.note || "",
    savedAt: existingPost.savedAt || now,
    updatedAt: now
  };
}

export function upsertSavedPost(savedPosts, post) {
  const nextPost = buildSavedPost(post, savedPosts.find((entry) => entry.id === post.id));
  const nextSavedPosts = savedPosts.some((entry) => entry.id === post.id)
    ? savedPosts.map((entry) => (entry.id === post.id ? nextPost : entry))
    : [nextPost, ...savedPosts];

  return persistSavedPosts(nextSavedPosts);
}

export function updateSavedPost(savedPosts, postId, updates) {
  const nextSavedPosts = savedPosts.map((entry) =>
    entry.id === postId
      ? {
          ...entry,
          ...updates,
          updatedAt: new Date().toISOString()
        }
      : entry
  );

  return persistSavedPosts(nextSavedPosts);
}

export function removeSavedPost(savedPosts, postId) {
  return persistSavedPosts(savedPosts.filter((entry) => entry.id !== postId));
}
