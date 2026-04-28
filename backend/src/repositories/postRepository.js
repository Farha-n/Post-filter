const { getDatabase, persistDatabase } = require("../db/database");

function mapRow(statement) {
  const row = statement.getAsObject();
  return {
    id: row.id,
    source: row.source,
    sourcePostId: row.source_post_id,
    author: row.author,
    caption: row.caption,
    imageUrl: row.image_url,
    postUrl: row.post_url,
    country: row.country,
    region: row.region,
    city: row.city,
    latitude: row.latitude,
    longitude: row.longitude,
    rawLocationText: row.raw_location_text,
    infrastructureType: row.infrastructure_type,
    infrastructureConfidence: row.infrastructure_confidence,
    isInfrastructure: Boolean(row.is_infrastructure),
    pipelineStatus: row.pipeline_status,
    filterReasons: JSON.parse(row.filter_reasons || "[]"),
    targetCountry: row.target_country,
    detectionLabels: JSON.parse(row.detection_labels || "[]"),
    publishedAt: row.published_at,
    ingestedAt: row.ingested_at,
    metadata: JSON.parse(row.metadata_json || "{}")
  };
}

function readScalar(db, sql, params = []) {
  const statement = db.prepare(sql, params);
  const value = statement.step() ? statement.get()[0] : 0;
  statement.free();
  return value;
}

async function upsertPost(post) {
  const db = await getDatabase();
  const statement = db.prepare(`
    INSERT INTO posts (
      id, source, source_post_id, author, caption, image_url, post_url,
      country, region, city, latitude, longitude, raw_location_text,
      infrastructure_type, infrastructure_confidence, is_infrastructure, pipeline_status,
      filter_reasons, target_country,
      detection_labels, published_at, ingested_at, metadata_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(source, source_post_id) DO UPDATE SET
      author = excluded.author,
      caption = excluded.caption,
      image_url = excluded.image_url,
      post_url = excluded.post_url,
      country = excluded.country,
      region = excluded.region,
      city = excluded.city,
      latitude = excluded.latitude,
      longitude = excluded.longitude,
      raw_location_text = excluded.raw_location_text,
      infrastructure_type = excluded.infrastructure_type,
      infrastructure_confidence = excluded.infrastructure_confidence,
      is_infrastructure = excluded.is_infrastructure,
      pipeline_status = excluded.pipeline_status,
      filter_reasons = excluded.filter_reasons,
      target_country = excluded.target_country,
      detection_labels = excluded.detection_labels,
      published_at = excluded.published_at,
      ingested_at = excluded.ingested_at,
      metadata_json = excluded.metadata_json
  `);

  statement.run([
    post.id,
    post.source,
    post.sourcePostId,
    post.author,
    post.caption,
    post.imageUrl,
    post.postUrl,
    post.country,
    post.region,
    post.city,
    post.latitude,
    post.longitude,
    post.rawLocationText,
    post.infrastructureType,
    post.infrastructureConfidence,
    post.isInfrastructure ? 1 : 0,
    post.pipelineStatus,
    JSON.stringify(post.filterReasons || []),
    post.targetCountry,
    JSON.stringify(post.detectionLabels || []),
    post.publishedAt,
    post.ingestedAt,
    JSON.stringify(post.metadata || {})
  ]);

  statement.free();
  persistDatabase();
  return post;
}

async function listPosts(filters) {
  const db = await getDatabase();
  const clauses = [];
  const params = [];

  if (filters.country) {
    clauses.push("country = ?");
    params.push(filters.country);
  }

  if (filters.infrastructureType) {
    clauses.push("infrastructure_type = ?");
    params.push(filters.infrastructureType);
  }

  if (filters.source) {
    clauses.push("source = ?");
    params.push(filters.source);
  }

  if (filters.onlyInfrastructure) {
    clauses.push("is_infrastructure = 1");
  }

  if (filters.pipelineStatus && filters.pipelineStatus !== "all") {
    clauses.push("pipeline_status = ?");
    params.push(filters.pipelineStatus);
  }

  if (filters.query) {
    clauses.push("(caption LIKE ? OR city LIKE ? OR region LIKE ?)");
    const like = `%${filters.query}%`;
    params.push(like, like, like);
  }

  const page = Number(filters.page || 1);
  const pageSize = Number(filters.pageSize || 12);
  const offset = (page - 1) * pageSize;
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const total = readScalar(db, `SELECT COUNT(*) FROM posts ${where}`, params);

  const sql = `
    SELECT * FROM posts
    ${where}
    ORDER BY published_at DESC, ingested_at DESC
    LIMIT ${pageSize} OFFSET ${offset}
  `;

  const statement = db.prepare(sql, params);
  const items = [];

  while (statement.step()) {
    items.push(mapRow(statement));
  }

  statement.free();

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize) || 1
    }
  };
}

async function getPostById(id) {
  const db = await getDatabase();
  const statement = db.prepare("SELECT * FROM posts WHERE id = ?", [id]);

  if (!statement.step()) {
    statement.free();
    return null;
  }

  const post = mapRow(statement);
  statement.free();
  return post;
}

async function getStats(country) {
  const db = await getDatabase();
  const where = country ? "WHERE country = ?" : "";
  const params = country ? [country] : [];

  const totalsStatement = db.prepare(
    `SELECT
      COUNT(*) as totalPosts,
      SUM(CASE WHEN is_infrastructure = 1 THEN 1 ELSE 0 END) as infrastructurePosts,
      AVG(infrastructure_confidence) as avgConfidence
    FROM posts ${where}`,
    params
  );
  const totalsRow = totalsStatement.step() ? totalsStatement.getAsObject() : {};
  totalsStatement.free();

  const categoriesStatement = db.prepare(
    `SELECT infrastructure_type, COUNT(*) as count
     FROM posts ${where}
     GROUP BY infrastructure_type
     ORDER BY count DESC`,
    params
  );
  const byCategory = [];

  while (categoriesStatement.step()) {
    const row = categoriesStatement.getAsObject();
    byCategory.push({
      infrastructureType: row.infrastructure_type,
      count: row.count
    });
  }

  categoriesStatement.free();

  return {
    totals: {
      totalPosts: totalsRow.totalPosts || 0,
      infrastructurePosts: totalsRow.infrastructurePosts || 0,
      avgConfidence: Number((totalsRow.avgConfidence || 0).toFixed(2))
    },
    byCategory
  };
}

async function getPipelineSummary(targetCountry) {
  const db = await getDatabase();
  const where = targetCountry ? "WHERE target_country = ?" : "";
  const params = targetCountry ? [targetCountry] : [];

  const statusStatement = db.prepare(
    `SELECT pipeline_status, COUNT(*) as count
     FROM posts ${where}
     GROUP BY pipeline_status
     ORDER BY count DESC`,
    params
  );

  const byStatus = [];
  while (statusStatement.step()) {
    const row = statusStatement.getAsObject();
    byStatus.push({
      pipelineStatus: row.pipeline_status,
      count: row.count
    });
  }
  statusStatement.free();

  const sourceStatement = db.prepare(
    `SELECT source, COUNT(*) as count
     FROM posts ${where}
     GROUP BY source
     ORDER BY count DESC`,
    params
  );

  const bySource = [];
  while (sourceStatement.step()) {
    const row = sourceStatement.getAsObject();
    bySource.push({
      source: row.source,
      count: row.count
    });
  }
  sourceStatement.free();

  return {
    targetCountry,
    byStatus,
    bySource
  };
}

async function clearPosts() {
  const db = await getDatabase();
  db.exec("DELETE FROM posts");
  persistDatabase();
}

module.exports = {
  clearPosts,
  upsertPost,
  listPosts,
  getPostById,
  getStats,
  getPipelineSummary
};
