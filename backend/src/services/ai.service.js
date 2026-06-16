import { openai } from "./openaiClient.js";

export const callAIJson = async (prompt) => {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are a strict JSON API. Return only one valid JSON object. No markdown. No explanation."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.1
  });

  const content = response.choices[0].message.content || "{}";

  try {
    return JSON.parse(content);
  } catch (error) {
    console.error("AI returned invalid JSON:");
    console.error(content);
    throw new Error("AI returned invalid JSON");
  }
};

