import redis from 'redis';

let redisClient = null;
let isRedisConnected = false;

try {
  redisClient = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  });

  redisClient.on('error', (err) => {
    console.warn('Redis Client Error (will use DB instead):', err.message);
    isRedisConnected = false;
  });

  redisClient.on('connect', () => {
    console.log('Redis Client Connected');
    isRedisConnected = true;
  });

  (async () => {
    try {
      await redisClient.connect();
    } catch (error) {
      console.warn('Failed to connect to Redis (will use DB instead):', error.message);
      isRedisConnected = false;
    }
  })();
} catch (error) {
  console.warn('Redis not available (will use DB instead)');
}

export const getRedisClient = () => ({
  isAvailable: isRedisConnected && redisClient,
  client: redisClient,
  async get(key) {
    if (!isRedisConnected) return null;
    try {
      return await redisClient.get(key);
    } catch (e) {
      return null;
    }
  },
  async setEx(key, seconds, value) {
    if (!isRedisConnected) return;
    try {
      await redisClient.setEx(key, seconds, value);
    } catch (e) {
      // Ignore cache errors
    }
  }
});

export default redisClient;
