'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ReviewResult } from '@/types'
import CategoryCard from '@/components/review/CategoryCard'
import CodeBlock from '@/components/review/CodeBlock'
import ScoreRing from '@/components/review/ScoreRing'

export default function ReviewPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [review, setReview] = useState<ReviewResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'feedback' | 'improved'>('feedback')

  useEffect(() => {
    const stored = localStorage.getItem(`reva_review_${id}`)
    if (stored) {
      setReview(JSON.parse(stored))
    }
    setLoading(false)
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-8 h-8 border-2 border-[#7C3AED]/30 border-t-[#7C3AED] rounded-full animate-spin" />
      </div>
    )
  }

  if (!review) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] text-center px-4">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-xl font-semibold text-white mb-2">리뷰를 찾을 수 없습니다</h2>
        <p className="text-[#6B7280] mb-6">이 리뷰가 삭제되었거나 존재하지 않습니다.</p>
        <button
          onClick={() => router.push('/')}
          className="px-5 py-2 rounded-xl bg-[#7C3AED] text-white text-sm hover:bg-[#6D28D9] transition-colors"
        >
          새 리뷰 시작
        </button>
      </div>
    )
  }

  const overallColor =
    review.overallScore >= 80
      ? 'text-emerald-400'
      : review.overallScore >= 60
      ? 'text-yellow-400'
      : 'text-red-400'

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-[#6B7280] hover:text-white text-sm mb-3 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            돌아가기
          </button>
          <h1 className="text-2xl font-bold text-white">코드 리뷰 결과</h1>
          <p className="text-[#6B7280] text-sm mt-1">
            {review.language.toUpperCase()} ·{' '}
            {new Date(review.createdAt).toLocaleString('ko-KR')}
          </p>
        </div>

        {/* Overall Score */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <ScoreRing score={review.overallScore} size={80} strokeWidth={6} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-lg font-bold ${overallColor}`}>
                {review.overallScore}
              </span>
            </div>
          </div>
          <span className="text-xs text-[#6B7280] mt-1">종합 점수</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[#111111] border border-[#1E1E1E] rounded-xl mb-6 w-fit">
        {[
          { key: 'feedback', label: '피드백' },
          { key: 'improved', label: '개선 코드' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-[#7C3AED] text-white'
                : 'text-[#6B7280] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'feedback' && (
        <div className="space-y-4">
          {/* Original Code */}
          <div className="mb-6">
            <h2 className="text-white font-semibold mb-3">원본 코드</h2>
            <CodeBlock code={review.code} language={review.language} title="원본" />
          </div>

          {/* Category Cards */}
          <h2 className="text-white font-semibold mb-3">카테고리별 피드백</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {review.feedback.map((fb) => (
              <CategoryCard key={fb.category} feedback={fb} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'improved' && (
        <div>
          <h2 className="text-white font-semibold mb-3">AI 개선 코드 제안</h2>
          <CodeBlock
            code={review.improvedCode}
            language={review.language}
            title="개선된 코드"
            copyable
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 mt-8">
        <button
          onClick={() => router.push('/')}
          className="px-5 py-2 rounded-xl border border-[#2A2A2A] text-[#9CA3AF] hover:text-white hover:border-[#374151] text-sm transition-colors"
        >
          새 리뷰
        </button>
        <button
          onClick={() => router.push('/history')}
          className="px-5 py-2 rounded-xl border border-[#2A2A2A] text-[#9CA3AF] hover:text-white hover:border-[#374151] text-sm transition-colors"
        >
          히스토리 보기
        </button>
      </div>
    </div>
  )
}
