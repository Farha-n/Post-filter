const fs = require("fs");
const path = require("path");

async function fetchMockExpandedPosts({ limit }) {
  const filePath = path.resolve(__dirname, "..", "..", "..", "data", "mock-posts.json");
  const raw = fs.readFileSync(filePath, "utf8");
  const posts = JSON.parse(raw);
  return typeof limit === "number" ? posts.slice(0, limit) : posts;
}

module.exports = {
  fetchMockExpandedPosts
};

