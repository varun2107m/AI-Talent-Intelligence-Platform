import express from "express";
import multer from "multer";
import {
  analyzeJD,
  uploadResumes,
  getCandidates,
  getDashboard,
  exportCsv,
  resetData
} from "../controllers/talent.controller.js";

const router = express.Router();

const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 8 * 1024 * 1024
  }
});

router.post("/analyze-jd", analyzeJD);
router.post("/upload-resumes", upload.array("resumes", 50), uploadResumes);
router.get("/candidates", getCandidates);
router.get("/dashboard", getDashboard);
router.get("/export-csv", exportCsv);
router.delete("/reset", resetData);

export default router;
