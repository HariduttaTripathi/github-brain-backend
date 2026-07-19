import { Redis } from "ioredis";

const redisHost = process.env.REDIS_HOST || "127.0.0.1";
const redisPort = Number(process.env.REDIS_PORT || 6379);
const redisEnabled = process.env.REDIS_ENABLED !== "false";

let redisConnection = null;
let redisAvailable = false;

const createRedisClient = () =>
  new Redis({
    host: redisHost,
    port: redisPort,
    lazyConnect: true,
    enableOfflineQueue: false,
    maxRetriesPerRequest: null,
    connectTimeout: 2000,
    retryStrategy() {
      return null;
    },
  });

export const initializeRedis = async () => {
  console.log(`Redis config -> enabled=${redisEnabled}, host=${redisHost}, port=${redisPort}`);

  if (!redisEnabled) {
    console.log("Redis is disabled via REDIS_ENABLED=false. Queue processing will remain disabled.");
    return false;
  }

  const client = createRedisClient();

  client.on("connect", () => {
    console.log(`Redis connected ✅ (${redisHost}:${redisPort})`);
  });

  client.on("error", (error) => {
    if (error && error.code === "ECONNREFUSED") {
      console.warn(`Redis connection refused at ${redisHost}:${redisPort}. Queue processing is disabled until Redis is available.`);
    } else {
      console.error("Redis error:", error?.message || error);
    }
  });

  try {
    await client.connect();
    redisConnection = client;
    redisAvailable = true;
    return true;
  } catch (error) {
    redisConnection = null;
    redisAvailable = false;
    try {
      await client.disconnect();
    } catch {
      // ignore disconnect cleanup errors
    }
    return false;
  }
};

export { redisConnection, redisEnabled, redisHost, redisPort, redisAvailable };