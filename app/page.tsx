'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Language, ReviewResult } from '@/types'

const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
]

export default function HomePage() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [prUrl, setPrUrl] = useState('')
  const [language, setLanguage] = useState<Language>('typescript')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPrInput, setShowPrInput] = useState(false)
  const [fetchingPr, setFetchingPr] = useState(false)

  const handleFetchPR = async () => {
    if (!prUrl.trim()) return
    setFetchingPr(true)
    setError('')
    try {
      const res = await fetch('/api/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: prUrl }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setCode(data.code)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PR 코드 추출에 실패했습니다.')
    } finally {
      setFetchingPr(false)
    }
  }

  const handleReview = async () => {
    if (!code.trim()) {
      setError('코드를 입력해주세요.')
      return
    }
    if (code.trim().length < 10) {
      setError('코드가 너무 짧습니다.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language }),
      })
      const data: ReviewResult = await res.json()
      if (!res.ok) throw new Error((data as unknown as { error: string }).error)

      // Save to localStorage
      const existing = JSON.parse(localStorage.getItem('reva_history') || '[]')
      const historyItem = {
        id: data.id,
        code: data.code,
        language: data.language,
        createdAt: data.createdAt,
        overallScore: data.overallScore,
      }
      localStorage.setItem(
        'reva_history',
        JSON.stringify([historyItem, ...existing].slice(0, 50))
      )
      localStorage.setItem(`reva_review_${data.id}`, JSON.stringify(data))

      router.push(`/review/${data.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '리뷰 처리 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Hero */}
      <div className="text-center pt-16 pb-10 px-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7C3AED]/10 border border-[#7C3AED]/20 text-[#A78BFA] text-sm mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-pulse" />
          AI 코드 리뷰
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
          더 나은 코드를 위한<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7C3AED] to-[#4F46E5]">
            AI 리뷰 파트너
          </span>
        </h1>
        <p className="text-[#6B7280] text-lg max-w-xl mx-auto">
          버그, 성능, 가독성, 보안 4가지 관점에서 즉각적인 피드백과 개선 코드를 제공합니다
        </p>
      </div>

      {/* Main Input Area */}
      <div className="max-w-4xl mx-auto w-full px-4 pb-16 flex-1">
        <div className="bg-[#111111] border border-[#1E1E1E] rounded-2xl overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#1E1E1E]">
            <div className="flex items-center gap-3">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-[#1A1A1A] border border-[#2A2A2A] text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#7C3AED] cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setShowPrInput(!showPrInput)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                  showPrInput
                    ? 'border-[#7C3AED] text-[#A78BFA] bg-[#7C3AED]/10'
                    : 'border-[#2A2A2A] text-[#6B7280] hover:text-white hover:border-[#374151]'
                }`}
              >
                GitHub PR
              </button>
            </div>
            <span className="text-xs text-[#374151]">
              {code.length > 0 ? `${code.split('\n').length}줄` : ''}
            </span>
          </div>

          {/* PR URL Input */}
          {showPrInput && (
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1E1E1E] bg-[#0D0D0D]">
              <input
                type="url"
                value={prUrl}
                onChange={(e) => setPrUrl(e.target.value)}
                placeholder="https://github.com/owner/repo/pull/123"
                className="flex-1 bg-transparent text-white text-sm placeholder-[#374151] focus:outline-none"
                onKeyDown={(e) => e.key === 'Enter' && handleFetchPR()}
              />
              <button
                onClick={handleFetchPR}
                disabled={fetchingPr || !prUrl.trim()}
                className="text-sm px-3 py-1 rounded-lg bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {fetchingPr ? '가져오는 중...' : '가져오기'}
              </button>
            </div>
          )}

          {/* Code Editor */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="여기에 코드를 붙여넣으세요..."
            className="w-full bg-transparent text-[#E5E7EB] text-sm font-mono p-4 min-h-[320px] resize-none focus:outline-none placeholder-[#374151] leading-relaxed"
            spellCheck={false}
          />

          {/* Footer */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#1E1E1E]">
            {error ? (
              <p className="text-red-400 text-sm">{error}</p>
            ) : (
              <p className="text-[#374151] text-sm">
                코드를 붙여넣고 리뷰를 시작하세요
              </p>
            )}
            <button
              onClick={handleReview}
              disabled={loading || !code.trim()}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  분석 중...
                </>
              ) : (
                <>
                  리뷰 시작
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {[
            { icon: '🐛', label: '버그', desc: '잠재적 오류 탐지' },
            { icon: '⚡', label: '성능', desc: '최적화 제안' },
            { icon: '📖', label: '가독성', desc: '코드 품질 개선' },
            { icon: '🔒', label: '보안', desc: '취약점 분석' },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#111111] border border-[#1E1E1E] rounded-xl p-3 text-center"
            >
              <div className="text-2xl mb-1">{item.icon}</div>
              <div className="text-white text-sm font-medium">{item.label}</div>
              <div className="text-[#6B7280] text-xs mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
