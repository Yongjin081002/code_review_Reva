'use client'

import { useState } from 'react'
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter'
import js from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript'
import ts from 'react-syntax-highlighter/dist/esm/languages/hljs/typescript'
import python from 'react-syntax-highlighter/dist/esm/languages/hljs/python'
import java from 'react-syntax-highlighter/dist/esm/languages/hljs/java'
import cpp from 'react-syntax-highlighter/dist/esm/languages/hljs/cpp'
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import { Language } from '@/types'

SyntaxHighlighter.registerLanguage('javascript', js)
SyntaxHighlighter.registerLanguage('typescript', ts)
SyntaxHighlighter.registerLanguage('python', python)
SyntaxHighlighter.registerLanguage('java', java)
SyntaxHighlighter.registerLanguage('cpp', cpp)

const LANG_MAP: Record<Language, string> = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  java: 'java',
  cpp: 'cpp',
}

interface CodeBlockProps {
  code: string
  language: Language
  title?: string
  copyable?: boolean
}

export default function CodeBlock({ code, language, title, copyable = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-[#1E1E1E]">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#161616] border-b border-[#1E1E1E]">
        <span className="text-sm text-[#6B7280] font-medium">{title ?? language}</span>
        {copyable && (
          <button
            onClick={handleCopy}
            className="text-xs px-3 py-1 rounded-lg bg-[#1A1A1A] border border-[#2A2A2A] text-[#9CA3AF] hover:text-white hover:border-[#374151] transition-colors"
          >
            {copied ? '복사됨 ✓' : '복사'}
          </button>
        )}
      </div>
      <SyntaxHighlighter
        language={LANG_MAP[language]}
        style={atomOneDark}
        showLineNumbers
        customStyle={{
          margin: 0,
          padding: '1rem',
          background: '#0D0D0D',
          fontSize: '0.8rem',
          lineHeight: '1.6',
          maxHeight: '400px',
          overflow: 'auto',
        }}
        lineNumberStyle={{ color: '#374151', minWidth: '2.5em' }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
