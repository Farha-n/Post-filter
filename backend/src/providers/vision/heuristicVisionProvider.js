const Jimp = require("jimp");

const keywordGroups = {
  road: ["road", "street", "bypass", "expressway", "lane", "asphalt"],
  bridge: ["bridge", "flyover", "overpass", "viaduct"],
  highway: ["highway", "motorway", "freeway", "interchange"],
  railway: ["rail", "railway", "train", "station", "corridor"],
  dam: ["dam", "reservoir", "spillway", "hydropower"],
  port: ["port", "harbor", "harbour", "container terminal"],
  airport: ["airport", "runway", "terminal", "airfield"]
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasKeywordMatch(text, keyword) {
  const pattern = keyword.includes(" ")
    ? new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}([^a-z0-9]|$)`, "i")
    : new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "i");

  return pattern.test(text);
}

function analyzeTextSignals(text) {
  const normalized = (text || "").toLowerCase();
  const categoryScores = {};
  const labels = [];

  Object.entries(keywordGroups).forEach(([category, keywords]) => {
    let score = 0;
    keywords.forEach((keyword) => {
      if (hasKeywordMatch(normalized, keyword)) {
        score += 0.22;
        labels.push(keyword);
      }
    });
    categoryScores[category] = Number(score.toFixed(2));
  });

  return { categoryScores, labels };
}

async function analyzeImageSignals(imageUrl) {
  if (!imageUrl) {
    return { grayRatio: 0, edgeDensity: 0, labels: [] };
  }

  try {
    const image = await Jimp.read(imageUrl);
    image.resize(96, Jimp.AUTO).grayscale();

    let grayPixels = 0;
    let edgeHits = 0;
    const width = image.bitmap.width;
    const height = image.bitmap.height;
    const total = width * height;

    for (let y = 0; y < height - 1; y += 1) {
      for (let x = 0; x < width - 1; x += 1) {
        const current = Jimp.intToRGBA(image.getPixelColor(x, y)).r;
        const right = Jimp.intToRGBA(image.getPixelColor(x + 1, y)).r;
        const down = Jimp.intToRGBA(image.getPixelColor(x, y + 1)).r;

        if (current > 85 && current < 190) {
          grayPixels += 1;
        }

        const horizontalDiff = Math.abs(current - right);
        const verticalDiff = Math.abs(current - down);

        if (horizontalDiff > 18 || verticalDiff > 18) {
          edgeHits += 1;
        }
      }
    }

    const grayRatio = grayPixels / total;
    const edgeDensity = edgeHits / total;
    const labels = [];

    if (grayRatio > 0.35) {
      labels.push("gray-surface");
    }
    if (edgeDensity > 0.42) {
      labels.push("structured-edges");
    }

    return {
      grayRatio: Number(grayRatio.toFixed(3)),
      edgeDensity: Number(edgeDensity.toFixed(3)),
      labels
    };
  } catch (error) {
    return {
      grayRatio: 0,
      edgeDensity: 0,
      labels: ["image-unavailable"]
    };
  }
}

function combineScores(textScores, imageSignals) {
  const combined = { ...textScores };

  if (imageSignals.grayRatio > 0.35) {
    combined.road = (combined.road || 0) + 0.2;
    combined.highway = (combined.highway || 0) + 0.18;
  }

  if (imageSignals.edgeDensity > 0.42) {
    combined.bridge = (combined.bridge || 0) + 0.1;
    combined.railway = (combined.railway || 0) + 0.08;
  }

  return combined;
}

function pickTopCategory(scores) {
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [topCategory, topScore] = sorted[0] || ["unknown", 0];

  return {
    category: topCategory,
    confidence: Number(Math.min(topScore, 0.99).toFixed(2)),
    isInfrastructure: topScore >= 0.2
  };
}

async function analyzeWithHeuristics(post) {
  const text = [post.caption, post.locationText, (post.hashtags || []).join(" ")].filter(Boolean).join(" ");
  const textSignals = analyzeTextSignals(text);
  const imageSignals = await analyzeImageSignals(post.imageUrl);
  const scores = combineScores(textSignals.categoryScores, imageSignals);
  const top = pickTopCategory(scores);

  return {
    ...top,
    labels: [...new Set([...textSignals.labels, ...imageSignals.labels])]
  };
}

module.exports = {
  analyzeWithHeuristics
};
