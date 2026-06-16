import { callAIJson } from "../services/ai.service.js";

export const biasGuardAgent = async ({ jdAnalysis, resumeProfile, evaluation }) => {
  const prompt = `
You are a hiring bias guard agent.

Review this candidate evaluation and check whether the decision may be influenced by irrelevant or biased factors.

Do NOT consider:
- age
- gender
- religion
- marital status
- photo
- address
- nationality
- college brand alone
- personal background
- name-based assumptions

JD:
${JSON.stringify(jdAnalysis, null, 2)}

Resume Profile:
${JSON.stringify(resumeProfile, null, 2)}

Evaluation:
${JSON.stringify(evaluation, null, 2)}

Return ONLY valid JSON:

{
  "biasRisk": "Low | Medium | High",
  "biasFlags": [],
  "fairnessNotes": "",
  "shouldReviewManually": false,
  "recommendedCorrection": ""
}
`;

  return await callAIJson(prompt);
};
