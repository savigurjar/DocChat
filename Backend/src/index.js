require("dotenv").config();
const path = require("path");
const fs = require("fs");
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

// Everything the API offers lives under /api, so it never collides with the page addresses
// of the frontend (/chat, /quiz, /job-match ...)
const api = express.Router();

// Health check
api.get("/", (req, res) => {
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

api.use("/user/login", loginLimiter);
api.use("/user/register", registerLimiter);
api.use("/document/upload", uploadLimiter);
api.use("/chat", chatLimiter);
api.use("/job-match", jobMatchLimiter);
api.use("/job-match", jobMatchRouter);
api.use("/quiz", quizLimiter);
api.use("/quiz", quizRouter);

api.use("/user", authRouter);
api.use("/document", documentRouter);
api.use("/chat", chatRouter);

// Unknown API route (JSON)
api.use((req, res) => {
  res.status(404).json({
    error: true,
    message: `Route ${req.method} ${req.path} not found`,
  });
});

app.use("/api", api);

// Frontend: when the app has been built (frontend/dist), this server also serves the pages.
// Same address for pages and API means the login cookie is first-party and works in every browser.
const distPath = path.join(__dirname, "../../frontend/dist");

if (fs.existsSync(path.join(distPath, "index.html"))) {
  // Built files have a hash in their name, so browsers may keep them for a long time
  app.use("/assets", express.static(path.join(distPath, "assets"), { immutable: true, maxAge: "1y" }));
  app.use(express.static(distPath, { index: false }));

  // Any other page address (/chat, /quiz, a refresh on /job-match ...) gets the app, which then shows the right page.
  // A missing file (an old /assets/....js from before a redeploy) must stay a real 404, not turn into a page.
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/assets/") || path.extname(req.path)) return next();
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(distPath, "index.html"));
  });
}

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
