const IORedis = require("ioredis");
const env = require("./env");

const redisConnection = new IORedis(env.redis.url, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  lazyConnect: true,
});

module.exports = redisConnection;
