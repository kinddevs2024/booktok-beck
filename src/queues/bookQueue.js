const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");
const { QUEUES, JOBS } = require("../constants/queueNames");

const bookQueue = new Queue(QUEUES.BOOK_PROCESSING, {
  connection: redisConnection,
  defaultJobOptions: {
    removeOnComplete: 200,
    removeOnFail: 500,
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 3000,
    },
  },
});

async function enqueueBookProcessing({ bookId, userId, requestId }) {
  return bookQueue.add(
    JOBS.PROCESS_BOOK,
    {
      bookId,
      userId,
      requestId,
    },
    {
      jobId: `book:${bookId}`,
    }
  );
}

module.exports = {
  bookQueue,
  enqueueBookProcessing,
};
