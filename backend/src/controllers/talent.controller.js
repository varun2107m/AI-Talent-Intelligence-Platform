import { v4 as uuidv4 } from "uuid";
import { Parser } from "json2csv";

import { jdIntelligenceAgent } from "../agents/jdIntelligence.agent.js";
import { resumeIntelligenceAgent } from "../agents/resumeIntelligence.agent.js";
import { evaluationAgent } from "../agents/evaluation.agent.js";
import { rankingAgent } from "../agents/ranking.agent.js";
import { hiddenTalentAgent } from "../agents/hiddenTalent.agent.js";
import { interviewIntelligenceAgent } from "../agents/interviewIntelligence.agent.js";
import { recruiterCopilotAgent } from "../agents/recruiterCopilot.agent.js";
import { biasGuardAgent } from "../agents/biasGuard.agent.js";
import { candidateComparisonAgent } from "../agents/candidateComparison.agent.js";
import { explainableScoringAgent } from "../agents/explainableScoring.agent.js";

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
      return res.status(400).json({ error: "JD text is required" });
    }

    const jdAnalysis = await jdIntelligenceAgent(jdText);

    latestJDAnalysis = jdAnalysis;
    saveJD(jdAnalysis);

    console.log("JD analysis completed:", jdAnalysis.roleTitle);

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
      return res.status(400).json({
        error: "Please analyze JD first"
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        error: "Please upload at least one resume"
      });
    }

    const candidates = [];

    for (const file of req.files) {
      console.log("----------------------------------");
      console.log("Processing file:", file.originalname);

      const resumeText = await extractTextFromFile(file);
      console.log("Resume text extracted. Length:", resumeText.length);

      if (!resumeText || resumeText.trim().length < 50) {
        throw new Error(
          `Resume text is too short or empty for file: ${file.originalname}`
        );
      }

      console.log("Running Resume Intelligence Agent");
      const resumeProfile = await resumeIntelligenceAgent({
        resumeText,
        fileName: file.originalname
      });

      console.log("Running Evaluation Agent");
      const evaluation = await evaluationAgent({
        jdAnalysis,
        resumeProfile,
        resumeText
      });

      console.log("Running Explainable Scoring Agent");
      const explainableScore = await explainableScoringAgent({
        jdAnalysis,
        resumeProfile,
        evaluation
      });

      console.log(
        "Explainable score completed:",
        explainableScore.overallScore,
        explainableScore.matchLabel
      );

      console.log("Running Hidden Talent Agent");
      const hiddenTalent = await hiddenTalentAgent({
        jdAnalysis,
        resumeProfile,
        evaluation
      });

      console.log("Running Interview Intelligence Agent");
      const interviewPlan = await interviewIntelligenceAgent({
        jdAnalysis,
        resumeProfile,
        evaluation
      });

      console.log("Running Bias Guard Agent");
      const biasGuard = await biasGuardAgent({
        jdAnalysis,
        resumeProfile,
        evaluation
      });

      candidates.push({
        id: uuidv4(),
        fileName: file.originalname,
        resumeProfile,
        evaluation,
        explainableScore,
        hiddenTalent,
        interviewPlan,
        biasGuard
      });

      console.log("Candidate added successfully:", resumeProfile.candidateName);
    }

    console.log("Ranking candidates");
    const rankedCandidates = await rankingAgent({
      jdAnalysis,
      candidates
    });

    saveCandidates(rankedCandidates);

    console.log("Generating recruiter dashboard");
    const dashboard = await recruiterCopilotAgent({
      jdAnalysis,
      candidates: rankedCandidates
    });

    console.log("Generating candidate comparison");
    const comparison = await candidateComparisonAgent({
      jdAnalysis,
      candidates: rankedCandidates
    });

    console.log("Resume screening completed");

    res.json({
      message: "Resumes screened successfully",
      candidates: rankedCandidates,
      dashboard,
      comparison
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
    const candidates = readCandidates();
    res.json({ candidates });
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch candidates",
      details: error.message,
      stack: error.stack
    });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const jdAnalysis = latestJDAnalysis || readJD();
    const candidates = readCandidates();

    if (!jdAnalysis || candidates.length === 0) {
      return res.json({
        dashboard: null,
        message: "No dashboard data available"
      });
    }

    const dashboard = await recruiterCopilotAgent({
      jdAnalysis,
      candidates
    });

    res.json({ dashboard });
  } catch (error) {
    res.status(500).json({
      error: "Failed to generate dashboard",
      details: error.message,
      stack: error.stack
    });
  }
};

export const exportCsv = async (req, res) => {
  try {
    const candidates = readCandidates();

    const rows = candidates.map((candidate) => ({
      rank: candidate.rank,
      name: candidate.resumeProfile.candidateName,
      email: candidate.resumeProfile.email,
      phone: candidate.resumeProfile.phone,
      currentRole: candidate.resumeProfile.currentRole,
      experience: candidate.resumeProfile.totalExperience,
      score: candidate.explainableScore?.overallScore || candidate.evaluation.overallScore,
      matchLabel: candidate.explainableScore?.matchLabel || "",
      decision: candidate.evaluation.decision,
      confidence: candidate.evaluation.confidence,
      hiddenTalent: candidate.hiddenTalent.isHiddenTalent ? "Yes" : "No",
      biasRisk: candidate.biasGuard?.biasRisk || "Not checked",
      recommendedRound: candidate.interviewPlan.recommendedRound,
      summary: candidate.evaluation.summary
    }));

    const parser = new Parser();
    const csv = parser.parse(rows);

    res.header("Content-Type", "text/csv");
    res.attachment("talent-shortlist.csv");
    res.send(csv);
  } catch (error) {
    res.status(500).json({
      error: "CSV export failed",
      details: error.message,
      stack: error.stack
    });
  }
};

export const resetData = async (req, res) => {
  try {
    clearData();
    latestJDAnalysis = null;

    res.json({
      message: "Data cleared successfully"
    });
  } catch (error) {
    res.status(500).json({
      error: "Reset failed",
      details: error.message,
      stack: error.stack
    });
  }
};


