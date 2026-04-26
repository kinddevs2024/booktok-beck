const mongoose = require("mongoose");
const env = require("./env");
const logger = require("./logger");

async function connectDatabase() {
  await mongoose.connect(env.db.uri, {
    autoIndex: env.app.nodeEnv !== "production",
  });
  logger.info("MongoDB connected");
}

async function disconnectDatabase() {
  await mongoose.disconnect();
  logger.info("MongoDB disconnected");
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
