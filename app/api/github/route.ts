import { NextRequest, NextResponse } from 'next/server'
import { extractPRCode } from '@/lib/github'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { url } = body as { url: string }

    if (!url) {
      return NextResponse.json(
        { error: 'GitHub PR URL을 입력해주세요.' },
        { status: 400 }
      )
    }

    const code = await extractPRCode(url)

    return NextResponse.json({ code })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'PR 코드 추출에 실패했습니다.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
