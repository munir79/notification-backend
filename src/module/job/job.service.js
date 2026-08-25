import { Job } from "./job.model.js";

const createJob = async (payLoad, organizationId) => {
  const { title, description } = payLoad;

  const job = await Job.create({
    title,
    description,
    organization: organizationId,
  });

  return job;
};

const getAllJobs = async () => {
  // candidate রা browse করার জন্য - organization এর নাম সহ দেখাচ্ছি
  const jobs = await Job.find()
    .populate("organization", "name email")
    .sort({ createdAt: -1 });

  return jobs;
};

const getJobById = async (jobId) => {
  const job = await Job.findById(jobId).populate("organization", "name email");

  if (!job) {
    throw new Error("Job not found");
  }

  return job;
};

export const JobService = {
  createJob,
  getAllJobs,
  getJobById,
};