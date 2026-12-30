import { For } from 'bingox'
import { t } from '../state'
import {
  Grid,
  Card,
  Tag,
  Avatar,
  Space,
  Button,
  Calendar,
  Form,
  Input,
  Switch,
  Checkbox,
  Message,
  Empty,
  Progress,
} from '../../ui'
import { BellIcon, LeftIcon, PlusIcon, RightIcon } from '@bingox/ui/icons'

export function KanbanBlockExample() {
  const columns = [t('待开始', 'Backlog'), t('进行中', 'In progress'), t('已完成', 'Done')]
  let cards = [
    { id: 1, title: t('完善文档', 'Write docs'), who: 'Lee', col: 0 },
    { id: 2, title: t('验收表格', 'Check tables'), who: 'Kai', col: 1 },
    { id: 3, title: t('整理图标', 'Sort icons'), who: 'Alex', col: 2 },
  ]
  const controls = new Map<number, HTMLElement>()
  function move(id: number, col: number) {
    const card = cards.find((c) => c.id === id)
    if (!card || col < 0 || col >= columns.length) return
    cards = cards.map((c) => (c.id === id ? { ...c, col } : c))
    queueMicrotask(() => {
      const buttons = controls.get(id)?.querySelectorAll('button')
      const next = buttons?.[col > card.col ? 1 : 0]
      const available = next?.disabled ? controls.get(id)?.querySelector('button:enabled') : next
      if (available instanceof HTMLElement) available.focus()
    })
  }
  return (
    <Grid minWidth={190}>
      {columns.map((label, i) => (
        <Card variant="flat">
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
              <strong>{label}</strong>
              <Tag>{cards.filter((c) => c.col === i).length}</Tag>
            </div>
            {cards
              .filter((c) => c.col === i)
              .map((c) => (
                <Card>
                  <div
                    ref={(el) => {
                      controls.set(c.id, el)
                    }}
                    style={{ display: 'grid', gap: '16px', minWidth: '0' }}
                  >
                    <strong>{c.title}</strong>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}
                    >
                      <Avatar name={c.who} />
                      <Space gap={4}>
                        <Button
                          icon={LeftIcon}
                          size="xs"
                          variant="default"
                          label={t('后退 ', 'Move back ') + c.title}
                          disabled={!i}
                          onClick={() => move(c.id, i - 1)}
                        />
                        <Button
                          icon={RightIcon}
                          size="xs"
                          variant="soft"
                          label={t('推进 ', 'Advance ') + c.title}
                          disabled={i === 2}
                          onClick={() => move(c.id, i + 1)}
                        />
                      </Space>
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        </Card>
      ))}
    </Grid>
  )
}
export function ScheduleBlockExample() {
  let date = '2026-12-08'
  let drafts: Record<string, string> = {}
  const title = () => drafts[date] ?? ''
  const edit = (text: string) => (drafts = { ...drafts, [date]: text })
  let events = [
    { date, title: t('设计评审', 'Design review') },
    { date: '2026-12-11', title: t('发布准备', 'Release prep') },
  ]
  return (
    <Grid minWidth={270}>
      <Calendar bind:value={date} marked={events.map((e) => e.date)} />
      <Card title={date}>
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          {events.some((e) => e.date === date) ? (
            events.filter((e) => e.date === date).map((e) => <Tag dot>{e.title}</Tag>)
          ) : (
            <span>{t('暂无安排', 'No events')}</span>
          )}
          <Form
            onSubmit={() => {
              if (!date || !title().trim()) return
              events = [...events, { date, title: title().trim() }]
              edit('')
            }}
          >
            <Input
              value={title()}
              onUpdateValue={edit}
              label={t('新增日程', 'New event')}
              placeholder={t('日程名称', 'Event title')}
              maxLength={48}
            />
            <Button icon={PlusIcon} type="submit" disabled={!title().trim() || !date}>
              {t('加入日程', 'Add event')}
            </Button>
          </Form>
        </div>
      </Card>
    </Grid>
  )
}
export function TasksBlockExample() {
  let nextId = 2
  let rows = [
    { id: 1, title: t('确认需求', 'Review scope'), done: true },
    { id: 2, title: t('制作原型', 'Prepare prototype'), done: false },
  ]
  let draft = '',
    only = false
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
        <strong>{t('未完成 ', 'Open ') + rows.filter((r) => !r.done).length}</strong>
        <Switch bind:value={only}>{t('隐藏已完成', 'Hide completed')}</Switch>
      </div>
      <For each={rows.filter((r) => !only || !r.done)} by={(r) => r.id}>
        {(read) => (
          <Checkbox
            card
            value={read().done}
            onUpdateValue={(done) =>
              (rows = rows.map((x) => (x.id === read().id ? { ...x, done } : x)))
            }
          >
            {read().title}
          </Checkbox>
        )}
      </For>
      {only && rows.every((r) => r.done) && (
        <Message tone="success">{t('任务已全部完成', 'All caught up')}</Message>
      )}
      <Form
        layout="inline"
        onSubmit={() => {
          if (draft.trim()) {
            rows = [...rows, { id: ++nextId, title: draft.trim(), done: false }]
            draft = ''
          }
        }}
      >
        <Input
          label={t('任务名称', 'Task')}
          placeholder={t('输入新任务', 'New task')}
          bind:value={draft}
        />
        <Button type="submit" disabled={!draft.trim()} icon={PlusIcon}>
          {t('添加任务', 'Add task')}
        </Button>
      </Form>
    </div>
  )
}
export function InboxBlockExample() {
  const messages = [
    t('有人在评审中提到了你', 'You were mentioned in a review'),
    t('月度报告已生成', 'Monthly report is ready'),
    t('新成员加入工作区', 'New teammate joined'),
  ]
  let read = [messages[2]],
    only = false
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
        <Space>
          <Tag>{t('未读 ', 'Unread ') + (messages.length - read.length)}</Tag>
          <Checkbox bind:value={only}>{t('只看未读', 'Unread only')}</Checkbox>
        </Space>
        <Button
          variant="text"
          disabled={read.length === messages.length}
          onClick={() => (read = [...messages])}
        >
          {t('全部已读', 'Mark all read')}
        </Button>
      </div>
      {messages
        .filter((m) => !only || !read.includes(m))
        .map((m) => (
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
              <BellIcon />
              <span style={{ color: read.includes(m) ? 'var(--bx-muted)' : 'var(--bx-text)' }}>
                {m}
              </span>
            </Space>
            <Button
              size="sm"
              variant="default"
              onClick={() => (read = read.includes(m) ? read.filter((x) => x !== m) : [...read, m])}
            >
              {read.includes(m) ? t('标为未读', 'Mark unread') : t('标为已读', 'Mark read')}
            </Button>
          </div>
        ))}
      {only && messages.length === read.length && (
        <Empty title={t('已读完所有消息', 'Inbox clear')} />
      )}
    </div>
  )
}
export function ChatBlockExample() {
  let replies: string[] = []
  let draft = ''
  return (
    <Card title={t('设计小组', 'Design team')}>
      <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
        <Space>
          <Avatar name="Kai" />
          {t('评审会改到周三可以吗？', 'Can we move the review to Wednesday?')}
        </Space>
        <div role="log" style={{ display: 'grid', justifyItems: 'end', gap: '8px' }}>
          {replies.map((r) => (
            <span
              style={{
                background: 'var(--bx-primary-soft)',
                padding: '8px 12px',
                borderRadius: '10px',
                maxWidth: '90%',
                overflowWrap: 'anywhere',
              }}
            >
              {r}
            </span>
          ))}
        </div>
        <Space>
          {[t('可以，下午见', 'Yes, see you then'), t('我再确认一下', 'Let me check')].map((r) => (
            <Button variant="default" size="sm" onClick={() => (draft = r)}>
              {r}
            </Button>
          ))}
        </Space>
        <Form
          onSubmit={() => {
            if (draft.trim()) {
              replies = [...replies, draft.trim()]
              draft = ''
            }
          }}
        >
          <Input
            label={t('发送消息', 'Message')}
            bind:value={draft}
            placeholder={t('输入消息…', 'Write a message…')}
            maxLength={240}
          />
          <Space>
            <Button type="submit" disabled={!draft.trim()}>
              {t('发送', 'Send')}
            </Button>
            <Button
              variant="text"
              disabled={!replies.length}
              onClick={() => (replies = replies.slice(0, -1))}
            >
              {t('撤回', 'Undo send')}
            </Button>
          </Space>
        </Form>
      </div>
    </Card>
  )
}
export function PollBlockExample() {
  const times = ['10:00', '14:30', '16:00'],
    votes = [3, 5, 2]
  let choice = -1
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
        <strong>{t('周三项目复盘', 'Wednesday retrospective')}</strong>
        <Tag>{choice < 0 ? t('单选', 'Single choice') : t('已投票', 'Voted')}</Tag>
      </div>
      {times.map((hour, i) => (
        <div style={{ display: 'grid', gap: '8px' }}>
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
              size="sm"
              variant={choice === i ? 'primary' : 'default'}
              onClick={() => (choice = i)}
            >
              {hour}
            </Button>
            <strong>
              {votes[i] + Number(choice === i)}
              {t(' 票', ' votes')}
            </strong>
          </div>
          <Progress
            label={hour}
            value={votes[i] + Number(choice === i)}
            max={choice < 0 ? 10 : 11}
            showValue={false}
          />
        </div>
      ))}
    </div>
  )
}
