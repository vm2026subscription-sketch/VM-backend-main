import { redis,connectRedis } from "../config/redis.js";
export const otpRateLimiter = async (key, limit, window) => {
    const count = await redis.incr(key);

    if (count === 1) {
        await redis.expire(key, window);
    }

    if (count > limit) {
        const ttl = await redis.ttl(key);
        return {
            allowed: false,
            retryAfter: ttl
        };
    }

    return { allowed: true };
};
