import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Calendar,
  Card,
  Carousel,
  Checkbox,
  CodeBlock,
  Collapse,
  CopyButton,
  Countdown,
  Descriptions,
  FileCard,
  Image,
  Input,
  List,
  Pagination,
  Space,
  Statistic,
  Switch,
  Table,
  Tag,
  Timeline,
  Tree,
  Typography,
} from '../../ui'
import {
  BookIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  FileIcon,
  MailIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function TableDemo1Example() {
  let striped = true
  let bordered = true
  let compact = false
  return (
    <div style={{ display: 'grid', gap: '16px', width: '100%' }}>
      <Space gap={16}>
        <Switch bind:value={striped}>{t('斑马纹', 'Striped')}</Switch>
        <Switch bind:value={bordered}>{t('边框', 'Borders')}</Switch>
        <Switch bind:value={compact}>{t('紧凑', 'Compact')}</Switch>
      </Space>
      <Table
        caption={t('组件用量', 'Usage')}
        columns={[t('组件', 'Component'), t('次数', 'Uses')]}
        striped={striped}
        bordered={bordered}
        compact={compact}
        rows={[
          ['Button', 35],
          ['Table', 29],
          ['Select', 18],
          ['Input', 12],
          ['Tag', 7],
          ['Badge', 6],
        ]}
      />
    </div>
  )
}

export function TableDemo2Example() {
  let query = ''
  const rows = [
    ['Button', 35],
    ['Table', 29],
    ['Select', 18],
    ['Input', 12],
    ['Tag', 7],
    ['Badge', 6],
  ]
  return (
    <div style={{ display: 'grid', gap: '12px', width: '100%' }}>
      <Input
        icon={SearchIcon}
        clearable
        placeholder={t('按组件筛选', 'Filter components')}
        bind:value={query}
      />
      <Table
        caption={t('组件用量', 'Usage')}
        columns={[t('组件', 'Component'), t('次数', 'Uses')]}
        rows={rows.filter((row) =>
          String(row[0]).toLowerCase().includes(query.trim().toLowerCase()),
        )}
        sortable={[0, 1]}
        emptyText={t('没有匹配的组件', 'No matching components')}
      />
    </div>
  )
}

export function TableDemo3Example() {
  let selected = ['Li']
  const users = ['Li', 'Jo', 'Max']
  function toggle(name: string, picked: boolean) {
    selected = picked ? [...selected, name] : selected.filter((v) => v !== name)
  }
  return (
    <div style={{ display: 'grid', gap: '12px', width: '100%' }}>
      <Table
        caption={t('团队', 'Team')}
        columns={[t('选择', 'Select'), t('成员', 'Member')]}
        rows={users.map((name) => [
          <Checkbox
            label={name}
            value={selected.includes(name)}
            onUpdateValue={(checked) => toggle(name, checked)}
          />,
          name,
        ])}
      />
      <output>
        {t('已选 ', 'Selected ')}
        {selected.length} / {users.length}
      </output>
    </div>
  )
}

export function TableDemo4Example() {
  let page = 1
  const rows = [
    ['Button', 35],
    ['Table', 29],
    ['Select', 18],
    ['Input', 12],
    ['Tag', 7],
    ['Badge', 6],
  ]
  return (
    <Space vertical gap={18}>
      <Table
        caption={t('组件用量', 'Usage')}
        columns={[t('组件', 'Component'), t('次数', 'Uses')]}
        rows={rows.slice((page - 1) * 2, page * 2)}
      />
      <Pagination pages={Math.ceil(rows.length / 2)} bind:value={page} />
    </Space>
  )
}

export function TableDemo5Example() {
  return (
    <Table
      sticky
      striped
      caption={t('组件用量', 'Usage')}
      columns={[t('组件', 'Component'), t('次数', 'Uses')]}
      rows={Array.from({ length: 30 }, (_, i) => ['Item ' + (i + 1), (i + 1) * 6])}
      sortable={[0, 1]}
    />
  )
}

export function TableDemo6Example() {
  let users = ['Lin', 'Sarah', 'Jo']
  return (
    <Table
      caption={t('成员', 'Members')}
      columns={[t('成员', 'Members'), t('操作', 'Actions')]}
      rows={users.map((name) => [
        <Space>
          <Avatar size={24} name={name} />
          {name}
        </Space>,
        <Button size="sm" variant="ghost" onClick={() => (users = users.filter((v) => v !== name))}>
          {t('移除', 'Remove')}
        </Button>,
      ])}
    />
  )
}

export function CardDemo1Example() {
  return (
    <Space gap={16}>
      <Card>{t('边框', 'Border')}</Card>
      <Card variant="flat">{t('填充', 'Flat')}</Card>
      <Card variant="raised">{t('投影', 'Raised')}</Card>
      <Card variant="ghost">{t('透明', 'Ghost')}</Card>
    </Space>
  )
}

export function CardDemo2Example() {
  return (
    <Card
      hoverable
      title={t('山间日出', 'Sunrise')}
      cover={
        <Image
          src={
            'data:image/svg+xml,' +
            encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><rect width="200" height="110" fill="#dceaff"/><circle cx="135" cy="36" r="19" fill="#1d5ecb"/><path d="M0 96L58 25l82 85H0" fill="#14294a"/><path d="M80 110L166 52l34 30v28" fill="#578bd9"/></svg>',
            )
          }
          alt={t('蓝色山峦', 'Blue peaks')}
        />
      }
    >
      <Space>
        <Tag>SVG</Tag>
        <Typography variant="muted">200 × 110</Typography>
      </Space>
    </Card>
  )
}

export function CardDemo3Example() {
  let joined = false
  return (
    <Card
      title="BingoX Core"
      variant="raised"
      footer={
        <Button block variant={joined ? 'soft' : 'primary'} onClick={() => (joined = !joined)}>
          {joined ? t('已加入', 'Joined') : t('加入团队', 'Join team')}
        </Button>
      }
    >
      <Space>
        <Avatar name="BX" shape="square" />
        <span>
          {joined ? 9 : 8} {t('位成员', 'members')}
        </span>
      </Space>
    </Card>
  )
}

export function CardDemo4Example() {
  let pending = true
  return (
    <Space vertical gap={16}>
      <Card title={t('本月访问', 'Monthly visits')} loading={pending}>
        16,805
      </Card>
      <Switch bind:value={pending}>{t('加载中', 'Loading')}</Switch>
    </Space>
  )
}

export function TagDemo1Example() {
  return (
    <Space gap={12}>
      <Tag variant="solid">{t('实心', 'Solid')}</Tag>
      <Tag>{t('柔和', 'Soft')}</Tag>
      <Tag variant="outline">{t('描边', 'Outline')}</Tag>
      <Tag variant="plain">{t('纯文字', 'Plain')}</Tag>
    </Space>
  )
}

export function TagDemo2Example() {
  return (
    <Space vertical>
      {(['soft', 'solid', 'outline'] as const).map((variant) => (
        <Space>
          {(['primary', 'neutral', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
            <Tag variant={variant} tone={tone}>
              {tone}
            </Tag>
          ))}
        </Space>
      ))}
    </Space>
  )
}

export function TagDemo3Example() {
  const all = ['UI', 'API', 'Core']
  let tags = [...all]
  return (
    <Space>
      {tags.map((item) => (
        <Tag
          onClose={() => (tags = tags.filter((v) => v !== item))}
          closeLabel={t('移除 ', 'Remove ') + item}
        >
          {item}
        </Tag>
      ))}
      <Button variant="text" size="sm" onClick={() => (tags = [...all])}>
        {t('重置', 'Reset')}
      </Button>
    </Space>
  )
}

export function TagDemo4Example() {
  let values = ['JSX']
  function toggle(item: string) {
    values = values.includes(item) ? values.filter((v) => v !== item) : [...values, item]
  }
  return (
    <Space vertical>
      <Space>
        {['JSX', 'CSS', 'HTML', 'TS'].map((item) => (
          <Tag selected={values.includes(item)} onSelect={() => toggle(item)}>
            {item}
          </Tag>
        ))}
      </Space>
      <output>{values.join(' + ') || t('不限', 'Any')}</output>
    </Space>
  )
}

export function TagDemo5Example() {
  return (
    <Space>
      <Tag tone="success">
        <CheckIcon size={14} />
        {t('通过', 'Passed')}
      </Tag>
      <Tag variant="outline">
        <CodeIcon size={14} />
        BingoX
      </Tag>
      <Tag tone="neutral">
        <ClockIcon size={14} />
        30 min
      </Tag>
    </Space>
  )
}

export function AvatarDemo1Example() {
  return (
    <Space gap={18}>
      <Avatar name="BX" shape="square" size={56} />
      <Avatar name="BX" size={56} />
    </Space>
  )
}

export function AvatarDemo2Example() {
  return (
    <Space gap={16}>
      <Badge label={t('新消息', 'New message')}>
        <Avatar name="Li" tone="neutral" />
      </Badge>
      <Space vertical gap={2}>
        <strong>Li</strong>
        <Tag dot tone="success" variant="plain">
          {t('在线', 'Online')}
        </Tag>
      </Space>
    </Space>
  )
}

export function AvatarDemo3Example() {
  let name = 'Lin'
  return (
    <Space vertical>
      <Avatar name={name.trim() || '?'} size={60} />
      <Input label={t('姓名', 'Name')} bind:value={name} clearable />
    </Space>
  )
}

export function BadgeDemo1Example() {
  let count = 1
  return (
    <Space gap={24}>
      <Button
        variant="default"
        icon={MinusIcon}
        label={t('减少', 'Decrease')}
        disabled={!count}
        onClick={() => count--}
      />
      <Badge count={count} max={9}>
        <MailIcon size={26} />
      </Badge>
      <Button icon={PlusIcon} label={t('增加', 'Increase')} onClick={() => count++} />
    </Space>
  )
}

export function BadgeDemo2Example() {
  let unread = true
  return (
    <Space gap={18}>
      <Badge count={unread ? undefined : 0} label={t('未读', 'Unread')}>
        <Avatar name="BX" />
      </Badge>
      <Button variant="soft" onClick={() => (unread = !unread)}>
        {unread ? t('标为已读', 'Mark read') : t('标为未读', 'Mark unread')}
      </Button>
    </Space>
  )
}

export function TreeDemo1Example() {
  return (
    <Tree
      nodes={[
        {
          label: 'BingoX',
          children: [
            { label: 'src', children: [{ label: 'App.tsx' }, { label: 'style.css' }] },
            { label: 'public', children: [{ label: 'logo.svg' }] },
            { label: 'index.html' },
          ],
        },
      ]}
    />
  )
}

export function TreeDemo2Example() {
  let query = ''
  const files = ['Button.tsx', 'Tag.tsx', 'Input.tsx', 'style.css']
  return (
    <Space vertical>
      <Input
        clearable
        icon={SearchIcon}
        placeholder={t('搜索文件', 'Search files')}
        bind:value={query}
      />
      <Tree
        nodes={files
          .filter((file) => file.toLowerCase().includes(query.toLowerCase()))
          .map((label) => ({ label }))}
      />
    </Space>
  )
}

export function StatisticExample() {
  return <Statistic title={t('访问量', 'Page views')} value={12680} trend={12.8} />
}

export function StatisticDemo2Example() {
  return <Statistic title={t('总计', 'Total')} value={1234.5} prefix="¥" precision={2} />
}

export function StatisticDemo3Example() {
  return (
    <Space gap={24}>
      <Statistic title={t('请求量', 'Requests')} compact value={1752800} />
      <Statistic title={t('响应时间', 'Response')} value={84} trend={-9} suffix="ms" />
    </Space>
  )
}

export function DescriptionsExample() {
  return (
    <Descriptions
      items={[
        { label: t('项目', 'Project'), value: 'BingoX UI' },
        { label: t('状态', 'State'), value: <Tag tone="success">Stable</Tag> },
      ]}
    />
  )
}

export function DescriptionsDemo2Example() {
  return (
    <Descriptions
      columns={2}
      vertical
      items={[
        { label: t('项目', 'Project'), value: 'BingoX UI' },
        { label: t('状态', 'State'), value: <Tag tone="success">Stable</Tag> },
      ]}
    />
  )
}

export function DescriptionsDemo3Example() {
  return (
    <Descriptions
      bordered
      items={[
        ...[
          { label: t('项目', 'Project'), value: 'BingoX UI' },
          { label: t('状态', 'State'), value: <Tag tone="success">Stable</Tag> },
        ],
        { label: t('语言', 'Language'), value: 'TypeScript' },
      ]}
    />
  )
}

export function TimelineExample() {
  return (
    <Timeline
      items={[
        { title: t('已创建', 'Created'), time: '09:30', tone: 'success' },
        { title: t('审核中', 'Review'), time: '10:20' },
      ]}
    />
  )
}

export function TimelineDemo2Example() {
  return (
    <Timeline
      reverse
      items={[
        { title: t('已创建', 'Created'), time: '09:30', tone: 'success' },
        { title: t('审核中', 'Review'), time: '10:20' },

        { title: t('已发布', 'Published'), time: '11:45', tone: 'success' },
      ]}
    />
  )
}

export function TimelineDemo3Example() {
  return (
    <Timeline
      items={[
        { icon: FileIcon, title: t('提交文档', 'Document'), detail: 'README.md' },
        { title: t('等待确认', 'Pending'), tone: 'warning', icon: ClockIcon },
      ]}
    />
  )
}

export function CollapseExample() {
  return (
    <Collapse
      items={[
        { title: t('组件', 'Components'), content: 'Button · Input' },
        { title: t('主题', 'Themes'), content: 'Cobalt · Graphite' },
      ]}
    />
  )
}

export function CollapseDemo2Example() {
  return (
    <Collapse
      accordion
      defaultValue={[0]}
      items={[
        { title: t('组件', 'Components'), content: 'Button · Input' },
        { title: t('主题', 'Themes'), content: 'Cobalt · Graphite' },
      ]}
    />
  )
}

export function CollapseDemo3Example() {
  return (
    <Collapse
      plain
      defaultValue={[1]}
      items={[
        ...[
          { title: t('组件', 'Components'), content: 'Button · Input' },
          { title: t('主题', 'Themes'), content: 'Cobalt · Graphite' },
        ],
        { title: t('归档', 'Archive'), content: 'Archive', disabled: true },
      ]}
    />
  )
}

export function CarouselExample() {
  return <Carousel items={['BingoX UI', 'BingoX Motion', 'BingoX Core']} />
}

export function CarouselDemo2Example() {
  return (
    <Carousel
      loop={false}
      dots={false}
      items={[<Tag>TypeScript</Tag>, <Tag>CSS</Tag>, <Tag>HTML</Tag>]}
    />
  )
}

export function CarouselDemo3Example() {
  let slide = 0
  return (
    <Space vertical>
      <Carousel bind:value={slide} items={['Alpha', 'Beta', 'Stable']} />
      <Button size="sm" onClick={() => (slide = 0)}>
        {t('回到首项', 'First slide')}
      </Button>
    </Space>
  )
}

export function CalendarExample() {
  return <Calendar />
}

export function CalendarDemo2Example() {
  return <Calendar defaultValue="2027-04-02" marked={['2027-04-09', '2027-04-16', '2027-04-23']} />
}

export function CalendarWeekExample() {
  let date = '2027-04-12'
  return (
    <div style={{ display: 'grid', width: 'min(100%,290px)', gap: '14px' }}>
      <Calendar week bind:value={date} />
      <output>{date}</output>
    </div>
  )
}

export function CalendarDemo3Example() {
  let date = '2027-08-16'
  return (
    <Space vertical>
      <Calendar bind:value={date} weekStart={0} min="2027-08-06" max="2027-08-22" />
      <output>{date}</output>
    </Space>
  )
}

export function AvatarGroupExample() {
  return (
    <AvatarGroup
      items={[
        { name: 'Jo' },
        { name: 'Li', tone: 'success' },
        { name: 'An', tone: 'warning' },
        { name: 'Lu', tone: 'info' },
      ]}
    />
  )
}

export function AvatarGroupDemo2Example() {
  return (
    <AvatarGroup
      max={2}
      items={[
        { name: 'Jo' },
        { name: 'Li', tone: 'success' },
        { name: 'An', tone: 'warning' },
        { name: 'Lu', tone: 'info' },
      ]}
    />
  )
}

export function AvatarGroupDemo3Example() {
  return (
    <AvatarGroup
      shape="square"
      size={32}
      items={[
        { name: 'Jo' },
        { name: 'Li', tone: 'success' },
        { name: 'An', tone: 'warning' },
        { name: 'Lu', tone: 'info' },
      ]}
    />
  )
}

export function ListExample() {
  return (
    <List
      compact
      items={[
        { title: 'main.tsx', icon: FileIcon },
        { title: 'style.css', icon: FileIcon },
      ]}
    />
  )
}

export function ListDemo2Example() {
  return (
    <List
      bordered
      items={[
        {
          title: 'BingoX UI',
          detail: '@bingox/ui',
          extra: <CopyButton text="@bingox/ui" iconOnly />,
        },
        { title: 'BingoX', detail: 'bingox', extra: <CopyButton text="bingox" iconOnly /> },
      ]}
    />
  )
}

export function ListDemo3Example() {
  let item = ''
  const names = ['Button', 'Input', 'Select']
  return (
    <Space vertical>
      <List items={names.map((title) => ({ title }))} onSelect={(i) => (item = names[i])} />
      <output>{item}</output>
    </Space>
  )
}

export function ImageExample() {
  return (
    <Image
      src={
        'data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><rect width="200" height="110" fill="#dceaff"/><circle cx="135" cy="36" r="19" fill="#1d5ecb"/><path d="M0 96L58 25l82 85H0" fill="#14294a"/><path d="M80 110L166 52l34 30v28" fill="#578bd9"/></svg>',
        )
      }
      alt={t('蓝色山峦', 'Blue peaks')}
    />
  )
}

export function ImageDemo2Example() {
  return (
    <Image
      preview
      width={248}
      height={145}
      src={
        'data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><rect width="200" height="110" fill="#dceaff"/><circle cx="135" cy="36" r="19" fill="#1d5ecb"/><path d="M0 96L58 25l82 85H0" fill="#14294a"/><path d="M80 110L166 52l34 30v28" fill="#578bd9"/></svg>',
        )
      }
      alt={t('山间日出', 'Sunrise')}
    />
  )
}

export function ImageDemo3Example() {
  return (
    <Image
      fit="contain"
      width={188}
      height={188}
      src={
        'data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><rect width="200" height="110" fill="#dceaff"/><circle cx="135" cy="36" r="19" fill="#1d5ecb"/><path d="M0 96L58 25l82 85H0" fill="#14294a"/><path d="M80 110L166 52l34 30v28" fill="#578bd9"/></svg>',
        )
      }
      alt={t('风景', 'Landscape')}
    />
  )
}

export function CodeBlockExample() {
  return <CodeBlock language="TS" code="let count = 0" />
}

export function CodeBlockDemo2Example() {
  return <CodeBlock lineNumbers language="CSS" code={'.action {\n  color: var(--bx-primary);\n}'} />
}

export function CodeBlockDemo3Example() {
  return <CodeBlock copyable={false} language="Shell" code="npm run build" />
}

export function CountdownExample() {
  return <Countdown seconds={180} />
}

export function CountdownDemo2Example() {
  return <Countdown seconds={4310} showHours />
}

export function CountdownDemo3Example() {
  let paused = false
  let done = false
  return (
    <Space>
      <Countdown seconds={15} paused={paused} onFinish={() => (done = true)} />
      <Button disabled={done} onClick={() => (paused = !paused)}>
        {done ? t('结束', 'Finished') : paused ? t('继续', 'Resume') : t('暂停', 'Pause')}
      </Button>
    </Space>
  )
}

export function FileCardExample() {
  return <FileCard name="report.pdf" bytes={246800} />
}

export function FileCardDemo2Example() {
  let show = true
  return show ? (
    <FileCard name="release.zip" bytes={2370200} onRemove={() => (show = false)} />
  ) : (
    <Button variant="soft" onClick={() => (show = true)}>
      {t('恢复', 'Restore')}
    </Button>
  )
}

export function FileCardDemo3Example() {
  return <FileCard name="hello.txt" bytes={6} href="data:text/plain,BingoX" icon={BookIcon} />
}

export function TableEditExample() {
  let editing = ''
  let draft = ''
  let members = [
    { id: 'A01', name: 'Lin' },
    { id: 'A02', name: 'Jo' },
  ]
  function edit(id: string, name: string) {
    editing = id
    draft = name
  }
  function save() {
    members = members.map((user) => (user.id === editing ? { ...user, name: draft.trim() } : user))
    editing = ''
  }
  return (
    <Table
      caption={t('成员', 'Members')}
      columns={['ID', t('姓名', 'Name'), t('操作', 'Actions')]}
      rows={members.map((user) => [
        user.id,
        editing === user.id ? (
          <Input label={t('姓名', 'Name')} size="sm" maxLength={24} bind:value={draft} />
        ) : (
          user.name
        ),
        editing === user.id ? (
          <Button size="sm" disabled={!draft.trim()} onClick={save}>
            {t('保存', 'Save')}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => edit(user.id, user.name)}>
            {t('编辑', 'Edit')}
          </Button>
        ),
      ])}
    />
  )
}

export function CardStatsExample() {
  let month = false
  return (
    <Card
      variant="raised"
      title={t('活跃用户', 'Active users')}
      footer={<Switch bind:value={month}>{t('按月统计', 'Monthly')}</Switch>}
    >
      <Statistic
        title={month ? t('近 30 天', 'Last 30 days') : t('近 7 天', 'Last 7 days')}
        value={month ? 12764 : 3457}
        trend={month ? 21.7 : 8.2}
      />
    </Card>
  )
}
