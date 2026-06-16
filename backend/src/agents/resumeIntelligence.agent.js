import { callAIJson } from "../services/ai.service.js";

export const resumeIntelligenceAgent = async ({ resumeText, fileName }) => {
  const prompt = `
You are a resume intelligence extraction agent.

Extract structured information from this resume.

File Name:
${fileName}

Resume Text:
${resumeText}

Return ONLY valid JSON:

{
  "candidateName": "",
  "email": "",
  "phone": "",
  "location": "",
  "currentRole": "",
  "totalExperience": "",
  "companies": [],
  "education": [],
  "certifications": [],
  "technicalSkills": [],
  "functionalSkills": [],
  "toolsAndPlatforms": [],
  "domainExperience": [],
  "projects": [],
  "achievements": [],
  "leadershipExperience": [],
  "communicationSignals": [],
  "careerProgressionSummary": "",
  "resumeQuality": "Strong | Average | Weak",
  "possibleConcerns": []
}
`;

  return await callAIJson(prompt);
};
