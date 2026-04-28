function buildFilterDecision(post, options = {}) {
  const targetCountry = options.country || null;
  const minConfidence = typeof options.minConfidence === "number" ? options.minConfidence : 0.2;
  const reasons = [];

  if (!post.isInfrastructure) {
    reasons.push("not_infrastructure");
  }

  if ((post.infrastructureConfidence || 0) < minConfidence) {
    reasons.push("low_confidence");
  }

  if (targetCountry && post.country !== targetCountry) {
    reasons.push("outside_target_country");
  }

  return {
    targetCountry,
    minConfidence,
    reasons,
    status: reasons.length === 0 ? "filtered_in" : "filtered_out",
    included: reasons.length === 0
  };
}

module.exports = {
  buildFilterDecision
};

