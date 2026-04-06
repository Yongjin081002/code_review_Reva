'use client'

import { CategoryFeedback, ReviewCategory } from '@/types'
import ScoreRing from './ScoreRing'

const CATEGORY_META: Record<
  ReviewCategory,
  { icon: string; label: string; color: string }
> = {
  bug: { icon: '🐛', label: '버그', color: '#EF4444' },
  performance: { icon: '⚡', label: '성능', color: '#F59E0B' },
  readability: { icon: '📖', label: '가독성', color: '#3B82F6' },
  security: { icon: '🔒', label: '보안', color: '#8B5CF6' },
}

const SEVERITY_COLORS = {
  high: 'text-red-400 bg-red-400/10 border-red-400/20',
  medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  low: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
}

const SEVERITY_LABELS = {
  high: '높음',
  medium: '중간',
  low: '낮음',
}

interface CategoryCardProps {
  feedback: CategoryFeedback
}

export default function CategoryCard({ feedback }: CategoryCardProps) {
  const meta = CATEGORY_META[feedback.category]

  return (
    <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">{meta.icon}</span>
          <h3 className="text-white font-semibold">{meta.label}</h3>
        </div>
        <div className="relative flex items-center justify-center">
          <ScoreRing score={feedback.score} size={52} strokeWidth={4} />
          <span
            className="absolute text-xs font-bold"
            style={{ color: feedback.score >= 80 ? '#10B981' : feedback.score >= 60 ? '#F59E0B' : '#EF4444' }}
          >
            {feedback.score}
          </span>
        </div>
      </div>

      {/* Summary */}
      <p className="text-[#9CA3AF] text-sm mb-4 leading-relaxed">
        {feedback.summary}
      </p>

      {/* Issues */}
      {feedback.issues.length > 0 ? (
        <div className="space-y-2">
          {feedback.issues.map((issue, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl bg-[#0D0D0D] border border-[#1E1E1E]"
            >
              {issue.line && (
                <span className="text-xs font-mono text-[#4B5563] bg-[#1A1A1A] px-2 py-0.5 rounded shrink-0">
                  L{issue.line}
                </span>
              )}
              <p className="text-sm text-[#D1D5DB] flex-1 leading-relaxed">
                {issue.description}
              </p>
              <span
                className={`text-xs px-2 py-0.5 rounded-full border shrink-0 ${SEVERITY_COLORS[issue.severity]}`}
              >
                {SEVERITY_LABELS[issue.severity]}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-3 text-[#374151] text-sm">
          이슈 없음 ✓
        </div>
      )}
    </div>
  )
}
