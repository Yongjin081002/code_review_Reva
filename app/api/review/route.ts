import { NextRequest, NextResponse } from 'next/server'
import { reviewCode } from '@/lib/claude'
import { Language } from '@/types'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, language } = body as { code: string; language: Language }

    if (!code || !language) {
      return NextResponse.json(
        { error: '코드와 언어를 입력해주세요.' },
        { status: 400 }
      )
    }

    if (code.trim().length < 10) {
      return NextResponse.json(
        { error: '코드가 너무 짧습니다.' },
        { status: 400 }
      )
    }

    const id = randomUUID()
    const result = await reviewCode(code, language, id)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Review API error:', JSON.stringify(error, null, 2))
    const message = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}
