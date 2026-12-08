const redisConnection = require("../config/redis");

async function get(key) {
  const cachedData = await redisConnection.get(key);

  if (!cachedData) {
    return null;
  }

  return JSON.parse(cachedData);
}

async function set(key, value, expiration = 60) {
  await redisConnection.set(key, JSON.stringify(value), "EX", expiration);
}

async function del(key) {
  await redisConnection.del(key);
}

async function invalidateByPattern(pattern) {
  const keys = await redisConnection.keys(pattern);

  if (keys.length > 0) {
    await redisConnection.del(...keys);
  }
}

module.exports = {
  get,
  set,
  del,
  invalidateByPattern,
};
