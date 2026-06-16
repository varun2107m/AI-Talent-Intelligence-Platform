import { callAIJson } from "../services/ai.service.js";

export const candidateComparisonAgent = async ({ jdAnalysis, candidates }) => {
  const topCandidates = candidates.slice(0, 5).map((candidate) => ({
    rank: candidate.rank,
    name: candidate.resumeProfile.candidateName,
    role: candidate.resumeProfile.currentRole,
    experience: candidate.resumeProfile.totalExperience,
    score: candidate.evaluation.overallScore,
    decision: candidate.evaluation.decision,
    strengths: candidate.evaluation.strengths,
    gaps: candidate.evaluation.gaps,
    hiddenTalent: candidate.hiddenTalent,
    biasGuard: candidate.biasGuard
  }));

  const prompt = `
You are a senior hiring manager.

Compare the top candidates for this role.

JD:
${JSON.stringify(jdAnalysis, null, 2)}

Candidates:
${JSON.stringify(topCandidates, null, 2)}

Return ONLY valid JSON:

{
  "bestCandidate": "",
  "bestCandidateReason": "",
  "comparisonSummary": "",
  "candidateComparison": [
    {
      "candidateName": "",
      "rank": 1,
      "whyStrong": "",
      "concerns": "",
      "bestInterviewFocus": ""
    }
  ],
  "finalRecommendation": ""
}
`;

  return await callAIJson(prompt);
};

