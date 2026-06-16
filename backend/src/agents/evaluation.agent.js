import { callAIJson } from "../services/ai.service.js";

export const evaluationAgent = async ({ jdAnalysis, resumeProfile, resumeText }) => {
  const prompt = `
You are an AI hiring evaluator.

Evaluate this candidate against the JD.

JD Analysis:
${JSON.stringify(jdAnalysis, null, 2)}

Resume Profile:
${JSON.stringify(resumeProfile, null, 2)}

Resume Text:
${resumeText}

Scoring rules:
- 85 to 100 = Strong Shortlist
- 75 to 84 = Shortlist
- 60 to 74 = Hold
- Below 60 = Reject
- Do not shortlist based only on keywords.
- Consider transferable skills.
- Penalize fake-looking claims, missing experience, and poor role alignment.

Return ONLY valid JSON:

{
  "overallScore": 0,
  "decision": "Strong Shortlist | Shortlist | Hold | Reject",
  "confidence": 0,
  "summary": "",
  "matchReason": "",
  "strengths": [],
  "gaps": [],
  "riskFlags": [],
  "matchedSkills": [],
  "missingSkills": [],
  "transferableSkills": [],
  "criteriaScores": [
    {
      "criteria": "Role-specific skills",
      "weight": 30,
      "score": 0,
      "reason": ""
    },
    {
      "criteria": "Relevant experience",
      "weight": 20,
      "score": 0,
      "reason": ""
    },
    {
      "criteria": "Tools and platforms",
      "weight": 15,
      "score": 0,
      "reason": ""
    },
    {
      "criteria": "Domain knowledge",
      "weight": 10,
      "score": 0,
      "reason": ""
    },
    {
      "criteria": "Achievements and impact",
      "weight": 10,
      "score": 0,
      "reason": ""
    },
    {
      "criteria": "Communication and documentation",
      "weight": 10,
      "score": 0,
      "reason": ""
    },
    {
      "criteria": "Certifications or education fit",
      "weight": 5,
      "score": 0,
      "reason": ""
    }
  ]
}
`;

  return await callAIJson(prompt);
};
