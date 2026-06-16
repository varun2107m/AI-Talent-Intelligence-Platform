import { callAIJson } from "../services/ai.service.js";

export const explainableScoringAgent = async ({
  jdAnalysis,
  resumeProfile,
  evaluation
}) => {
  const prompt = `
You are an explainable hiring score engine.

Create a transparent score breakdown for this candidate.

Important:
- Total must equal 100.
- The final total should be close to the existing overallScore.
- Every score must have evidence from the resume/profile.
- Do not use biased factors like age, gender, religion, address, photo, name, college brand alone.

JD:
${JSON.stringify(jdAnalysis, null, 2)}

Resume Profile:
${JSON.stringify(resumeProfile, null, 2)}

Existing Evaluation:
${JSON.stringify(evaluation, null, 2)}

Return ONLY valid JSON:

{
  "overallScore": 0,
  "matchLabel": "Strong Match | Good Match | Moderate Match | Weak Match",
  "scoreBreakdown": [
    {
      "category": "Must-have Skills Match",
      "weight": 30,
      "score": 0,
      "evidence": [],
      "reason": ""
    },
    {
      "category": "Relevant Experience",
      "weight": 20,
      "score": 0,
      "evidence": [],
      "reason": ""
    },
    {
      "category": "Tools & Platforms",
      "weight": 15,
      "score": 0,
      "evidence": [],
      "reason": ""
    },
    {
      "category": "Domain / Project Relevance",
      "weight": 10,
      "score": 0,
      "evidence": [],
      "reason": ""
    },
    {
      "category": "Achievements & Impact",
      "weight": 10,
      "score": 0,
      "evidence": [],
      "reason": ""
    },
    {
      "category": "Communication / Documentation",
      "weight": 10,
      "score": 0,
      "evidence": [],
      "reason": ""
    },
    {
      "category": "Risk Factors",
      "weight": 5,
      "score": 0,
      "evidence": [],
      "reason": ""
    }
  ],
  "whyNotHigher": [],
  "whyNotLower": [],
  "shortRecruiterExplanation": ""
}
`;

  return await callAIJson(prompt);
};

