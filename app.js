import express from "express";
import helmet from "helmet";
import logger from "./middlewares/logger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { healthCheck } from "./middlewares/health.js";
import countRoutes from "./routes/counter.routes.js";
import { ensureFileExists } from "./utils/fileHandler.js";

const createApp = (io) => {
  const app = express();

  // Ensure the data file exists on server start
  ensureFileExists();

  // Middlewares
  app.use(express.json());
  app.use(helmet());
  app.use(logger);

  // Health middleware
  app.use(healthCheck);

  // Attach io object to request
  app.use((req, res, next) => {
    req.io = io;
    next();
  });

  // Routes
  app.use("/count", countRoutes);

  app.get("/", (req, res) => {
    res.send("Hello World from worker " + process.pid);
  });

  // Error Handler
  app.use(errorHandler);

  return app;
};

export default createApp;
