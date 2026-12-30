import { t } from '../state'
import {
  Space,
  Button,
  Collapse,
  Dialog,
  Result,
  Form,
  Grid,
  Field,
  Input,
  Select,
  Textarea,
  Card,
  Message,
  Tag,
  Carousel,
  Avatar,
  Empty,
  Timeline,
} from '../../ui'
import { ArrowIcon, LayersIcon, MailIcon, SearchIcon } from '@bingox/ui/icons'

export function HeroBlockExample() {
  let open = false,
    trial = false
  return (
    <div
      style={{
        background: 'var(--bx-primary-soft)',
        padding: 'clamp(18px,5vw,46px)',
        borderRadius: '14px',
      }}
    >
      <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
        <Space>
          <LayersIcon />
          <strong>Studio</strong>
        </Space>
        <strong
          style={{ fontSize: 'clamp(24px,4vw,38px)', lineHeight: '1.2', letterSpacing: '-0.03em' }}
        >
          {t('让每一次交付都有记录', 'Track every handoff')}
        </strong>
        <span>
          {t(
            '把项目进度、评审意见和交付文件集中在一个工作区。',
            'Manage projects, reviews and files in one shared workspace.',
          )}
        </span>
        <Space>
          <Button icon={ArrowIcon} iconPosition="end" onClick={() => (trial = true)}>
            {t('体验工作区', 'Try workspace')}
          </Button>
          <Button variant="default" onClick={() => (open = !open)}>
            {open ? t('收起导览', 'Hide tour') : t('功能导览', 'Feature tour')}
          </Button>
        </Space>
        {open && (
          <Collapse
            accordion
            defaultValue={[0]}
            items={[
              {
                title: t('项目看板', 'Boards'),
                content: t(
                  '按进度分列任务，随时了解负责人。',
                  'Group tasks by status and see owners.',
                ),
              },
              {
                title: t('交付历史', 'History'),
                content: t('按时间查看版本与反馈。', 'Review versions and feedback over time.'),
              },
            ]}
          />
        )}
        <Dialog title={t('体验工作区', 'Try workspace')} bind:open={trial}>
          <Result
            title={t('示例空间已就绪', 'Demo workspace ready')}
            detail={t('3 个项目 · 5 位成员', '3 projects · 5 members')}
          />
        </Dialog>
      </div>
    </div>
  )
}
export function ContactBlockExample() {
  let email = '',
    topic = t('团队采购', 'Team plans'),
    note = '',
    sent = false
  return (
    <div>
      {sent ? (
        <Result tone="success" title={t('咨询摘要', 'Lead summary')} detail={email + ' · ' + topic}>
          <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
            <span>{note}</span>
            <Button variant="default" onClick={() => (sent = false)}>
              {t('返回修改', 'Edit request')}
            </Button>
          </div>
        </Result>
      ) : (
        <Form
          onSubmit={() => {
            if (note.trim()) sent = true
          }}
        >
          <Grid minWidth={215}>
            <Field label={t('工作邮箱', 'Work email')}>
              <Input
                type="email"
                required
                name="email"
                bind:value={email}
                placeholder="kai@example.com"
              />
            </Field>
            <Field label={t('咨询方向', 'Topic')}>
              <Select
                label={t('方向', 'Topic')}
                bind:value={topic}
                options={[
                  t('团队采购', 'Team plans'),
                  t('技术支持', 'Technical support'),
                  t('商务合作', 'Partnerships'),
                ].map((label) => ({ value: label, label }))}
              />
            </Field>
          </Grid>
          <Textarea
            label={t('咨询内容', 'Request')}
            rows={3}
            placeholder={t('介绍你的需求', 'How can we help?')}
            required
            maxLength={200}
            showCount
            bind:value={note}
          />
          <Button type="submit" disabled={!note.trim()}>
            {t('预览咨询', 'Preview inquiry')}
          </Button>
        </Form>
      )}
    </div>
  )
}
export function NewsletterBlockExample() {
  let email = '',
    interval = t('每月', 'Monthly'),
    on = false
  return (
    <Card variant="flat" title={t('产品更新简报', 'Product digest')}>
      {on ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <Message tone="success">{email + ' · ' + interval}</Message>
          <Button variant="default" onClick={() => (on = false)}>
            {t('取消订阅', 'Unsubscribe')}
          </Button>
        </div>
      ) : (
        <Form onSubmit={() => (on = true)}>
          <Space>
            {[t('每周', 'Weekly'), t('每月', 'Monthly')].map((f) => (
              <Tag selected={interval === f} onSelect={() => (interval = f)}>
                {f}
              </Tag>
            ))}
          </Space>
          <Grid minWidth={190}>
            <Input
              type="email"
              name="email"
              required
              icon={MailIcon}
              label={t('订阅邮箱', 'Email')}
              bind:value={email}
              placeholder="you@example.com"
            />
            <Button type="submit">{t('模拟订阅', 'Simulate signup')}</Button>
          </Grid>
        </Form>
      )}
    </Card>
  )
}
export function TestimonialsBlockExample() {
  const quotes = [
    {
      name: 'Kai · Studio',
      quote: t(
        '我们现在用同一个看板跟踪每一次设计交付。',
        'We track every design handoff on a shared board.',
      ),
    },
    {
      name: 'Ana · Cloud',
      quote: t(
        '通过渠道分布，我们可以一起讨论下周的推广计划。',
        'The channel report helps us plan next week together.',
      ),
    },
    {
      name: 'Lin · Paper',
      quote: t(
        '审核意见和采购申请终于能在同一页查看了。',
        'We can review comments and purchase requests together.',
      ),
    },
  ]
  let index = 0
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
        <strong>{t('团队故事 · 示例', 'Team stories · Demo')}</strong>
        <small>{index + 1} / 3</small>
      </div>
      <Carousel
        loop
        label={t('示例案例', 'Example stories')}
        bind:value={index}
        items={quotes.map((q) => (
          <div style={{ padding: '16px 32px' }}>
            <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
              <strong>{q.quote}</strong>
              <Space>
                <Avatar name={q.name} />
                {q.name}
              </Space>
            </div>
          </div>
        ))}
      />
    </div>
  )
}
export function FaqBlockExample() {
  const topics = [
    {
      title: t('支持哪些付款方式？', 'How can I pay?'),
      content: t(
        '个人计划支持月付和年付，团队计划可申请对公付款。',
        'Individual plans are monthly or annual. Teams can request invoicing.',
      ),
    },
    {
      title: t('如何邀请新成员？', 'How can I invite a teammate?'),
      content: t(
        '在团队管理中选择邀请，填写成员邮箱。',
        'Select Invite under Team and enter an email.',
      ),
    },
    {
      title: t('可以取消订阅吗？', 'Can I cancel?'),
      content: t('可在订阅管理中关闭自动续费。', 'Turn off renewals in Billing.'),
    },
  ]
  let query = '',
    expanded = [0]
  const matches = () =>
    topics.filter((r) => (r.title + r.content).toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <Input
        icon={SearchIcon}
        clearable
        label={t('搜索问题', 'Search questions')}
        placeholder={t('搜索问题或答案', 'Search questions or answers')}
        value={query}
        onUpdateValue={(v) => {
          query = v
          expanded = []
        }}
      />
      {matches().length ? (
        <Collapse accordion bind:value={expanded} items={matches()} />
      ) : (
        <Empty title={t('没有相关问题', 'No matching questions')} />
      )}
    </div>
  )
}
export function TicketsBlockExample() {
  let closed = false,
    draft = ''
  let events = [
    { title: t('提交工单', 'Opened'), detail: t('导出的文件在哪里？', 'Where is my export?') },
    { title: t('客服回复', 'Support'), detail: t('请查看下载记录。', 'Check your downloads.') },
  ]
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
        <strong>{t('工单', 'Ticket')} #248</strong>
        <Tag tone={closed ? 'neutral' : 'primary'} dot>
          {closed ? t('已关闭', 'Closed') : t('处理中', 'In progress')}
        </Tag>
      </div>
      <Timeline items={events} />
      {!closed && (
        <Textarea
          rows={2}
          label={t('补充说明', 'Reply')}
          placeholder={t('追加说明', 'Add a reply')}
          bind:value={draft}
        />
      )}
      <Space>
        {!closed && (
          <Button
            disabled={!draft.trim()}
            onClick={() => {
              events = [...events, { title: t('我的回复', 'My reply'), detail: draft.trim() }]
              draft = ''
            }}
          >
            {t('回复工单', 'Reply')}
          </Button>
        )}
        <Button
          variant="default"
          onClick={() => {
            closed = !closed
            events = [
              ...events,
              { title: closed ? t('已关闭', 'Closed') : t('重新打开', 'Reopened'), detail: '' },
            ]
          }}
        >
          {closed ? t('重新打开', 'Reopen') : t('关闭工单', 'Close ticket')}
        </Button>
      </Space>
    </div>
  )
}
