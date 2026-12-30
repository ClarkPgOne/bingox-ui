import { onCleanup } from 'bingox'
import { CheckIcon, CodeIcon, CopyIcon, DownIcon, UpIcon } from '@bingox/ui/icons'
import { t } from './state'

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const el = document.createElement('textarea')
    el.value = text
    el.style.cssText = 'position:fixed;opacity:0'
    document.body.append(el)
    el.select()
    try {
      return document.execCommand('copy')
    } finally {
      el.remove()
    }
  }
}
function highlight(text: string) {
  const pieces = text.split(
    /("[^"\n]*"|'[^'\n]*'|\b(?:import|export|from|function|let|const|return|true|false|npm)\b|\b[A-Z]\w*\b|\b\d+(?:px)?\b|--bx-[a-z-]+)/g,
  )
  return pieces.map((word, i) =>
    i % 2 ? (
      <span class={/^['"]/.test(word) ? 'str' : /^[A-Z]/.test(word) ? 'fn' : 'kw'}>{word}</span>
    ) : (
      word
    ),
  )
}

export function Code(p: { text: string; lang?: string; sampleId?: string }) {
  let status = ''
  let visible = !p.sampleId
  let timer: ReturnType<typeof setTimeout> | undefined
  async function run() {
    const ok = await copy(p.text)
    if (!ok) visible = true
    status = ok ? t('已复制', 'Copied') : t('请手动复制', 'Select to copy')
    clearTimeout(timer)
    timer = setTimeout(() => (status = ''), 1800)
  }
  onCleanup(() => clearTimeout(timer))
  return (
    <div class="code">
      <div>
        {p.sampleId ? (
          <button
            class="view-code"
            aria-expanded={visible}
            aria-controls={p.sampleId + '-source'}
            onClick={() => (visible = !visible)}
          >
            <CodeIcon size={16} />
            {visible ? t('收起代码', 'Hide code') : t('查看代码', 'View code')}
            {visible ? <UpIcon size={13} /> : <DownIcon size={13} />}
          </button>
        ) : (
          <span>{p.lang ?? 'TSX'}</span>
        )}
        <button class="copy-code" onClick={run} aria-live="polite">
          {status ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
          {status || t('复制代码', 'Copy code')}
        </button>
        {!p.sampleId && (
          <button
            class="fold-code"
            aria-label={visible ? t('收起代码', 'Collapse code') : t('展开代码', 'Expand code')}
            aria-expanded={visible}
            onClick={() => (visible = !visible)}
          >
            {visible ? <UpIcon size={16} /> : <DownIcon size={16} />}
          </button>
        )}
      </div>
      <pre id={p.sampleId ? p.sampleId + '-source' : undefined} hidden={!visible} tabindex="0">
        <code>{visible && highlight(p.text)}</code>
      </pre>
    </div>
  )
}
