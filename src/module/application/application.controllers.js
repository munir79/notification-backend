import { ApplicationService } from "./application.service.js";

const applyToJobController = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const candidateId = req.user.id;

    const result = await ApplicationService.applyToJob(jobId, candidateId);

    res.status(200).json({
      success: true,
      message: "Application Submitted Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const getMyApplicationsController = async (req, res, next) => {
  try {
    const candidateId = req.user.id;

    const result = await ApplicationService.getMyApplications(candidateId);

    res.status(200).json({
      success: true,
      message: "Applications Fetched Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const ApplicationControllers = {
  applyToJobController,
  getMyApplicationsController,
};