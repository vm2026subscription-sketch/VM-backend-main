import './env.js'; // Load environment variables first
import { createClient } from 'redis';

console.log('🔍 Redis Config Debug:');
console.log('  REDIS_HOST:', process.env.REDIS_HOST);
console.log('  REDIS_PORT:', process.env.REDIS_PORT);
console.log('  REDIS_USERNAME:', process.env.REDIS_USERNAME);
console.log('  REDIS_PASSWORD:', process.env.REDIS_PASSWORD ? '***' : 'undefined');

export const redis = createClient({
    socket: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT
    },
    username: process.env.REDIS_USERNAME,
    password: process.env.REDIS_PASSWORD
});

redis.on('connect', () => {
    console.log("✅ Redis Connected!");
});

redis.on('error', (err) => {
    console.log("❌ Redis Error: ", err.message);
});

// Ensure Redis client is connected
export const connectRedis = async () => {
    if (!redis.isOpen) {
        await redis.connect();
    }
};
