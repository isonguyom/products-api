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
  let cursor = "0";

  do {
    const [nextCursor, keys] = await redisConnection.scan(
      cursor,
      "MATCH",
      pattern,
      "COUNT",
      100,
    );

    cursor = nextCursor;

    if (keys.length > 0) {
      await redisConnection.del(...keys);
    }
  } while (cursor !== "0");
}

module.exports = {
  get,
  set,
  del,
  invalidateByPattern,
};
