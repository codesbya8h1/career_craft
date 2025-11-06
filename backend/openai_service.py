import os
import json
from openai import OpenAI
from typing import List, Dict, Any, Optional

def get_client():
    """Get OpenAI client with current API key from environment."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY environment variable is not set")
    return OpenAI(api_key=api_key)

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

    client = get_client()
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

    client = get_client()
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

    client = get_client()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7
    )

    return response.choices[0].message.content or "Unable to provide feedback."

async def review_resume_for_job(resume_text: str, job_description: str, position: str, company: str) -> Dict[str, Any]:
    """Review a resume against a specific job description with specific before/after suggestions."""
    prompt = f"""You are an expert career coach. Analyze how well the following resume matches the job description for a {position} role at {company}.

Resume:
{resume_text}

Job Description:
{job_description}

Provide a detailed analysis with SPECIFIC, ACTIONABLE before/after change suggestions. For each recommendation, show:
- BEFORE: The current text or section that needs improvement (quote directly from the resume)
- AFTER: The specific improved text they should use instead

Provide your analysis in the following JSON format:
{{
  "match_score": <number 0-100>,
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "gaps": ["<gap 1>", "<gap 2>", ...],
  "recommendations": [
    {{
      "before": "<exact text from resume that needs improvement>",
      "after": "<specific improved text to replace it with>",
      "reason": "<why this change will improve the resume>"
    }}
  ],
  "summary": "<overall assessment>"
}}

Make the recommendations as specific as possible with actual text changes, not generic advice."""

    client = get_client()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
        response_format={"type": "json_object"}
    )

    result = json.loads(response.choices[0].message.content or "{}")
    return {
        "match_score": result.get("match_score", 0),
        "strengths": result.get("strengths", []),
        "gaps": result.get("gaps", []),
        "recommendations": result.get("recommendations", []),
        "summary": result.get("summary", "Unable to analyze.")
    }

async def generate_cover_letter(resume_text: str, job_description: str, position: str, company: str) -> str:
    """Generate a tailored cover letter for a job application."""
    prompt = f"""You are an expert cover letter writer. Create a professional, compelling cover letter for a {position} position at {company}.

Resume:
{resume_text}

Job Description:
{job_description}

Requirements:
- Write in a professional but warm tone
- Highlight relevant skills and experiences from the resume that match the job requirements
- Show enthusiasm for the role and company
- Keep it concise (3-4 paragraphs)
- Include proper greeting and closing

Return ONLY the cover letter text, no additional formatting or JSON."""

    client = get_client()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.8
    )

    return response.choices[0].message.content or "Unable to generate cover letter."

async def prepare_for_interview(
    company: str,
    position: str,
    job_description: str,
    resume_text: Optional[str],
    recruiter_notes: Optional[str],
    company_research: str,
    role_research: str
) -> Dict[str, Any]:
    """Generate comprehensive interview preparation plan based on research and context."""
    context_parts = [
        f"Company: {company}",
        f"Position: {position}",
        f"Job Description:\n{job_description}",
        f"\nCompany Research:\n{company_research}",
        f"\nRole & Interview Pattern Research:\n{role_research}"
    ]
    
    if resume_text:
        context_parts.append(f"\nCandidate's Resume:\n{resume_text}")
    
    if recruiter_notes:
        context_parts.append(f"\nRecruiter Communications:\n{recruiter_notes}")
    
    context = "\n\n".join(context_parts)
    
    prompt = f"""You are an expert interview coach. Based on the following information, create a comprehensive interview preparation plan.

{context}

Provide a detailed preparation plan in the following JSON format:
{{
  "company_research": "<summary of key company insights and how to use them in the interview>",
  "role_analysis": "<detailed analysis of the role requirements and expectations>",
  "interview_pattern": "<predicted interview structure and rounds based on research or typical patterns for this role>",
  "interview_rounds": [
    {{
      "round_name": "<e.g., 'Initial Recruiter Call', 'Technical Interview', 'Hiring Manager Round'>",
      "round_type": "<e.g., 'Phone Screen', 'Technical', 'Behavioral', 'Case Study'>",
      "focus_areas": ["<area 1>", "<area 2>", ...],
      "sample_questions": ["<question 1>", "<question 2>", ...],
      "preparation_tips": ["<tip 1>", "<tip 2>", ...],
      "questions_to_ask": ["<smart question 1>", "<smart question 2>", ...]
    }}
  ],
  "overall_tips": ["<tip 1>", "<tip 2>", ...]
}}

Make sure to:
1. Tailor advice to the specific company, role, and any recruiter communications provided
2. Include practice questions for self-introduction and discussing past projects
3. Suggest insightful questions the candidate can ask the interviewer based on the company and role
4. Provide specific, actionable preparation tips
5. If no specific interview pattern is mentioned in research or recruiter notes, infer typical rounds for this type of role"""

    client = get_client()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
        response_format={"type": "json_object"}
    )
    
    result = json.loads(response.choices[0].message.content or "{}")
    return result
