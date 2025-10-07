import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function analyzeResume(resumeText: string): Promise<{ analysis: string; score: number }> {
  const prompt = `You are an expert career coach and resume reviewer. Analyze the following resume and provide:
1. An overall score out of 100
2. Specific, actionable feedback on strengths and areas for improvement
3. Suggestions for keywords, formatting, and content optimization

Resume:
${resumeText}

Provide your response in the following JSON format:
{
  "score": <number 0-100>,
  "analysis": "<detailed analysis with specific suggestions>"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return {
    analysis: result.analysis || "Unable to analyze resume.",
    score: result.score || 0,
  };
}

export async function generateInterviewQuestions(
  position: string,
  difficulty: "Easy" | "Medium" | "Hard",
  count: number = 5
): Promise<Array<{ question: string; sampleAnswer: string; difficulty: string; category: string }>> {
  const prompt = `Generate ${count} interview questions for a ${position} position at ${difficulty} difficulty level.
For each question, provide:
1. The question text
2. A sample high-quality answer
3. The difficulty level
4. The category (behavioral, technical, situational, etc.)

Provide your response in the following JSON format:
{
  "questions": [
    {
      "question": "<question text>",
      "sampleAnswer": "<sample answer>",
      "difficulty": "${difficulty}",
      "category": "<category>"
    }
  ]
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.8,
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return result.questions || [];
}

export async function provideFeedback(question: string, userAnswer: string): Promise<string> {
  const prompt = `You are an interview coach. A candidate was asked: "${question}"
  
Their answer was: "${userAnswer}"

Provide constructive feedback on their answer, including:
- What they did well
- Areas for improvement
- Suggestions for a stronger response

Keep the feedback encouraging and actionable.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
  });

  return response.choices[0].message.content || "Unable to provide feedback.";
}
