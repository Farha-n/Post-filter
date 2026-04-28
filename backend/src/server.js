const app = require("./app");
const env = require("./config/env");
const { getDatabase } = require("./db/database");

async function start() {
  await getDatabase();

  app.listen(env.port, () => {
    console.log(`Backend listening on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start backend", error);
  process.exit(1);
});

