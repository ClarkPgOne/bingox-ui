import { t } from '../state'
import {
  Segmented,
  Input,
  Space,
  EditableText,
  Empty,
  Tag,
  Textarea,
  Card,
  Button,
  Switch,
  Avatar,
  Form,
  Table,
} from '../../ui'
import { FileIcon, SearchIcon, StarIcon } from '@bingox/ui/icons'

export function FilesBlockExample() {
  let folder = '1',
    query = ''
  let files = [
    { id: 1, folder: '1', name: 'Roadmap.md' },
    { id: 2, folder: '1', name: 'Guide.pdf' },
    { id: 3, folder: '2', name: 'Logo.svg' },
  ]
  const visible = () =>
    files.filter((f) => f.folder === folder && f.name.toLowerCase().includes(query.toLowerCase()))
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <Segmented
          label={t('目录', 'Directory')}
          value={folder}
          onUpdateValue={(v) => {
            folder = v
            query = ''
          }}
          options={[
            { label: t('文档', 'Docs'), value: '1' },
            { label: t('设计', 'Design'), value: '2' },
          ]}
        />
        <Input
          label={t('搜索文件', 'Find file')}
          icon={SearchIcon}
          placeholder={t('查找文件名', 'Filename')}
          bind:value={query}
          clearable
        />
      </div>
      {visible().map((f) => (
        <Space>
          <FileIcon />
          <EditableText
            label={t('重命名', 'Rename') + f.name}
            value={f.name}
            validate={(v) =>
              !v.trim() ||
              files.some((o) => o.id !== f.id && o.folder === folder && o.name === v.trim())
                ? t('名称为空或已存在', 'Empty or duplicate name')
                : ''
            }
            onUpdateValue={(name) =>
              (files = files.map((o) => (o.id === f.id ? { ...o, name: name.trim() } : o)))
            }
          />
        </Space>
      ))}
      {!visible().length && <Empty title={t('没有匹配文件', 'No files found')} />}
    </div>
  )
}
export function EditorBlockExample() {
  let title = t('本周更新', 'Weekly update'),
    body = t('新增了团队日程和报表导出。', 'Team calendars and CSV reports are now available.'),
    mode = 'edit',
    saved = ''
  const snapshot = () => JSON.stringify([title, body])
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <Segmented
          label={t('模式', 'Mode')}
          bind:value={mode}
          options={[
            { label: t('编辑', 'Write'), value: 'edit' },
            { label: t('预览', 'Preview'), value: 'view' },
          ]}
        />
        <Tag tone={saved === snapshot() ? 'success' : 'neutral'}>
          {saved === snapshot() ? t('草稿已保存', 'Draft saved') : t('尚未保存', 'Unsaved')}
        </Tag>
      </div>
      {mode === 'edit' ? (
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          <Input
            label={t('标题', 'Title')}
            bind:value={title}
            placeholder={t('文章标题', 'Article title')}
          />
          <Textarea
            bind:value={body}
            rows={4}
            maxLength={500}
            showCount
            label={t('正文', 'Body')}
          />
        </div>
      ) : (
        <Card title={title}>
          <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{body}</div>
        </Card>
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <Button
          disabled={!title.trim() || !body.trim() || saved === snapshot()}
          onClick={() => (saved = snapshot())}
        >
          {t('保存草稿', 'Save draft')}
        </Button>
        <Button
          variant="default"
          disabled={!saved || saved === snapshot()}
          onClick={() => {
            const draft = JSON.parse(saved)
            title = draft[0]
            body = draft[1]
          }}
        >
          {t('恢复草稿', 'Restore draft')}
        </Button>
      </div>
    </div>
  )
}
export function ArticlesBlockExample() {
  const docs = [
    {
      title: t('开始使用', 'Getting started'),
      text: t(
        '在工作台创建项目，然后从成员页邀请同事。',
        'Create a project and invite teammates from Members.',
      ),
    },
    {
      title: t('如何导出报表', 'Export a report'),
      text: t(
        '在报表页选择季度，点击导出 CSV。',
        'Choose a quarter on Reports and select Export CSV.',
      ),
    },
    {
      title: t('调整权限', 'Change permissions'),
      text: t('在权限矩阵选择角色并保存。', 'Choose a role in the permissions matrix and save.'),
    },
  ]
  let query = '',
    active = '',
    only = false
  let saved: string[] = []
  const visible = () =>
    docs.filter(
      (d) =>
        (d.title + d.text).toLowerCase().includes(query.trim().toLowerCase()) &&
        (!only || saved.includes(d.title)),
    )
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <Input
          icon={SearchIcon}
          clearable
          label={t('搜索知识库', 'Find article')}
          placeholder={t('搜索标题或正文', 'Search articles')}
          bind:value={query}
        />
        <Switch bind:value={only}>{t('我的收藏', 'Bookmarks')}</Switch>
      </div>
      {visible().map((d) => (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <Button
              variant="text"
              icon={active === d.title ? 'up' : 'down'}
              onClick={() => (active = active === d.title ? '' : d.title)}
            >
              {d.title}
            </Button>
            <Button
              icon={StarIcon}
              size="sm"
              variant={saved.includes(d.title) ? 'soft' : 'default'}
              onClick={() =>
                (saved = saved.includes(d.title)
                  ? saved.filter((v) => v !== d.title)
                  : [...saved, d.title])
              }
            >
              {saved.includes(d.title) ? t('已收藏', 'Saved') : t('收藏', 'Save')}
            </Button>
          </div>
          {active === d.title && <Card variant="flat">{d.text}</Card>}
        </div>
      ))}
      {!visible().length && <Empty title={t('暂无文章', 'No articles')} />}
    </div>
  )
}
export function CommentsBlockExample() {
  let threads = [
    {
      name: 'Lin',
      body: t('能补充移动端示例吗？', 'Could we add a mobile example?'),
      replies: [] as string[],
    },
  ]
  let parent = -1
  let drafts: Record<number, string> = {}
  const draft = () => drafts[parent] ?? ''
  const edit = (text: string) => (drafts = { ...drafts, [parent]: text })
  const refs = {} as { root: HTMLDivElement }
  function compose(index: number) {
    parent = index
    queueMicrotask(() => refs.root.querySelector('textarea')?.focus())
  }
  return (
    <div
      ref={(el) => {
        refs.root = el
      }}
      style={{ display: 'grid', gap: '16px', minWidth: '0' }}
    >
      {threads.map((r, i) => (
        <Card>
          <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <Space>
                <Avatar name={r.name} />
                <strong>{r.name}</strong>
              </Space>
              <Button variant="text" size="sm" onClick={() => compose(i)}>
                {t('回复', 'Reply')}
              </Button>
            </div>
            <span>{r.body}</span>
            {r.replies.map((reply) => (
              <div style={{ borderLeft: '3px solid var(--bx-line)', paddingLeft: '14px' }}>
                {t('我 · ', 'Me · ') + reply}
              </div>
            ))}
          </div>
        </Card>
      ))}
      <Form
        onSubmit={() => {
          const text = draft().trim()
          if (!text) return
          threads =
            parent < 0
              ? [...threads, { name: t('我', 'Me'), body: text, replies: [] }]
              : threads.map((r, i) => (i === parent ? { ...r, replies: [...r.replies, text] } : r))
          edit('')
          compose(-1)
        }}
      >
        {parent >= 0 && (
          <Tag onClose={() => compose(-1)}>
            {t('回复 ', 'Reply to ') + (threads[parent]?.name ?? '')}
          </Tag>
        )}
        <Textarea
          label={t('评论', 'Comment')}
          placeholder={t('写下你的想法', 'Write a comment')}
          rows={2}
          value={draft()}
          onUpdateValue={edit}
        />
        <Button type="submit" disabled={!draft().trim()}>
          {parent < 0 ? t('发表评论', 'Post comment') : t('发送回复', 'Post reply')}
        </Button>
      </Form>
    </div>
  )
}
export function ImportBlockExample() {
  let raw = 'Studio,6\nStarter,2\nPro,?',
    done = 0
  const parse = () =>
    raw
      .trim()
      .split(/\r?\n/)
      .map((line) => {
        const parts = line.split(',').map((s) => s.trim())
        return {
          name: parts[0],
          qty: parts[1] || '',
          valid: parts.length === 2 && !!parts[0] && /^[1-9]\d{0,5}$/.test(parts[1]),
        }
      })
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <Textarea
        label={t('导入数据', 'Import data')}
        rows={3}
        value={raw}
        onUpdateValue={(v) => {
          raw = v
          done = 0
        }}
      />
      <Table
        caption={t('导入预览', 'Import preview')}
        columns={[t('名称', 'Name'), t('数量', 'Units'), t('校验', 'Check')]}
        rows={parse().map((r) => [
          r.name,
          r.qty,
          <Tag tone={r.valid ? 'success' : 'danger'}>
            {r.valid ? t('通过', 'Valid') : t('检查格式', 'Check format')}
          </Tag>,
        ])}
      />
      <Button
        disabled={!!done || parse().some((r) => !r.valid)}
        onClick={() => (done = parse().length)}
      >
        {done ? t('已导入 ', 'Imported ') + done : t('确认导入', 'Import rows')}
      </Button>
    </div>
  )
}
