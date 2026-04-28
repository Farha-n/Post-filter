const crypto = require("crypto");

function createPostId(source, sourcePostId) {
  return crypto
    .createHash("sha256")
    .update(`${source}:${sourcePostId}`)
    .digest("hex")
    .slice(0, 24);
}

module.exports = {
  createPostId
};

