import { callAIJson } from "../services/ai.service.js";

export const recruiterCopilotAgent = async ({ jdAnalysis, candidates }) => {
  const simplifiedCandidates = candidates.map((c) => ({
    rank: c.rank,
    name: c.resumeProfile.candidateName,
    email: c.resumeProfile.email,
    role: c.resumeProfile.currentRole,
    experience: c.resumeProfile.totalExperience,
    score: c.evaluation.overallScore,
    decision: c.evaluation.decision,
    hiddenTalent: c.hiddenTalent.isHiddenTalent,
    summary: c.evaluation.summary
  }));

  const prompt = `
You are a recruiter copilot.

Create a hiring dashboard summary.

JD:
${JSON.stringify(jdAnalysis, null, 2)}

Candidates:
${JSON.stringify(simplifiedCandidates, null, 2)}

Return ONLY valid JSON:

{
  "totalCandidates": 0,
  "strongShortlisted": 0,
  "shortlisted": 0,
  "hold": 0,
  "rejected": 0,
  "topCandidates": [],
  "hiddenGems": [],
  "riskyCandidates": [],
  "overallHiringInsights": "",
  "recommendedNextSteps": [],
  "interviewSchedulingPriority": []
}
`;

  return await callAIJson(prompt);
};
