import { callAIJson } from "../services/ai.service.js";

export const jdIntelligenceAgent = async (jdText) => {
  const prompt = `
You are a senior talent acquisition and hiring intelligence expert.

Analyze this Job Description for ANY role.

JD:
${jdText}

Return ONLY valid JSON:

{
  "roleTitle": "",
  "roleCategory": "Engineering | QA | Product | Project Management | Business | Data | Design | Sales | Marketing | HR | Finance | Operations | Other",
  "seniority": "Intern | Junior | Mid | Senior | Lead | Manager | Director",
  "experienceRequired": "",
  "employmentType": "",
  "location": "",
  "mustHaveSkills": [],
  "goodToHaveSkills": [],
  "toolsAndPlatforms": [],
  "certifications": [],
  "domainKnowledge": [],
  "coreResponsibilities": [],
  "softSkills": [],
  "evaluationRubric": [
    {
      "criteria": "Role-specific skills",
      "weight": 30
    },
    {
      "criteria": "Relevant experience",
      "weight": 20
    },
    {
      "criteria": "Tools and platforms",
      "weight": 15
    },
    {
      "criteria": "Domain knowledge",
      "weight": 10
    },
    {
      "criteria": "Achievements and impact",
      "weight": 10
    },
    {
      "criteria": "Communication and documentation",
      "weight": 10
    },
    {
      "criteria": "Certifications or education fit",
      "weight": 5
    }
  ],
  "idealCandidateSummary": "",
  "screeningRedFlags": [],
  "interviewFocusAreas": []
}
`;

  return await callAIJson(prompt);
};
