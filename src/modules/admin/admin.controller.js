const asyncHandler = require("../../utils/asyncHandler");
const ProcessingJob = require("../../models/ProcessingJob");
const User = require("../../models/User");
const UsageLedger = require("../../models/UsageLedger");
const ApiError = require("../../utils/apiError");
const { enqueueBookProcessing } = require("../../queues/bookQueue");

const getJobs = asyncHandler(async (req, res) => {
  const status = req.query.status;
  const query = status ? { status } : {};

  const jobs = await ProcessingJob.find(query).sort({ createdAt: -1 }).limit(200);
  res.json({ jobs });
});

const getUserUsage = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).select("email usage");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const entries = await UsageLedger.find({ userId: user._id }).sort({ createdAt: -1 }).limit(100);

  res.json({
    user,
    usageLedger: entries,
  });
});

const requeueJob = asyncHandler(async (req, res) => {
  const record = await ProcessingJob.findById(req.params.jobId);
  if (!record) {
    throw new ApiError(404, "Processing job not found");
  }

  await enqueueBookProcessing({
    bookId: record.bookId,
    userId: record.userId,
    requestId: req.requestId,
  });

  res.status(202).json({
    message: "Job requeued",
    bookId: record.bookId,
  });
});

module.exports = {
  getJobs,
  getUserUsage,
  requeueJob,
};
