import { callAIJson } from "../services/ai.service.js";

export const interviewIntelligenceAgent = async ({
  jdAnalysis,
  resumeProfile,
  evaluation
}) => {
  const prompt = `
You are an interview planning agent.

Create a realistic interview plan for this candidate.

Important rules:
- recommendedRound should be only ONE next round, not all rounds together.
- estimatedDuration should be realistic for the recommended next round only.
- Screening Call: 20-30 minutes
- Technical Round: 45-60 minutes
- Functional Round: 45-60 minutes
- Managerial Round: 30-45 minutes
- Final Round: 30 minutes
- Do not return "4 hours".
- Do not combine all interview rounds into one field.

JD:
${JSON.stringify(jdAnalysis, null, 2)}

Resume:
${JSON.stringify(resumeProfile, null, 2)}

Evaluation:
${JSON.stringify(evaluation, null, 2)}

Return ONLY valid JSON:

{
  "recommendedRound": "Screening Call | Technical Round | Functional Round | Managerial Round | Final Round | Reject",
  "recommendedPanel": [],
  "estimatedDuration": "",
  "focusAreas": [],
  "screeningQuestions": [],
  "technicalOrFunctionalQuestions": [],
  "scenarioQuestions": [],
  "resumeDeepDiveQuestions": [],
  "redFlagValidationQuestions": [],
  "expectedGoodSignals": [],
  "expectedPoorSignals": []
}
`;

  return await callAIJson(prompt);
};

