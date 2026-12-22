const { createClient } = require("redis");

// Host, port and password all come from REDIS_URL (redis://default:<pass>@host:port)
const redisClient = createClient({ url: process.env.REDIS_URL });

redisClient.on("error", (err) => console.log("Redis Client Error", err.message));

module.exports = redisClient;
