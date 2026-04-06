'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { HistoryItem, Language } from '@/types'

const LANG_LABELS: Record<Language, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
}

const LANG_COLORS: Record<Language, string> = {
  javascript: 'text-yellow-400 bg-yellow-400/10',
  typescript: 'text-blue-400 bg-blue-400/10',
  python: 'text-green-400 bg-green-400/10',
  java: 'text-orange-400 bg-orange-400/10',
  cpp: 'text-purple-400 bg-purple-400/10',
}

export default function HistoryPage() {
  const router = useRouter()
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('reva_history')
    if (stored) {
      setHistory(JSON.parse(stored))
    }
    setLoaded(true)
  }, [])

  const handleDelete = (id: string) => {
    const updated = history.filter((item) => item.id !== id)
    setHistory(updated)
    localStorage.setItem('reva_history', JSON.stringify(updated))
    localStorage.removeItem(`reva_review_${id}`)
  }

  const handleDeleteAll = () => {
    history.forEach((item) => localStorage.removeItem(`reva_review_${item.id}`))
    setHistory([])
    localStorage.removeItem('reva_history')
  }

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-8 h-8 border-2 border-[#7C3AED]/30 border-t-[#7C3AED] rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">히스토리</h1>
          <p className="text-[#6B7280] text-sm mt-1">
            총 {history.length}개의 리뷰
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={handleDeleteAll}
            className="text-sm text-red-400 hover:text-red-300 border border-red-400/20 hover:border-red-400/40 px-3 py-1.5 rounded-lg transition-colors"
          >
            전체 삭제
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-5xl mb-4">📭</div>
          <h2 className="text-lg font-semibold text-white mb-2">
            아직 리뷰 기록이 없습니다
          </h2>
          <p className="text-[#6B7280] text-sm mb-6">
            코드를 리뷰하면 여기에 자동으로 저장됩니다
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-5 py-2 rounded-xl bg-[#7C3AED] text-white text-sm hover:bg-[#6D28D9] transition-colors"
          >
            첫 리뷰 시작하기
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => {
            const scoreColor =
              item.overallScore >= 80
                ? 'text-emerald-400'
                : item.overallScore >= 60
                ? 'text-yellow-400'
                : 'text-red-400'

            return (
              <div
                key={item.id}
                className="group bg-[#111111] border border-[#1E1E1E] rounded-xl p-4 hover:border-[#2A2A2A] transition-colors cursor-pointer"
                onClick={() => router.push(`/review/${item.id}`)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Tags */}
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          LANG_COLORS[item.language]
                        }`}
                      >
                        {LANG_LABELS[item.language]}
                      </span>
                      <span className="text-xs text-[#4B5563]">
                        {new Date(item.createdAt).toLocaleString('ko-KR')}
                      </span>
                    </div>

                    {/* Code Preview */}
                    <p className="text-sm text-[#6B7280] font-mono truncate">
                      {item.code.trim().split('\n')[0]}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className={`text-lg font-bold ${scoreColor}`}>
                        {item.overallScore}
                      </div>
                      <div className="text-xs text-[#4B5563]">점수</div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(item.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-400/10 text-[#4B5563] hover:text-red-400 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
