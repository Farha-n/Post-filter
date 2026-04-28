const axios = require("axios");
const env = require("../../config/env");

async function analyzeWithGoogleVision(imageUrl) {
  if (!env.googleCloudVisionApiKey || !imageUrl) {
    return null;
  }

  const endpoint = `https://vision.googleapis.com/v1/images:annotate?key=${env.googleCloudVisionApiKey}`;
  const payload = {
    requests: [
      {
        image: {
          source: {
            imageUri: imageUrl
          }
        },
        features: [
          { type: "LABEL_DETECTION", maxResults: 10 },
          { type: "LANDMARK_DETECTION", maxResults: 5 }
        ]
      }
    ]
  };

  const response = await axios.post(endpoint, payload, { timeout: 20000 });
  const result = response.data.responses?.[0];

  if (!result) {
    return null;
  }

  return {
    labels: (result.labelAnnotations || []).map((label) => ({
      name: label.description,
      score: label.score
    })),
    landmarks: (result.landmarkAnnotations || []).map((landmark) => ({
      name: landmark.description,
      score: landmark.score
    }))
  };
}

module.exports = {
  analyzeWithGoogleVision
};

