const { Worker, QueueEvents } = require("bullmq");
const { connectDatabase } = require("../config/database");
const redisConnection = require("../config/redis");
const logger = require("../config/logger");
const { QUEUES, JOBS } = require("../constants/queueNames");
const env = require("../config/env");
const { handleProcessBook } = require("./processBookJob");

async function startWorker() {
  await connectDatabase();
  await redisConnection.connect();

  const worker = new Worker(
    QUEUES.BOOK_PROCESSING,
    async (job) => {
      if (job.name === JOBS.PROCESS_BOOK) {
        await handleProcessBook(job);
        return;
      }

      logger.warn("Unhandled job name", { jobName: job.name });
    },
    {
      connection: redisConnection,
      concurrency: Math.max(1, env.processing.maxConcurrentTtsJobs),
    }
  );

  const queueEvents = new QueueEvents(QUEUES.BOOK_PROCESSING, {
    connection: redisConnection,
  });

  worker.on("completed", (job) => {
    logger.info("Worker completed job", { jobId: job.id, name: job.name });
  });

  worker.on("failed", (job, error) => {
    logger.error("Worker failed job", {
      jobId: job?.id,
      name: job?.name,
      message: error.message,
    });
  });

  queueEvents.on("waiting", ({ jobId }) => {
    logger.info("Job waiting", { jobId });
  });

  logger.info("Book worker started");
}

startWorker().catch((error) => {
  logger.error("Worker failed to start", { message: error.message, stack: error.stack });
  process.exit(1);
});
