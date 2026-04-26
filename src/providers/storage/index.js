const env = require("../../config/env");

function provider() {
  if (env.storage.provider === "s3") {
    return require("./s3StorageProvider");
  }
  return require("./localStorageProvider");
}

module.exports = provider();
