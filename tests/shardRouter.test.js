
const test = require('node:test');
const assert = require('node:assert/strict');

const {
  TOTAL_BUCKETS,
  getBucket,
  getShard,
  moveBucket,
} = require('../utils/shardRouter');

test('should return a valid bucket between 0 and 255', () => {
  const bucket = getBucket('customer-001');

  assert.ok(bucket >= 0);
  assert.ok(bucket < TOTAL_BUCKETS);
});

test('should consistently assign the same customer to the same bucket', () => {
  const firstResult = getBucket('customer-001');
  const secondResult = getBucket('customer-001');

  assert.equal(firstResult, secondResult);
});

test('should consistently assign the same customer to the same shard', () => {
  const firstResult = getShard('customer-001');
  const secondResult = getShard('customer-001');

  assert.equal(firstResult, secondResult);
});

test('should distribute customers across valid shards', () => {
  const validShards = ['shard1', 'shard2', 'shard3', 'shard4'];

  for (let i = 1; i <= 1000; i++) {
    const shard = getShard(`customer-${i}`);

    assert.ok(validShards.includes(shard));
  }
});

test('should reject invalid customer IDs', () => {
  assert.throws(() => getBucket(''), TypeError);
  assert.throws(() => getBucket(null), TypeError);
  assert.throws(() => getBucket(123), TypeError);
});

test('should move a bucket to another shard', () => {
  const customerId = 'customer-001';
  const bucket = getBucket(customerId);
  const originalShard = getShard(customerId);

  try {
    const targetShard = 'shard4';

    moveBucket(bucket, targetShard);

    assert.equal(getBucket(customerId), bucket);
    assert.equal(getShard(customerId), targetShard);
  } finally {
    moveBucket(bucket, originalShard);
  }
});

test('should reject invalid bucket numbers', () => {
  assert.throws(() => moveBucket(-1, 'shard1'), RangeError);
  assert.throws(() => moveBucket(256, 'shard1'), RangeError);
  assert.throws(() => moveBucket(1.5, 'shard1'), RangeError);
});

test('should reject invalid target shard names', () => {
  assert.throws(() => moveBucket(165, 'shard5'), Error);
  assert.throws(() => moveBucket(165, 'unknown'), Error);
});
