const { processBookJob } = require("../services/processingService");

async function handleProcessBook(job) {
  const { bookId, userId } = job.data;

  await processBookJob({
    bookId,
    userId,
    attempts: job.attemptsMade + 1,
  });
}

module.exports = {
  handleProcessBook,
};
