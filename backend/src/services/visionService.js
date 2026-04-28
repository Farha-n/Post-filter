const { analyzeWithGoogleVision } = require("../providers/vision/googleVisionProvider");
const { analyzeWithHeuristics } = require("../providers/vision/heuristicVisionProvider");

function mapGoogleLabelsToCategory(googleLabels) {
  const normalized = googleLabels.map((label) => label.name.toLowerCase());

  if (normalized.some((value) => value.includes("bridge"))) {
    return "bridge";
  }
  if (normalized.some((value) => value.includes("highway") || value.includes("road"))) {
    return "road";
  }
  if (normalized.some((value) => value.includes("rail") || value.includes("train"))) {
    return "railway";
  }
  if (normalized.some((value) => value.includes("dam") || value.includes("reservoir"))) {
    return "dam";
  }
  if (normalized.some((value) => value.includes("airport") || value.includes("runway"))) {
    return "airport";
  }

  return null;
}

async function analyzePost(post) {
  const heuristic = await analyzeWithHeuristics(post);

  try {
    const googleResult = await analyzeWithGoogleVision(post.imageUrl);

    if (!googleResult) {
      return {
        ...heuristic,
        provider: "heuristic"
      };
    }

    const derivedCategory = mapGoogleLabelsToCategory(googleResult.labels);
    const topGoogleScore = Math.max(...googleResult.labels.map((label) => label.score), 0);
    const labels = [
      ...heuristic.labels,
      ...googleResult.labels.map((label) => label.name),
      ...googleResult.landmarks.map((landmark) => landmark.name)
    ];

    return {
      category: derivedCategory || heuristic.category,
      confidence: Number(Math.max(heuristic.confidence, topGoogleScore).toFixed(2)),
      isInfrastructure: Boolean(derivedCategory || heuristic.isInfrastructure),
      labels: [...new Set(labels)],
      provider: "google-cloud-vision"
    };
  } catch (error) {
    return {
      ...heuristic,
      provider: "heuristic-fallback"
    };
  }
}

module.exports = {
  analyzePost
};

