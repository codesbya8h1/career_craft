import os
import json
from openai import OpenAI
from typing import List, Dict, Any

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def analyze_resume(resume_text: str) -> Dict[str, Any]:
    """Analyze a resume and provide a score and detailed feedback."""
    prompt = f"""You are an expert career coach and resume reviewer. Analyze the following resume and provide:
1. An overall score out of 100
2. Specific, actionable feedback on strengths and areas for improvement
3. Suggestions for keywords, formatting, and content optimization

Resume:
{resume_text}

Provide your response in the following JSON format:
{{
  "score": <number 0-100>,
  "analysis": "<detailed analysis with specific suggestions>"
}}"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
        response_format={"type": "json_object"}
    )

    result = json.loads(response.choices[0].message.content or "{}")
    return {
        "analysis": result.get("analysis", "Unable to analyze resume."),
        "score": result.get("score", 0)
    }

async def generate_interview_questions(
    position: str,
    difficulty: str,
    count: int = 5
) -> List[Dict[str, str]]:
    """Generate interview questions for a specific position and difficulty level."""
    prompt = f"""Generate {count} interview questions for a {position} position at {difficulty} difficulty level.
For each question, provide:
1. The question text
2. A sample high-quality answer
3. The difficulty level
4. The category (behavioral, technical, situational, etc.)

Provide your response in the following JSON format:
{{
  "questions": [
    {{
      "question": "<question text>",
      "sampleAnswer": "<sample answer>",
      "difficulty": "{difficulty}",
      "category": "<category>"
    }}
  ]
}}"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.8,
        response_format={"type": "json_object"}
    )

    result = json.loads(response.choices[0].message.content or "{}")
    return result.get("questions", [])

async def provide_feedback(question: str, user_answer: str) -> str:
    """Provide feedback on an interview answer."""
    prompt = f"""You are an interview coach. A candidate was asked: "{question}"
  
Their answer was: "{user_answer}"

Provide constructive feedback on their answer, including:
- What they did well
- Areas for improvement
- Suggestions for a stronger response

Keep the feedback encouraging and actionable."""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7
    )

    return response.choices[0].message.content or "Unable to provide feedback."
