const http = require("http");
const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");
const { connectDatabase, disconnectDatabase } = require("./config/database");
const redisConnection = require("./config/redis");

let server;

async function start() {
  await connectDatabase();
  await redisConnection.connect();

  server = http.createServer(app);

  server.listen(env.app.port, () => {
    logger.info(`API listening on port ${env.app.port}`);
  });
}

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down gracefully`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await redisConnection.quit();
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

start().catch((error) => {
  logger.error("Failed to start server", { message: error.message, stack: error.stack });
  process.exit(1);
});
