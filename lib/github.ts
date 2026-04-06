interface PRFile {
  filename: string
  patch?: string
  status: string
}

export async function extractPRCode(prUrl: string): Promise<string> {
  const match = prUrl.match(
    /github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/
  )
  if (!match) {
    throw new Error('Invalid GitHub PR URL')
  }

  const [, owner, repo, pullNumber] = match

  const headers: HeadersInit = {
    Accept: 'application/vnd.github.v3+json',
  }

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`
  }

  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/files`,
    { headers }
  )

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.statusText}`)
  }

  const files: PRFile[] = await response.json()

  const codeSnippets = files
    .filter((f) => f.patch && f.status !== 'removed')
    .map((f) => `// File: ${f.filename}\n${f.patch}`)
    .join('\n\n')

  if (!codeSnippets) {
    throw new Error('No code changes found in this PR')
  }

  return codeSnippets
}
