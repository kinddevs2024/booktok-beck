const bcrypt = require("bcrypt");
const env = require("../config/env");

function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, env.security.bcryptRounds);
}

function comparePassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

module.exports = {
  hashPassword,
  comparePassword,
};
