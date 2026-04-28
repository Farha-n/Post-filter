const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const rootDir = path.resolve(__dirname, "..", "..");

module.exports = {
  rootDir,
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  dbFile: path.resolve(rootDir, process.env.DB_FILE || "./storage/infrastructure-posts.sqlite"),
  defaultCountry: process.env.DEFAULT_COUNTRY || "Pakistan",
  enableFlickrProvider: String(process.env.ENABLE_FLICKR_PROVIDER || "true").toLowerCase() === "true",
  enableWikimediaProvider: String(process.env.ENABLE_WIKIMEDIA_PROVIDER || "true").toLowerCase() === "true",
  googleCloudVisionApiKey: process.env.GOOGLE_CLOUD_VISION_API_KEY || ""
};
