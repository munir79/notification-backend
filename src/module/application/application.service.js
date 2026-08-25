import { Job } from "../job/job.model.js";
import { NotificationService } from "../notification/notification.service.js";
import { Application } from "./application.model.js";


const applyToJob = async (jobId, candidateId) => {
  // ---------------------------------------------------
  // Job টা খুঁজে বের করছি - কোন organization এর, কী title
  // ---------------------------------------------------
  const job = await Job.findById(jobId);

  if (!job) {
    throw new Error("Job not found");
  }

  // আগে থেকে apply করা আছে কিনা চেক
  const alreadyApplied = await Application.findOne({
    job: jobId,
    candidate: candidateId,
  });

  if (alreadyApplied) {
    throw new Error("You have already applied to this job");
  }

  // ---------------------------------------------------
  // CREATE APPLICATION
  // ---------------------------------------------------
  const application = await Application.create({
    job: jobId,
    candidate: candidateId,
  });

  // candidate ও organization এর নাম বের করছি message এ ব্যবহারের জন্য
  const candidate = await User.findById(candidateId);
  const organization = await User.findById(job.organization);

  // ---------------------------------------------------
  // তিনটা আলাদা audience কে একসাথে (parallel) notification:
  //
  // 1. Organization (company) কে -> "X candidate আপনার job এ apply করেছে"
  // 2. Super Admin দের কে -> "X candidate, Y company তে apply করেছে"
  // 3. Candidate নিজেকে -> "আপনার application সফলভাবে জমা হয়েছে"
  // ---------------------------------------------------
  await NotificationService.createAndEmitMultiple([
    {
      recipient: job.organization,
      sender: candidateId,
      type: "NEW_JOB_APPLICANT",
      message: `${candidate.name} applied to your job "${job.title}".`,
      meta: { jobId: job._id, candidateId, applicationId: application._id },
    },
    {
      recipientRole:"super_admin",
      sender: candidateId,
      type: "PLATFORM_NEW_APPLICATION",
      message: `${candidate.name} applied to "${job.title}" at ${organization.name}.`,
      meta: {
        jobId: job._id,
        candidateId,
        organizationId: job.organization,
        applicationId: application._id,
      },
    },
    {
      recipient: candidateId,
      sender: candidateId,
      type: "JOB_APPLICATION_SUBMITTED",
      message: `Your application for "${job.title}" at ${organization.name} was submitted successfully.`,
      meta: { jobId: job._id, applicationId: application._id },
    },
  ]);

  return application;
};

const getMyApplications = async (candidateId) => {
  const applications = await Application.find({ candidate: candidateId })
    .populate("job")
    .sort({ createdAt: -1 });

  return applications;
};

export const ApplicationService = {
  applyToJob,
  getMyApplications,
};