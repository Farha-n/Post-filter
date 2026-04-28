const { z } = require("zod");

const ingestSchema = z.object({
  sources: z.array(z.string()).optional(),
  limit: z.number().int().positive().max(100).optional(),
  country: z.string().optional(),
  minConfidence: z.number().min(0).max(1).optional(),
  reset: z.boolean().optional()
});

const listPostsSchema = z.object({
  country: z.string().optional(),
  infrastructureType: z.string().optional(),
  source: z.string().optional(),
  pipelineStatus: z.enum(["filtered_in", "filtered_out", "all"]).optional(),
  q: z.string().optional(),
  onlyInfrastructure: z
    .union([z.string(), z.boolean()])
    .transform((value) => String(value) !== "false")
    .optional(),
  page: z.string().optional(),
  pageSize: z.string().optional()
});

module.exports = {
  ingestSchema,
  listPostsSchema
};
