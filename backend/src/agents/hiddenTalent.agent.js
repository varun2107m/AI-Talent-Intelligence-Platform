import { callAIJson } from "../services/ai.service.js";

export const hiddenTalentAgent = async ({ jdAnalysis, resumeProfile, evaluation }) => {
  const prompt = `
You are a hidden talent detection agent.

Find if this candidate has strong transferable skills even if the job title does not exactly match.

JD:
${JSON.stringify(jdAnalysis, null, 2)}

Resume:
${JSON.stringify(resumeProfile, null, 2)}

Evaluation:
${JSON.stringify(evaluation, null, 2)}

Return ONLY valid JSON:

{
  "isHiddenTalent": false,
  "hiddenTalentScore": 0,
  "reason": "",
  "transferableStrengths": [],
  "whyRecruiterMayMissThisCandidate": "",
  "recommendedAction": "Prioritize | Consider | Ignore"
}
`;

  return await callAIJson(prompt);
};
