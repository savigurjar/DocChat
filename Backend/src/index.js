require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

// DB & Redis
const main = require("./config/db");
const redisClient = require("./config/redis");

// Routers
const authRouter = require("./routes/userAuth");
const documentRouter = require("./routes/documentRoute");
const chatRouter = require("./routes/chatRoute");
const jobMatchRouter = require("./routes/jobMatchRoute");
const quizRouter = require("./routes/quizRoute");



// CORS
const allowedOrigins = [process.env.FRONTEND_URL || "http://localhost:5173"];

// The API runs behind a proxy in production, so trust one hop to see the real client IP.
app.set("trust proxy", 1);

app.use(helmet());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // Postman / server-to-server
    if (allowedOrigins.includes(origin)) return callback(null, true);

    console.warn(`CORS blocked origin: ${origin}`);
    return callback(null, false);
  },
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (req, res) => {
  res.json({ activeStatus: true, error: false });
});

// Rate limits (per client IP)
const limiter = (windowMs, limit, message, extra = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: true, message },
    ...extra,
  });

const loginLimiter = limiter(15 * 60 * 1000, 20, "Too many attempts, please try again in 15 minutes.", {
  skipSuccessfulRequests: true,
});
const registerLimiter = limiter(60 * 60 * 1000, 30, "Too many sign-ups from this address, please try again later.");
const uploadLimiter = limiter(60 * 60 * 1000, 20, "Too many uploads, please try again later.");
const chatLimiter = limiter(60 * 1000, 20, "Too many questions, please slow down.");
const jobMatchLimiter = limiter(60 * 1000, 5, "Too many comparisons, please wait a minute.");
const quizLimiter = limiter(60 * 1000, 5, "Too many quizzes, please wait a minute.");

app.use("/user/login", loginLimiter);
app.use("/user/register", registerLimiter);
app.use("/document/upload", uploadLimiter);
app.use("/chat", chatLimiter);
app.use("/job-match", jobMatchLimiter);
app.use("/job-match", jobMatchRouter);
app.use("/quiz", quizLimiter);
app.use("/quiz", quizRouter);


app.use("/user", authRouter);
app.use("/document", documentRouter);
app.use("/chat", chatRouter);

// 404 fallback (JSON)
app.use((req, res) => {
  res.status(404).json({
    error: true,
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    const message = err.code === "LIMIT_FILE_SIZE" ? "File is too large (max 10 MB)" : err.message;
    return res.status(400).json({ error: true, message });
  }

  console.error("Server error:", err.stack);
  res.status(err.status || 500).json({
    error: true,
    message: process.env.NODE_ENV === "production" && !err.status ? "Internal server error" : err.message,
  });
});

// Init DB + Redis + start
const initializeConnection = async () => {
  try {
    await main();
    console.log("MongoDB connected");

    try {
      await redisClient.connect();
      console.log("Redis connected");
    } catch (redisError) {
      console.error("Redis connection failed:", redisError.message);
    }

    app.listen(process.env.PORT || 3000, () => {
      console.log("Server listening on port", process.env.PORT || 3000);
    });
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }
};

initializeConnection();
