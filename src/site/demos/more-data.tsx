import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Calendar,
  Card,
  Carousel,
  Checkbox,
  CheckboxGroup,
  CodeBlock,
  Collapse,
  ConfigProvider,
  Countdown,
  Descriptions,
  FileCard,
  Flex,
  HoverCard,
  Image,
  Input,
  InputNumber,
  Link,
  List,
  Segmented,
  Slider,
  Space,
  Statistic,
  Switch,
  Tag,
  Textarea,
  Timeline,
  Tree,
  Typography,
  Upload,
} from '../../ui'
import {
  BellIcon,
  BookIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  FileIcon,
  FolderIcon,
  LayersIcon,
  MailIcon,
  MessageIcon,
  PlusIcon,
  ResetIcon,
  SearchIcon,
  WarningIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function CardDetailsExample() {
  let show = false
  return (
    <Card
      title="BingoX UI"
      footer={
        <Button
          variant="link"
          size="sm"
          onClick={() => {
            show = !show
          }}
        >
          {show ? t('收起', 'Less') : t('查看详情', 'Details')}
        </Button>
      }
    >
      <Tag>v0.1</Tag>
      {show && <p>{t('提供组件、主题与使用示例。', 'Includes components, themes and demos.')}</p>}
    </Card>
  )
}

export function CardProfileExample() {
  let v = false
  return (
    <Card hoverable>
      <Flex justify="space-between" wrap>
        <Space>
          <Avatar name="Lin" />
          Lin Chen
        </Space>
        <Button
          size="sm"
          variant={v ? 'default' : 'primary'}
          onClick={() => {
            v = !v
          }}
        >
          {v ? t('已关注', 'Following') : t('关注', 'Follow')}
        </Button>
      </Flex>
    </Card>
  )
}

export function CardInlineExample() {
  let v = true
  return (
    <Card variant="flat" title={t('通知', 'Notifications')}>
      <Flex justify="space-between">
        <Switch bind:value={v}>{t('邮件', 'Email')}</Switch>
        <Tag dot tone={v ? 'success' : 'neutral'}>
          {v ? t('已开启', 'On') : t('已关闭', 'Off')}
        </Tag>
      </Flex>
    </Card>
  )
}

export function TagDotExample() {
  return (
    <Space>
      <Tag dot tone="success">
        {t('已完成', 'Done')}
      </Tag>
      <Tag dot tone="warning">
        {t('处理中', 'Pending')}
      </Tag>
      <Tag dot tone="neutral">
        {t('待办', 'Open')}
      </Tag>
    </Space>
  )
}

export function TagAddExample() {
  let value = ''
  let tags = ['Core']
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Flex>
        <Input placeholder={t('新标签', 'New tag')} size="sm" bind:value={value} />
        <Button
          variant="default"
          size="sm"
          icon={PlusIcon}
          label={t('添加', 'Add')}
          disabled={!value.trim() || tags.includes(value.trim())}
          onClick={() => {
            tags = [...tags, value.trim()]
            value = ''
          }}
        />
      </Flex>
      <Space>
        {tags.map((v) => (
          <Tag
            onClose={() => {
              tags = tags.filter((x) => x !== v)
            }}
          >
            {v}
          </Tag>
        ))}
      </Space>
    </div>
  )
}

export function TagExclusiveExample() {
  let key = 'UI'
  return (
    <Space>
      {['UI', 'Core', 'Motion'].map((v) => (
        <Tag
          selected={key === v}
          onSelect={() => {
            key = v
          }}
        >
          {v}
        </Tag>
      ))}
    </Space>
  )
}

export function AvatarImageExample() {
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  return (
    <Space>
      <Avatar name="Lake" src={src} size={54} />
      <Avatar name="Lake" src={src} shape="square" size={54} />
    </Space>
  )
}

export function AvatarFailedExample() {
  let fail = true
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  return (
    <Space vertical>
      <Avatar name="Jo" src={fail ? 'data:,missing' : src} size={54} />
      <Switch bind:value={fail}>{t('模拟失败', 'Simulate error')}</Switch>
    </Space>
  )
}

export function AvatarTonesExample() {
  return (
    <Space>
      {(['primary', 'success', 'warning', 'danger', 'neutral'] as const).map((tone, i) => (
        <Avatar tone={tone} name={['Bo', 'Me', 'Zi', 'Jo', 'Yu'][i]} />
      ))}
    </Space>
  )
}

export function AvatarProfileExample() {
  return (
    <HoverCard label="Bo Lin" trigger={<Avatar name="Bo" />}>
      <Space vertical>
        <strong>Bo Lin</strong>
        <Typography variant="muted">bo@example.com</Typography>
      </Space>
    </HoverCard>
  )
}

export function BadgeCapExample() {
  return (
    <Space gap={36}>
      {[9, 99, 999].map((max) => (
        <Badge count={126} max={max}>
          <BellIcon size={26} />
        </Badge>
      ))}
    </Space>
  )
}

export function BadgeZeroExample() {
  let visible = true
  return (
    <Space gap={26}>
      <Badge count={0} showZero={visible}>
        <MailIcon size={26} />
      </Badge>
      <Switch bind:value={visible}>{t('保留零值', 'Show zero')}</Switch>
    </Space>
  )
}

export function BadgePresenceExample() {
  let online = true
  return (
    <Space gap={20}>
      <Badge
        tone={online ? 'success' : 'neutral'}
        label={online ? t('在线', 'Online') : t('离线', 'Offline')}
      >
        <Avatar name="Mo" />
      </Badge>
      <Switch bind:value={online}>{t('在线', 'Online')}</Switch>
    </Space>
  )
}

export function BadgeToneExample() {
  return (
    <Space gap={30}>
      {(['primary', 'warning', 'danger'] as const).map((tone, i) => (
        <Badge tone={tone} count={i + 1}>
          <MessageIcon size={26} />
        </Badge>
      ))}
    </Space>
  )
}

export function BadgeFilterExample() {
  let ids: string[] = []
  return (
    <Space vertical>
      <Badge count={3 - ids.length}>
        <Tag>{t('待办', 'Tasks')}</Tag>
      </Badge>
      <CheckboxGroup
        options={['UI', 'Core', 'App'].map((value) => ({ label: value, value }))}
        bind:value={ids}
      />
    </Space>
  )
}

export function TreeStrictExample() {
  const nodes = [
    {
      label: 'src',
      children: [{ label: 'app.tsx' }, { label: 'main.ts' }, { label: 'theme.css' }],
    },
  ]
  let keys = ['src']
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Tree
        nodes={nodes}
        multiple
        expanded
        checkStrictly
        checkedKeys={keys}
        onCheckedChange={(v) => {
          keys = v
        }}
      />
      <output>{keys.join(', ') || '—'}</output>
    </div>
  )
}

export function TreeLimitExample() {
  const nodes = [
    {
      label: 'src',
      children: [{ label: 'app.tsx' }, { label: 'main.ts' }, { label: 'theme.css' }],
    },
  ]
  let picked: string[] = []
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Tree
        nodes={nodes}
        multiple
        expanded
        maxCount={2}
        checkedKeys={picked}
        onCheckedChange={(v) => {
          picked = v
        }}
      />
      <output>{picked.length} / 2</output>
    </div>
  )
}

export function TreeLinesExample() {
  let v = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={v}>{t('连接线', 'Guides')}</Switch>
      <Tree
        expanded
        showLine={v}
        nodes={[
          {
            label: 'src',
            children: [{ label: 'ui', children: [{ label: 'style.css' }] }, { label: 'index.ts' }],
          },
        ]}
      />
    </div>
  )
}

export function StatisticLargeExample() {
  let c = true
  return (
    <Space vertical>
      <Statistic title={t('访问量', 'Visits')} value={1832000} compact={c} precision={1} />
      <Switch bind:value={c}>{t('缩写', 'Compact')}</Switch>
    </Space>
  )
}

export function StatisticTrendExample() {
  return (
    <Space gap={28}>
      <Statistic title={t('新增', 'New')} value={590} trend={12} />
      <Statistic title={t('流失', 'Lost')} value={18} trend={-4} />
    </Space>
  )
}

export function StatisticPctExample() {
  let n = 69.5
  return (
    <Space vertical>
      <Statistic title={t('完成率', 'Progress')} value={n} suffix="%" precision={1} />
      <Slider step={0.5} showValue={false} bind:value={n} />
    </Space>
  )
}

export function StatisticLocaleExample() {
  return (
    <Space gap={18}>
      {(['zh-CN', 'en'] as const).map((lang) => (
        <ConfigProvider locale={lang}>
          <Statistic title={lang} value={153000} compact precision={1} />
        </ConfigProvider>
      ))}
    </Space>
  )
}

export function StatisticCalcExample() {
  let n = 2
  return (
    <Space vertical>
      <Statistic title={t('合计', 'Total')} value={n * 19.9} precision={2} prefix="¥" />
      <InputNumber min={1} max={99} bind:value={n} />
    </Space>
  )
}

export function DescriptionsColsExample() {
  let two = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={two}>{t('双列', 'Two columns')}</Switch>
      <Descriptions
        vertical
        columns={two ? 2 : 1}
        items={[
          { label: t('名称', 'Name'), value: 'BingoX UI' },
          { label: t('版本', 'Version'), value: '0.1' },
          { label: t('分支', 'Branch'), value: 'main' },
        ]}
      />
    </div>
  )
}

export function DescriptionsRichExample() {
  return (
    <Descriptions
      items={[
        {
          label: t('负责人', 'Owner'),
          value: (
            <Space>
              <Avatar name="Jo" size={26} />
              Jo
            </Space>
          ),
        },
        {
          label: t('状态', 'Status'),
          value: (
            <Tag dot tone="success">
              {t('公开', 'Public')}
            </Tag>
          ),
        },
        { label: t('文档', 'Docs'), value: <Link href="#/guide">{t('指南', 'Guide')}</Link> },
      ]}
    />
  )
}

export function DescriptionsMaskExample() {
  let show = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Descriptions
        bordered
        items={[
          { label: t('邮箱', 'Email'), value: show ? 'alex@example.com' : 'a***@example.com' },
        ]}
      />
      <Switch bind:value={show}>{t('显示邮箱', 'Reveal email')}</Switch>
    </div>
  )
}

export function DescriptionsEditExample() {
  let edit = false
  let v = 'BingoX'
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Descriptions
        items={[
          {
            label: t('项目', 'Project'),
            value: edit ? (
              <Input label={t('项目名称', 'Project name')} size="sm" bind:value={v} />
            ) : (
              v
            ),
          },
          { label: t('版本', 'Version'), value: '1.7' },
        ]}
      />
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          edit = !edit
        }}
      >
        {edit ? t('完成', 'Done') : t('编辑', 'Edit')}
      </Button>
    </div>
  )
}

export function DescriptionsMoreExample() {
  let all = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Descriptions
        items={[
          { label: t('名称', 'Name'), value: 'BingoX UI' },
          { label: t('版本', 'Version'), value: '0.1' },
          { label: t('分支', 'Branch'), value: 'main' },
        ].slice(0, all ? 3 : 1)}
      />
      <Button
        variant="text"
        size="sm"
        icon={all ? 'up' : 'down'}
        onClick={() => {
          all = !all
        }}
      >
        {all ? t('精简', 'Show less') : t('更多', 'Show all')}
      </Button>
    </div>
  )
}

export function TimelineStepsExample() {
  return (
    <Timeline
      items={[
        { title: t('已构建', 'Built'), tone: 'success', icon: CheckIcon },
        { title: t('确认中', 'In review'), tone: 'primary', icon: ClockIcon },
        { title: t('待发布', 'Pending'), tone: 'neutral' },
      ]}
    />
  )
}

export function TimelineAddExample() {
  let n = 2
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Timeline
        items={Array.from({ length: n }, (_, i) => ({ title: 'v1.' + i, time: '10:0' + i }))}
      />
      <Button
        variant="default"
        size="sm"
        icon={PlusIcon}
        disabled={n >= 6}
        onClick={() => {
          n++
        }}
      >
        {t('保存新版本', 'New revision')}
      </Button>
    </div>
  )
}

export function TimelineSortExample() {
  let latest = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={latest}>{t('最新优先', 'Latest first')}</Switch>
      <Timeline
        reverse={latest}
        items={[
          { title: t('创建', 'Created'), time: '09:00' },
          { title: t('审核', 'Reviewed'), time: '10:30' },
        ]}
      />
    </div>
  )
}

export function TimelineRetryExample() {
  let ok = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Timeline
        items={[
          ...[
            { title: t('创建', 'Created'), time: '09:00' },
            { title: t('审核', 'Reviewed'), time: '10:30' },
          ],
          {
            title: ok ? t('上传成功', 'Uploaded') : t('上传失败', 'Upload failed'),
            tone: ok ? 'success' : 'danger',
            icon: ok ? 'check' : 'warning',
          },
        ]}
      />
      <Button
        variant="default"
        size="sm"
        disabled={ok}
        onClick={() => {
          ok = true
        }}
      >
        {t('重试', 'Retry')}
      </Button>
    </div>
  )
}

export function TimelineFilterExample() {
  let only = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={only}>{t('只看发布', 'Releases only')}</Switch>
      <Timeline
        items={[
          { title: t('创建', 'Created'), time: '09:00' },
          { title: t('审核', 'Reviewed'), time: '10:30' },
        ]
          .filter(() => !only)
          .concat({ title: t('发布', 'Released'), time: '11:00' })}
      />
    </div>
  )
}

export function CollapseBatchExample() {
  let active: number[] = []
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch
        value={active.length === 3}
        onUpdateValue={(v) => {
          active = v ? [0, 1, 2] : []
        }}
      >
        {t('全部展开', 'Expand all')}
      </Switch>
      <Collapse
        items={[
          { title: 'Core', content: 'bingox' },
          { title: 'UI', content: '@bingox/ui' },
          { title: 'Motion', content: 'Motion.tsx' },
        ]}
        bind:value={active}
      />
    </div>
  )
}

export function CollapseFormExample() {
  return (
    <Collapse
      defaultValue={[0]}
      items={[
        {
          title: t('基本信息', 'Details'),
          content: <Input label={t('项目名称', 'Project name')} defaultValue="BingoX" />,
        },
        { title: t('备注', 'Notes'), content: <Textarea label={t('备注', 'Notes')} rows={2} /> },
      ]}
    />
  )
}

export function CollapseNestedExample() {
  return (
    <Collapse
      defaultValue={[0]}
      items={[
        {
          title: t('依赖项', 'Dependencies'),
          content: (
            <Collapse
              items={[
                { title: 'Core', content: 'bingox' },
                { title: 'UI', content: '@bingox/ui' },
                { title: 'Motion', content: 'Motion.tsx' },
              ]}
              plain
            />
          ),
        },
      ]}
    />
  )
}

export function CollapseSearchExample() {
  let q = ''
  const rows = [
    { title: 'Core', content: 'bingox' },
    { title: 'UI', content: '@bingox/ui' },
    { title: 'Motion', content: 'Motion.tsx' },
  ]
  let ids: number[] = []
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Input
        placeholder="Core"
        icon={SearchIcon}
        value={q}
        onUpdateValue={(v) => {
          q = v
          ids = v ? [0, 1, 2] : []
        }}
        clearable
      />
      <Collapse
        items={rows.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()))}
        bind:value={ids}
      />
      {!rows.some((r) => r.title.toLowerCase().includes(q.toLowerCase())) && (
        <Typography variant="muted">{t('未找到', 'No matches')}</Typography>
      )}
    </div>
  )
}

export function CollapseConditionalExample() {
  let v = false
  let open: number[] = []
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch
        value={v}
        onUpdateValue={(x) => {
          v = x
          if (!x) open = []
        }}
      >
        {t('启用高级模式', 'Advanced mode')}
      </Switch>
      <Collapse
        bind:value={open}
        items={[
          {
            title: t('高级选项', 'Advanced settings'),
            content: <Switch>{t('调试', 'Debug')}</Switch>,
            disabled: !v,
          },
        ]}
      />
    </div>
  )
}

export function CarouselAutoExample() {
  let auto = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={auto}>{t('自动播放', 'Autoplay')}</Switch>
      <Carousel items={['BingoX', 'UI', 'Motion']} autoplay={auto} interval={2000} />
    </div>
  )
}

export function CarouselCountExample() {
  let i = 0
  return (
    <Space vertical>
      <Carousel dots={false} items={['BingoX', 'UI', 'Motion']} bind:value={i} />
      <output>{i + 1} / 3</output>
    </Space>
  )
}

export function CarouselCardsExample() {
  return (
    <Carousel
      items={([['folder', FolderIcon], ['file', FileIcon], ['layers', LayersIcon]] as const).map(([n, Glyph]) => (
        <Space vertical>
          <Glyph size={28} />
          <strong>{n}</strong>
        </Space>
      ))}
    />
  )
}

export function CarouselJumpExample() {
  const names = ['Bo', 'Li', 'Jo']
  let i = 0
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Carousel
        bind:value={i}
        dots={false}
        items={names.map((name) => (
          <Avatar size={58} name={name} />
        ))}
      />
      <Flex justify="center">
        {names.map((n, k) => (
          <Button
            label={n}
            size="sm"
            variant={k === i ? 'soft' : 'text'}
            onClick={() => {
              i = k
            }}
          >
            <Avatar size={23} name={n} />
          </Button>
        ))}
      </Flex>
    </div>
  )
}

export function CarouselDynamicExample() {
  let n = 3
  let i = 0
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Carousel bind:value={i} items={Array.from({ length: n }, (_, k) => 'Slide ' + (k + 1))} />
      <Space>
        <Button
          variant="default"
          size="sm"
          disabled={n <= 1}
          onClick={() => {
            n--
            i = Math.min(i, n - 1)
          }}
        >
          {t('移除', 'Remove')}
        </Button>
        <Button
          variant="default"
          size="sm"
          disabled={n === 6}
          onClick={() => {
            n++
          }}
        >
          {t('新增', 'Add')}
        </Button>
      </Space>
    </div>
  )
}

export function CalendarWorkExample() {
  return (
    <Calendar
      defaultValue="2026-06-12"
      disabledDate={(d) => [0, 6].includes(new Date(d + 'T12:00:00').getDay())}
    />
  )
}

export function CalendarRangeExample() {
  let v = false
  return (
    <Space vertical>
      <Switch bind:value={v}>{t('下一周', 'Next week')}</Switch>
      <Calendar
        defaultValue="2026-06-01"
        range={v ? ['2026-06-08', '2026-06-14'] : ['2026-06-01', '2026-06-07']}
      />
    </Space>
  )
}

export function CalendarStartExample() {
  let sun = true
  return (
    <Space vertical>
      <Switch bind:value={sun}>{t('周日开始', 'Sunday first')}</Switch>
      <Calendar weekStart={sun ? 0 : 1} />
    </Space>
  )
}

export function CalendarPlannerExample() {
  const agenda: Record<string, string> = {
    '2026-06-16': t('评审', 'Review'),
    '2026-06-18': t('发布', 'Release'),
  }
  let day = '2026-06-16'
  return (
    <Space vertical>
      <Calendar bind:value={day} marked={Object.keys(agenda)} />
      <output>
        {day} · {agenda[day] ?? t('无安排', 'Free')}
      </output>
    </Space>
  )
}

export function AvatarGroupSizesExample() {
  let size = 38
  return (
    <Space vertical>
      <AvatarGroup items={['Bo', 'Yu', 'Jo', 'Mo', 'Li'].map((name) => ({ name }))} size={size} />
      <Slider min={22} max={50} bind:value={size} unit="px" />
    </Space>
  )
}

export function AvatarGroupExpandExample() {
  let all = false
  return (
    <Space vertical>
      <AvatarGroup
        items={['Bo', 'Yu', 'Jo', 'Mo', 'Li'].map((name) => ({ name }))}
        max={all ? 5 : 2}
      />
      <Switch bind:value={all}>{t('显示全部', 'Show all')}</Switch>
    </Space>
  )
}

export function AvatarGroupInviteExample() {
  let selected = ['Bo', 'Li']
  return (
    <Space vertical>
      <AvatarGroup items={selected.map((name) => ({ name }))} />
      <CheckboxGroup
        options={['Bo', 'Li', 'Jo', 'Mo'].map((value) => ({ label: value, value }))}
        bind:value={selected}
      />
    </Space>
  )
}

export function AvatarGroupMixedExample() {
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  return (
    <AvatarGroup
      items={[
        { name: 'UI', src },
        { name: 'Jo', tone: 'warning' },
        { name: 'Mo', tone: 'success' },
        { name: 'Li', tone: 'neutral' },
      ]}
    />
  )
}

export function AvatarGroupTeamExample() {
  const items = ['Bo', 'Yu', 'Jo', 'Mo', 'Li'].map((name) => ({ name }))
  return (
    <HoverCard
      label={t('团队成员', 'Team members')}
      trigger={<AvatarGroup items={items} max={2} />}
    >
      {items.map((o) => o.name).join(' · ')}
    </HoverCard>
  )
}

export function ListDenseExample() {
  let v = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={v}>{t('紧凑', 'Compact')}</Switch>
      <List
        items={['Core', 'UI', 'Motion'].map((title) => ({ title, detail: 'BingoX ' + title }))}
        compact={v}
      />
    </div>
  )
}

export function ListFilterExample() {
  const data = ['Core', 'UI', 'Motion'].map((title) => ({ title, detail: 'BingoX ' + title }))
  let q = ''
  const matches = () => data.filter((x) => x.title.toLowerCase().includes(q.toLowerCase()))
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Input clearable bind:value={q} placeholder="UI" />
      {matches().length ? (
        <List items={matches()} />
      ) : (
        <Button
          variant="text"
          onClick={() => {
            q = ''
          }}
        >
          {t('没有结果，清空搜索', 'No matches. Clear search')}
        </Button>
      )}
    </div>
  )
}

export function ListMoreExample() {
  let n = 2
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <List compact items={Array.from({ length: n }, (_, i) => ({ title: 'File ' + (i + 1) }))} />
      <Button
        variant="default"
        size="sm"
        disabled={n >= 6}
        onClick={() => {
          n += 2
        }}
      >
        {n === 6 ? t('已全部加载', 'All loaded') : t('加载更多', 'Load more')}
      </Button>
    </div>
  )
}

export function ListTodoExample() {
  let done: string[] = []
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <output>{done.length} / 3</output>
      <List
        items={['UI', 'Core', 'Motion'].map((title) => ({
          title,
          extra: (
            <Checkbox
              label={title}
              value={done.includes(title)}
              onUpdateValue={(v) => {
                done = v ? [...done, title] : done.filter((n) => n !== title)
              }}
            />
          ),
        }))}
      />
    </div>
  )
}

export function ListSortExample() {
  let reverse = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={reverse}>{t('降序', 'Descending')}</Switch>
      <List
        bordered
        items={['Core', 'UI', 'Motion']
          .map((title) => ({ title, detail: 'BingoX ' + title }))
          .sort((a, b) => a.title.localeCompare(b.title) * (reverse ? -1 : 1))}
      />
    </div>
  )
}

export function ImageFallbackExample() {
  let failed = true
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  return (
    <Space vertical>
      <Image
        alt={t('远山', 'Hills')}
        src={failed ? 'data:,missing' : src}
        fallback={
          <Space>
            <WarningIcon />
            {t('无法加载', 'Unavailable')}
          </Space>
        }
      />
      <Switch bind:value={failed}>{t('模拟失败', 'Simulate error')}</Switch>
    </Space>
  )
}

export function ImageModesExample() {
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  return (
    <Flex wrap>
      {(['cover', 'contain', 'fill'] as const).map((fit) => (
        <Space vertical>
          <Image width={76} height={78} fit={fit} alt={fit} src={src} />
          <small>{fit}</small>
        </Space>
      ))}
    </Flex>
  )
}

export function ImageSizeExample() {
  let n = 180
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  return (
    <Space vertical>
      <Image width={n} height={n * 0.6} src={src} alt={t('山景', 'Hills')} />
      <Slider min={90} max={240} unit="px" bind:value={n} />
    </Space>
  )
}

export function ImageSwitchExample() {
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  const photos = [src, src.replace('2463ac', '11654f'), src.replace('2463ac', 'ac5424')]
  let i = 0
  return (
    <Space vertical>
      <Image src={photos[i]} alt={'View ' + (i + 1)} preview />
      <Space>
        {photos.map((s, k) => (
          <Button
            label={'View ' + (k + 1)}
            variant={k === i ? 'soft' : 'text'}
            size="sm"
            onClick={() => {
              i = k
            }}
          >
            <img width="34" src={s} alt="" />
          </Button>
        ))}
      </Space>
    </Space>
  )
}

export function ImageDeferredExample() {
  let show = false
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96"><rect width="160" height="96" fill="#d4e7ff"/><circle cx="109" cy="31" r="15" fill="#fff9d8"/><path fill="#2463ac" d="M0 88 48 22 90 77 120 52 160 94V96H0Z"/></svg>',
    )
  return (
    <Space vertical>
      {show && <Image src={src} alt={t('山景', 'Hills')} />}
      <Button
        variant="default"
        size="sm"
        icon={show ? 'eyeOff' : 'eye'}
        onClick={() => {
          show = !show
        }}
      >
        {show ? t('隐藏山景', 'Hide landscape') : t('查看山景', 'Show landscape')}
      </Button>
    </Space>
  )
}

export function CodeBlockFocusExample() {
  let line = 2
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <CodeBlock
        code={"const theme = {\n  color: '#1d5ecb',\n  radius: 6\n}"}
        language="TS"
        lineNumbers
        highlightLines={[line]}
      />
      <Slider min={1} max={4} bind:value={line} />
    </div>
  )
}

export function CodeBlockWrapExample() {
  let wrap = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={wrap}>{t('自动折行', 'Wrap lines')}</Switch>
      <CodeBlock
        wrap={wrap}
        code="const packages = ['core', 'compiler', 'ui', 'motion', 'router', 'vite-plugin']"
        language="JS"
      />
    </div>
  )
}

export function CodeBlockLanguageExample() {
  let json = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={json}>JSON</Switch>
      <CodeBlock
        language={json ? 'JSON' : 'TS'}
        code={
          json
            ? JSON.stringify({ color: '#1d5ecb', radius: 6 }, null, 2)
            : "const theme = {\n  color: '#1d5ecb',\n  radius: 6\n}"
        }
      />
    </div>
  )
}

export function CodeBlockLiveExample() {
  let r = 6
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={0} max={20} bind:value={r} unit="px" />
      <CodeBlock language="CSS" code={':root { --bx-radius: ' + r + 'px; }'} />
    </div>
  )
}

export function CodeBlockViewExample() {
  let code = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={code}>{t('源码', 'Source')}</Switch>
      {code ? (
        <CodeBlock code={'<Tag tone="success">Live</Tag>'} language="TSX" />
      ) : (
        <div>
          <Tag tone="success">Live</Tag>
        </div>
      )}
    </div>
  )
}

export function CountdownStartExample() {
  let on = false
  return (
    <Space vertical>
      {on ? (
        <Countdown
          seconds={5}
          onFinish={() => {
            on = false
          }}
        />
      ) : (
        <Button
          onClick={() => {
            on = true
          }}
        >
          {t('开始 5 秒', 'Start 5s')}
        </Button>
      )}
    </Space>
  )
}

export function CountdownPresetExample() {
  let s = '30'
  return (
    <Space vertical>
      <Countdown seconds={Number(s)} />
      <Segmented
        bind:value={s}
        label={t('时长', 'Duration')}
        options={['10', '30', '60'].map((value) => ({ label: value + 's', value }))}
      />
    </Space>
  )
}

export function CountdownResendExample() {
  let wait = false
  return (
    <Space vertical>
      <Button
        disabled={wait}
        onClick={() => {
          wait = true
        }}
      >
        {wait ? t('请稍候', 'Please wait') : t('模拟发送', 'Simulate send')}
      </Button>
      {wait && (
        <Countdown
          seconds={6}
          onFinish={() => {
            wait = false
          }}
        />
      )}
    </Space>
  )
}

export function CountdownHoursExample() {
  return (
    <Space vertical>
      <Countdown paused seconds={95} />
      <Countdown paused seconds={95} showHours />
    </Space>
  )
}

export function CountdownMultiExample() {
  let a = true
  let b = true
  return (
    <Space vertical>
      <Space>
        <Switch bind:value={a}>A</Switch>
        <Countdown seconds={80} paused={!a} />
      </Space>
      <Space>
        <Switch bind:value={b}>B</Switch>
        <Countdown seconds={120} paused={!b} />
      </Space>
    </Space>
  )
}

export function FileCardUnitsExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      {[860, 14520, 3190000].map((bytes, i) => (
        <FileCard name={['notes.txt', 'main.ts', 'cover.png'][i]} bytes={bytes} />
      ))}
    </div>
  )
}

export function FileCardIconsExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <FileCard name="index.ts" icon={CodeIcon} />
      <FileCard name="README.md" icon={BookIcon} />
      <FileCard name="assets" icon={FolderIcon} />
    </div>
  )
}

export function FileCardLocalExample() {
  let files: File[] = []
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Upload
        onFiles={(v) => {
          files = v
        }}
      />
      {files.map((f) => (
        <FileCard name={f.name} bytes={f.size} />
      ))}
    </div>
  )
}

export function FileCardUndoExample() {
  let names = ['UI.pdf', 'Core.zip']
  let removed = ''
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      {names.map((name) => (
        <FileCard
          name={name}
          onRemove={() => {
            removed = name
            names = names.filter((x) => x !== name)
          }}
        />
      ))}
      {removed && (
        <Button
          size="sm"
          variant="text"
          icon={ResetIcon}
          onClick={() => {
            names = [...names, removed]
            removed = ''
          }}
        >
          {t('撤销移除', 'Undo')}
        </Button>
      )}
    </div>
  )
}

export function FileCardLongExample() {
  return (
    <FileCard
      name="BingoX-UI-component-review-2026-06-18-final-revision.txt"
      href="data:text/plain,BingoX"
      bytes={6}
    />
  )
}
