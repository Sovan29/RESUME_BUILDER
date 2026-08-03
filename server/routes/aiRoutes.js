
import express from "express";
import {
  enhanceProfessionalSummary,
  enhanceJobDescription,
  enhanceUploadResume
} from "../controllers/aiController.js";

const router = express.Router();

router.post("/enhance-pro-sum", enhanceProfessionalSummary);
router.post("/enhance-job-description", enhanceJobDescription); // ✅ THIS LINE
router.post("/upload-resume", enhanceUploadResume);

export default router;