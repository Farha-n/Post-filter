const { ingestPosts } = require("../src/services/ingestionService");

async function main() {
  const result = await ingestPosts({
    sources: ["seed", "mock-expanded", "flickr-public", "wikimedia-commons"],
    country: process.argv[2] || "Pakistan",
    limit: Number(process.argv[3] || 40),
    minConfidence: Number(process.argv[4] || 0.2),
    reset: true
  });

  console.log(JSON.stringify(result.summary, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
