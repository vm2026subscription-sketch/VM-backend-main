import { createClient } from 'redis';
export const redis = createClient({
    socket: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
    }
});

redis.on('connect', () => {
    console.log("Redis Connected");
});

redis.on('error', (err) => {
    console.log("Redis Error: ", err);
});

// Ensure Redis client is connected
export const connectRedis = async () => {
    if (!redis.isOpen) {
        await redis.connect();
    }
};
