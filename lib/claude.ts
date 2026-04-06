import Groq from 'groq-sdk'
import { CategoryFeedback, Language, ReviewResult } from '@/types'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const LANGUAGE_LABELS: Record<Language, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
}

export async function reviewCode(
  code: string,
  language: Language,
  id: string
): Promise<ReviewResult> {
  const prompt = `You are an expert code reviewer. Review the following ${LANGUAGE_LABELS[language]} code and provide detailed feedback in JSON format.

CODE TO REVIEW:
\`\`\`${language}
${code}
\`\`\`

Respond ONLY with a valid JSON object in this exact structure:
{
  "feedback": [
    {
      "category": "bug",
      "score": <0-100>,
      "summary": "<brief summary>",
      "issues": [
        {
          "line": <line number or null>,
          "description": "<issue description>",
          "severity": "low|medium|high"
        }
      ]
    },
    {
      "category": "performance",
      "score": <0-100>,
      "summary": "<brief summary>",
      "issues": [...]
    },
    {
      "category": "readability",
      "score": <0-100>,
      "summary": "<brief summary>",
      "issues": [...]
    },
    {
      "category": "security",
      "score": <0-100>,
      "summary": "<brief summary>",
      "issues": [...]
    }
  ],
  "improvedCode": "<complete improved version of the code as a string>",
  "overallScore": <0-100>
}

Be specific about line numbers when possible. Score 100 means perfect, 0 means very poor. If there are no issues in a category, return an empty issues array.`

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 4096,
    temperature: 0.3,
  })

  const text = completion.choices[0]?.message?.content ?? ''

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Could not parse JSON from Groq response')
  }

  const parsed = JSON.parse(jsonMatch[0])

  return {
    id,
    code,
    language,
    createdAt: new Date().toISOString(),
    feedback: parsed.feedback as CategoryFeedback[],
    improvedCode: parsed.improvedCode,
    overallScore: parsed.overallScore,
  }
}
