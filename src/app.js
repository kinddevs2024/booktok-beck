const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const hpp = require("hpp");
const morgan = require("morgan");
const path = require("path");
const cookieParser = require("cookie-parser");
const xss = require("xss-clean");
const env = require("./config/env");
const routes = require("./routes");
const requestContext = require("./middlewares/requestContext");
const { errorHandler, notFoundHandler } = require("./middlewares/errorHandler");

const app = express();

app.set("trust proxy", true);

app.use(requestContext);
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.security.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);
app.use(compression());
app.use(hpp());
app.use(express.json({ limit: "2mb", verify: (req, _res, buf) => { req.rawBody = buf; } }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(xss());
app.use(morgan(env.app.nodeEnv === "production" ? "combined" : "dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "audiora-backend-api" });
});

app.use("/media", express.static(path.resolve(process.cwd(), "tmp"), {
  maxAge: env.app.isProduction ? "7d" : 0,
  etag: true,
}));

app.use(env.app.apiBasePath, routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

