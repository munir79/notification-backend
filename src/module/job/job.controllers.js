import { JobService } from "./job.service.js";

const createJobController = async (req, res, next) => {
  try {
    const payLoad = req.body;
    const organizationId = req.user.id;

    const result = await JobService.createJob(payLoad, organizationId);

    res.status(200).json({
      success: true,
      message: "Job Posted Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const getAllJobsController = async (req, res, next) => {
  try {
    const result = await JobService.getAllJobs();

    res.status(200).json({
      success: true,
      message: "Jobs Fetched Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const JobControllers = {
  createJobController,
  getAllJobsController,
};