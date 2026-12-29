// The site and the downloadable package must produce identical, standalone code.
export function snippet(code: string, language: 'zh' | 'en') {
  return code.replace(/\bt\(\s*'([^']*)',\s*'([^']*)',?\s*\)/g, (_, zh, en) =>
    JSON.stringify(language === 'en' ? en : zh),
  )
}
