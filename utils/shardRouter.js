const crypto = require('node:crypto');

const TOTAL_BUCKETS = 256;

const SHARD_NAMES = [
  'shard1',
  'shard2',
  'shard3',
  'shard4',
];

// Initially distribute 64 buckets to each shard.
const BUCKET_MAP = {};

for (let bucket = 0; bucket < TOTAL_BUCKETS; bucket++) {
  const shardIndex = Math.floor(bucket / 64);
  BUCKET_MAP[bucket] = SHARD_NAMES[shardIndex];
}

function getBucket(customerId) {
  if (typeof customerId !== 'string' || !customerId.trim()) {
    throw new TypeError('customerId must be a non-empty string');
  }

  const hash = crypto
    .createHash('sha256')
    .update(customerId)
    .digest();

  const hashNumber = hash.readUInt32BE(0);

  return hashNumber % TOTAL_BUCKETS;
}

function getShard(customerId) {
  const bucket = getBucket(customerId);
  const shard = BUCKET_MAP[bucket];

  if (!shard) {
    throw new Error(`No shard assigned to bucket ${bucket}`);
  }

  return shard;
}

function moveBucket(bucket, targetShard) {
  if (
    !Number.isInteger(bucket) ||
    bucket < 0 ||
    bucket >= TOTAL_BUCKETS
  ) {
    throw new RangeError('Invalid bucket number');
  }

  if (!SHARD_NAMES.includes(targetShard)) {
    throw new Error('Invalid target shard');
  }

  BUCKET_MAP[bucket] = targetShard;
}

module.exports = {
  TOTAL_BUCKETS,
  SHARD_NAMES,
  BUCKET_MAP,
  getBucket,
  getShard,
  moveBucket,
};