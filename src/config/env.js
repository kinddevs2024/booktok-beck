const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

function readEnv(name, fallback = undefined) {
  const value = process.env[name];
  if (value === undefined || value === "") {
    return fallback;
  }
  return value;
}

function readRequired(name) {
  const value = readEnv(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const isProduction = readEnv("NODE_ENV", "development") === "production";

const env = {
  app: {
    nodeEnv: readEnv("NODE_ENV", "development"),
    isProduction,
    port: Number(readEnv("PORT", 4000)),
    apiBasePath: readEnv("API_BASE_PATH", "/api/v1"),
    frontendUrl: readEnv("FRONTEND_URL", "http://localhost:5173"),
    mobileScheme: readEnv("MOBILE_SCHEME", "audiora://"),
    appName: readEnv("APP_NAME", "Audiora"),
  },
  db: {
    uri: readRequired("MONGODB_URI"),
  },
  auth: {
    accessSecret: readRequired("JWT_ACCESS_SECRET"),
    refreshSecret: readRequired("JWT_REFRESH_SECRET"),
    accessExpiresIn: readEnv("JWT_ACCESS_EXPIRES_IN", "15m"),
    refreshExpiresIn: readEnv("JWT_REFRESH_EXPIRES_IN", "30d"),
    issuer: readEnv("JWT_ISSUER", "audiora-api"),
  },
  redis: {
    url: readRequired("REDIS_URL"),
  },
  stripe: {
    secretKey: readEnv("STRIPE_SECRET_KEY", ""),
    webhookSecret: readEnv("STRIPE_WEBHOOK_SECRET", ""),
    premiumPriceId: readEnv("STRIPE_PREMIUM_PRICE_ID", ""),
  },
  storage: {
    provider: readEnv("STORAGE_PROVIDER", "local"),
    s3Region: readEnv("S3_REGION", ""),
    s3Bucket: readEnv("S3_BUCKET", ""),
    s3AccessKeyId: readEnv("S3_ACCESS_KEY_ID", ""),
    s3SecretAccessKey: readEnv("S3_SECRET_ACCESS_KEY", ""),
    localUploadDir: readEnv("LOCAL_UPLOAD_DIR", "tmp/uploads"),
    localAudioDir: readEnv("LOCAL_AUDIO_DIR", "tmp/audio"),
  },
  providers: {
    mistralApiKey: readEnv("MISTRAL_API_KEY", ""),
    openaiApiKey: readEnv("OPENAI_API_KEY", ""),
    openaiTtsModel: readEnv("OPENAI_TTS_MODEL", "gpt-4o-mini-tts"),
    googleTtsApiKey: readEnv("GOOGLE_TTS_API_KEY", ""),
    defaultTtsProvider: readEnv("DEFAULT_TTS_PROVIDER", "openai"),
  },
  processing: {
    chunkChars: Number(readEnv("TTS_CHUNK_CHARS", 1800)),
    maxPdfSizeMb: Number(readEnv("MAX_PDF_SIZE_MB", 25)),
    maxPages: Number(readEnv("MAX_PDF_PAGES", 2000)),
    maxConcurrentTtsJobs: Number(readEnv("MAX_CONCURRENT_TTS_JOBS", 4)),
    ffmpegPath: readEnv("FFMPEG_PATH", "ffmpeg"),
  },
  security: {
    corsOrigins: readEnv("CORS_ORIGINS", "http://localhost:5173,http://localhost:8081")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    bcryptRounds: Number(readEnv("BCRYPT_ROUNDS", 12)),
  },
  limits: {
    freeBookLimit: Number(readEnv("FREE_BOOK_LIMIT", 3)),
  },
};

module.exports = env;
