export type Language = 'javascript' | 'typescript' | 'python' | 'java' | 'cpp'

export type ReviewCategory = 'bug' | 'performance' | 'readability' | 'security'

export interface ReviewIssue {
  line?: number
  description: string
  severity: 'low' | 'medium' | 'high'
}

export interface CategoryFeedback {
  category: ReviewCategory
  score: number
  issues: ReviewIssue[]
  summary: string
}

export interface ReviewResult {
  id: string
  code: string
  language: Language
  createdAt: string
  feedback: CategoryFeedback[]
  improvedCode: string
  overallScore: number
}

export interface HistoryItem {
  id: string
  code: string
  language: Language
  createdAt: string
  overallScore: number
}
