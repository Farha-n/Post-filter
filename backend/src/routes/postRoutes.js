const express = require("express");
const { ingestSchema, listPostsSchema } = require("../validators/postValidators");
const { ingestPosts } = require("../services/ingestionService");
const { getPipelineSummary, getPostById, getStats, listPosts } = require("../repositories/postRepository");
const env = require("../config/env");

const router = express.Router();

router.post("/ingest", async (req, res, next) => {
  try {
    const payload = ingestSchema.parse(req.body || {});
    const result = await ingestPosts({
      sources: payload.sources || ["seed", "mock-expanded", "flickr-public", "wikimedia-commons"],
      limit: payload.limit,
      country: payload.country || env.defaultCountry,
      minConfidence: payload.minConfidence ?? 0.2,
      reset: payload.reset ?? false
    });

    res.status(202).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
});

router.get("/posts", async (req, res, next) => {
  try {
    const query = listPostsSchema.parse(req.query);
    const result = await listPosts({
      country: query.country || env.defaultCountry,
      infrastructureType: query.infrastructureType,
      source: query.source,
      pipelineStatus: query.pipelineStatus || "filtered_in",
      query: query.q,
      onlyInfrastructure: query.onlyInfrastructure ?? true,
      page: query.page ? Number(query.page) : 1,
      pageSize: query.pageSize ? Number(query.pageSize) : 12
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/posts/:id", async (req, res, next) => {
  try {
    const post = await getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.json(post);
  } catch (error) {
    return next(error);
  }
});

router.get("/stats", async (req, res, next) => {
  try {
    const country = req.query.country || env.defaultCountry;
    const stats = await getStats(country);
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

router.get("/pipeline/report", async (req, res, next) => {
  try {
    const country = req.query.country || env.defaultCountry;
    const report = await getPipelineSummary(country);
    res.json(report);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
