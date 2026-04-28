const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");
const env = require("../config/env");

let sql;
let db;

const schema = `
  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    source_post_id TEXT NOT NULL,
    author TEXT,
    caption TEXT,
    image_url TEXT,
    post_url TEXT,
    country TEXT,
    region TEXT,
    city TEXT,
    latitude REAL,
    longitude REAL,
    raw_location_text TEXT,
    infrastructure_type TEXT,
    infrastructure_confidence REAL DEFAULT 0,
    is_infrastructure INTEGER DEFAULT 0,
    pipeline_status TEXT DEFAULT 'filtered_out',
    filter_reasons TEXT,
    target_country TEXT,
    detection_labels TEXT,
    published_at TEXT,
    ingested_at TEXT,
    metadata_json TEXT
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_source_identity
    ON posts(source, source_post_id);

  CREATE INDEX IF NOT EXISTS idx_posts_country_type
    ON posts(country, infrastructure_type);
`;

async function getDatabase() {
  if (db) {
    return db;
  }

  sql = await initSqlJs({
    locateFile: (file) => require.resolve(`sql.js/dist/${file}`)
  });

  const storageDir = path.dirname(env.dbFile);
  fs.mkdirSync(storageDir, { recursive: true });

  if (fs.existsSync(env.dbFile)) {
    const fileBuffer = fs.readFileSync(env.dbFile);
    db = new sql.Database(fileBuffer);
  } else {
    db = new sql.Database();
  }

  db.exec(schema);
  ensureColumns();
  persistDatabase();
  return db;
}

function ensureColumns() {
  const existingColumns = db.exec("PRAGMA table_info(posts)");
  const names = new Set((existingColumns[0]?.values || []).map((row) => row[1]));

  const missing = [
    ["pipeline_status", "TEXT DEFAULT 'filtered_out'"],
    ["filter_reasons", "TEXT"],
    ["target_country", "TEXT"]
  ].filter(([name]) => !names.has(name));

  missing.forEach(([name, definition]) => {
    db.exec(`ALTER TABLE posts ADD COLUMN ${name} ${definition}`);
  });
}

function persistDatabase() {
  if (!db) {
    return;
  }

  const data = db.export();
  fs.writeFileSync(env.dbFile, Buffer.from(data));
}

module.exports = {
  getDatabase,
  persistDatabase
};
