import { v4 as uuidv4 } from "uuid";
import { Parser } from "json2csv";

import { jdIntelligenceAgent } from "../agents/jdIntelligence.agent.js";
import { resumeIntelligenceAgent } from "../agents/resumeIntelligence.agent.js";
import { evaluationAgent } from "../agents/evaluation.agent.js";
import { rankingAgent } from "../agents/ranking.agent.js";
import { hiddenTalentAgent } from "../agents/hiddenTalent.agent.js";
import { interviewIntelligenceAgent } from "../agents/interviewIntelligence.agent.js";
import { recruiterCopilotAgent } from "../agents/recruiterCopilot.agent.js";

import { extractTextFromFile } from "../utils/fileParser.js";
import {
  saveJD,
  readJD,
  saveCandidates,
  readCandidates,
  clearData
} from "../utils/storage.js";

let latestJDAnalysis = null;

export const analyzeJD = async (req, res) => {
  try {
    console.log("JD analysis started");

    const { jdText } = req.body;

    if (!jdText) {
      console.log("JD text missing");
      return res.status(400).json({ error: "JD text is required" });
    }

    console.log("JD text length:", jdText.length);

    const jdAnalysis = await jdIntelligenceAgent(jdText);

    console.log("JD analysis completed:", jdAnalysis.roleTitle);

    latestJDAnalysis = jdAnalysis;
    saveJD(jdAnalysis);

    res.json({
      message: "JD analyzed successfully",
      jdAnalysis
    });
  } catch (error) {
    console.error("JD analysis failed:");
    console.error(error);

    res.status(500).json({
      error: "JD analysis failed",
      details: error.message,
      stack: error.stack
    });
  }
};

export const uploadResumes = async (req, res) => {
  try {
    console.log("Resume screening started");

    const jdAnalysis = latestJDAnalysis || readJD();

    if (!jdAnalysis) {
      console.log("No JD analysis found");
      return res.status(400).json({
        error: "Please analyze JD first"
      });
    }

    console.log("JD found for role:", jdAnalysis.roleTitle);

    if (!req.files || req.files.length === 0) {
      console.log("No resume files uploaded");
      return res.status(400).json({
        error: "Please upload at least one resume"
      });
    }

    console.log("Total resumes uploaded:", req.files.length);

    const candidates = [];

    for (const file of req.files) {
      console.log("----------------------------------");
      console.log("Processing file:", file.originalname);
      console.log("File mimetype:", file.mimetype);
      console.log("File size:", file.size);

      console.log("Step 1: Extracting resume text");
      const resumeText = await extractTextFromFile(file);
      console.log("Resume text extracted. Length:", resumeText.length);

      if (!resumeText || resumeText.trim().length < 50) {
        throw new Error(
          `Resume text is too short or empty for file: ${file.originalname}`
        );
      }

      console.log("Step 2: Running Resume Intelligence Agent");
      const resumeProfile = await resumeIntelligenceAgent({
        resumeText,
        fileName: file.originalname
      });
      console.log(
        "Resume Intelligence completed for:",
        resumeProfile.candidateName
      );

      console.log("Step 3: Running Evaluation Agent");
      const evaluation = await evaluationAgent({
        jdAnalysis,
        resumeProfile,
        resumeText
      });
      console.log(
        "Evaluation completed. Score:",
        evaluation.overallScore,
        "Decision:",
        evaluation.decision
      );

      console.log("Step 4: Running Hidden Talent Agent");
      const hiddenTalent = await hiddenTalentAgent({
        jdAnalysis,
        resumeProfile,
        evaluation
      });
      console.log(
        "Hidden Talent completed. Is hidden talent:",
        hiddenTalent.isHiddenTalent
      );

      console.log("Step 5: Running Interview Intelligence Agent");
      const interviewPlan = await interviewIntelligenceAgent({
        jdAnalysis,
        resumeProfile,
        evaluation
      });
      console.log(
        "Interview plan completed. Round:",
        interviewPlan.recommendedRound
      );

      candidates.push({
        id: uuidv4(),
        fileName: file.originalname,
        resumeProfile,
        evaluation,
        hiddenTalent,
        interviewPlan
      });

      console.log("Candidate added successfully");
    }

    console.log("Step 6: Ranking candidates");
    const rankedCandidates = await rankingAgent({
      jdAnalysis,
      candidates
    });

    console.log("Ranking completed");

    saveCandidates(rankedCandidates);
    console.log("Candidates saved to local JSON");

    console.log("Step 7: Generating recruiter dashboard");
    const dashboard = await recruiterCopilotAgent({
      jdAnalysis,
      candidates: rankedCandidates
    });

    console.log("Dashboard generated successfully");
    console.log("Resume screening completed");

    res.json({
      message: "Resumes screened successfully",
      candidates: rankedCandidates,
      dashboard
    });
  } catch (error) {
    console.error("Resume screening failed:");
    console.error(error);

    res.status(500).json({
      error: "Resume screening failed",
      details: error.message,
      stack: error.stack
    });
  }
};

export const getCandidates = async (req, res) => {
  try {
    console.log("Fetching candidates");

    const candidates = readCandidates();

    res.json({ candidates });
  } catch (error) {
    console.error("Get candidates failed:");
    console.error(error);

    res.status(500).json({
      error: "Failed to fetch candidates",
      details: error.message,
      stack: error.stack
    });
  }
};

export const getDashboard = async (req, res) => {
  try {
    console.log("Generating dashboard");

    const jdAnalysis = latestJDAnalysis || readJD();
    const candidates = readCandidates();

    if (!jdAnalysis || candidates.length === 0) {
      console.log("No dashboard data available");

      return res.json({
        dashboard: null,
        message: "No dashboard data available"
      });
    }

    const dashboard = await recruiterCopilotAgent({
      jdAnalysis,
      candidates
    });

    console.log("Dashboard generated");

    res.json({ dashboard });
  } catch (error) {
    console.error("Dashboard generation failed:");
    console.error(error);

    res.status(500).json({
      error: "Failed to generate dashboard",
      details: error.message,
      stack: error.stack
    });
  }
};

export const exportCsv = async (req, res) => {
  try {
    console.log("CSV export started");

    const candidates = readCandidates();

    const rows = candidates.map((candidate) => ({
      rank: candidate.rank,
      name: candidate.resumeProfile.candidateName,
      email: candidate.resumeProfile.email,
      phone: candidate.resumeProfile.phone,
      currentRole: candidate.resumeProfile.currentRole,
      experience: candidate.resumeProfile.totalExperience,
      score: candidate.evaluation.overallScore,
      decision: candidate.evaluation.decision,
      confidence: candidate.evaluation.confidence,
      hiddenTalent: candidate.hiddenTalent.isHiddenTalent ? "Yes" : "No",
      recommendedRound: candidate.interviewPlan.recommendedRound,
      summary: candidate.evaluation.summary
    }));

    const parser = new Parser();
    const csv = parser.parse(rows);

    console.log("CSV export completed");

    res.header("Content-Type", "text/csv");
    res.attachment("talent-shortlist.csv");
    res.send(csv);
  } catch (error) {
    console.error("CSV export failed:");
    console.error(error);

    res.status(500).json({
      error: "CSV export failed",
      details: error.message,
      stack: error.stack
    });
  }
};

export const resetData = async (req, res) => {
  try {
    console.log("Resetting all data");

    clearData();
    latestJDAnalysis = null;

    console.log("Data reset completed");

    res.json({
      message: "Data cleared successfully"
    });
  } catch (error) {
    console.error("Reset failed:");
    console.error(error);

    res.status(500).json({
      error: "Reset failed",
      details: error.message,
      stack: error.stack
    });
  }
};

