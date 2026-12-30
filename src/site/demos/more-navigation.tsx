import {
  Anchor,
  BackTop,
  Breadcrumb,
  Button,
  Checkbox,
  Command,
  ConfigProvider,
  Dropdown,
  Grid,
  Input,
  List,
  Menu,
  PageHeader,
  Progress,
  Segmented,
  Space,
  Statistic,
  Steps,
  Switch,
  Tabs,
  Tag,
  Typography,
} from '../../ui'
import {
  FolderIcon,
  GridIcon,
  HomeIcon,
  ListIcon,
  SearchIcon,
  SettingsIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function MenuHorizontalExample() {
  return <Menu horizontal items={['Core', 'UI', 'Motion']} />
}

export function MenuIconsExample() {
  return (
    <Menu
      items={[t('首页', 'Home'), t('文件', 'Files'), t('设置', 'Settings')]}
      icons={[HomeIcon, FolderIcon, SettingsIcon]}
    />
  )
}

export function MenuDisabledExample() {
  let allow = false
  return (
    <Space vertical>
      <Switch bind:value={allow}>{t('启用 Motion', 'Enable Motion')}</Switch>
      <Menu items={['Core', 'UI', 'Motion']} disabledItems={allow ? [] : ['Motion']} />
    </Space>
  )
}

export function MenuFilterExample() {
  let q = ''
  const items = ['Core', 'UI', 'Motion', 'Router', 'CLI']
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
      <Input icon={SearchIcon} placeholder="UI" clearable bind:value={q} />
      <Menu items={items.filter((x) => x.toLowerCase().includes(q.toLowerCase()))} />
      {!items.some((x) => x.toLowerCase().includes(q.toLowerCase())) && (
        <Typography variant="muted">{t('没有匹配项', 'No matches')}</Typography>
      )}
    </div>
  )
}

export function MenuSyncExample() {
  const items = ['Core', 'UI', 'Motion']
  let v = 'UI'
  return (
    <Space vertical>
      <Menu items={items} horizontal bind:value={v} />
      <Menu items={items} bind:value={v} />
    </Space>
  )
}

export function TabsDisabledExample() {
  return (
    <Tabs items={['Core', 'UI', 'Motion']} disabledItems={['UI']} panel={(n) => 'BingoX ' + n} />
  )
}

export function TabsDraftsExample() {
  let v = 'A'
  let a = 'Alpha'
  let b = 'Beta'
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
      <Tabs bind:value={v} items={['A', 'B']} />
      {v === 'A' ? <Input label="A" bind:value={a} /> : <Input label="B" bind:value={b} />}
    </div>
  )
}

export function TabsShapeExample() {
  let pill = true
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
      <Switch bind:value={pill}>{t('胶囊模式', 'Pill style')}</Switch>
      <Tabs variant={pill ? 'pill' : 'line'} items={['Core', 'UI', 'Motion']} panel={(v) => v} />
    </div>
  )
}

export function BreadcrumbSlashExample() {
  let slash = true
  return (
    <Space vertical>
      <Switch bind:value={slash}>{t('斜杠', 'Slash')}</Switch>
      <Breadcrumb
        separator={slash ? '/' : '·'}
        items={[
          { label: 'BingoX', href: '#/' },
          { label: 'UI', href: '#/components/button' },
          { label: 'Button' },
        ]}
      />
    </Space>
  )
}

export function BreadcrumbShortenExample() {
  let all = false
  return (
    <Space vertical>
      <Breadcrumb
        items={(all ? ['UI', 'src', 'site', 'demos', 'form.tsx'] : ['UI', '…', 'form.tsx']).map(
          (label) => ({ label }),
        )}
      />
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          all = !all
        }}
      >
        {all ? t('收起', 'Collapse') : t('完整路径', 'Expand path')}
      </Button>
    </Space>
  )
}

export function BreadcrumbCurrentExample() {
  return (
    <Breadcrumb
      items={[
        { label: t('首页', 'Home'), href: '#/' },
        { label: t('指南', 'Guide'), href: '#/guide' },
      ]}
    />
  )
}

export function BreadcrumbWorkspaceExample() {
  let w = 'Core'
  return (
    <Space vertical>
      <Segmented
        label={t('工作区', 'Workspace')}
        bind:value={w}
        options={['Core', 'UI'].map((value) => ({ label: value, value }))}
      />
      <Breadcrumb items={[{ label: 'BingoX' }, { label: w }, { label: t('成员', 'People') }]} />
    </Space>
  )
}

export function BreadcrumbHeadingExample() {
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
      <Breadcrumb
        items={[
          { label: 'BingoX', href: '#/' },
          { label: 'UI', href: '#/components/button' },
          { label: 'Button' },
        ]}
      />
      <Typography variant="heading">Button</Typography>
    </div>
  )
}

export function DropdownSelectedExample() {
  let v = 'UI'
  return (
    <Dropdown
      label={v}
      items={['Core', 'UI', 'Motion']}
      selected={v}
      onSelect={(s) => {
        v = s
      }}
    />
  )
}

export function DropdownDisabledExample() {
  let v = 'PDF'
  return (
    <Dropdown
      label={v}
      items={['PDF', 'ZIP', 'SVG']}
      disabledItems={['ZIP']}
      onSelect={(s) => {
        v = s
      }}
    />
  )
}

export function DropdownAboveExample() {
  let item = ''
  return (
    <Space vertical>
      <Dropdown
        label={t('导出', 'Export')}
        placement="top"
        align="end"
        width={216}
        items={['Report.pdf', 'Details.csv']}
        onSelect={(v) => {
          item = v
        }}
      />
      <output>{item}</output>
    </Space>
  )
}

export function DropdownLockedExample() {
  let locked = true
  let v = 'Core'
  return (
    <Space vertical>
      <Switch bind:value={locked}>{t('锁定', 'Lock')}</Switch>
      <Dropdown
        disabled={locked}
        label={v}
        items={['Core', 'UI', 'Motion']}
        onSelect={(x) => {
          v = x
        }}
      />
    </Space>
  )
}

export function DropdownDynamicExample() {
  let items = ['CSV', 'XML', 'JSON', 'TSV']
  return (
    <Space vertical>
      <Dropdown
        label={t('最近使用', 'Recently used')}
        items={items}
        onSelect={(v) => {
          items = [v, ...items.filter((x) => x !== v)]
        }}
      />
      <output>{items.join(' · ')}</output>
    </Space>
  )
}

export function SegmentedIconsExample() {
  return (
    <Segmented
      label={t('视图', 'View')}
      options={[
        { label: t('列表', 'List'), value: 'list', icon: ListIcon },
        { label: t('网格', 'Grid'), value: 'grid', icon: GridIcon },
      ]}
    />
  )
}

export function SegmentedDisabledExample() {
  return (
    <Segmented
      label={t('格式', 'Format')}
      options={['SVG', 'PDF', 'PNG']
        .map((value) => ({ label: value, value }))
        .map((o) => ({ ...o, disabled: o.value === 'PDF' }))}
    />
  )
}

export function SegmentedLockExample() {
  let lock = true
  return (
    <Space vertical>
      <Switch bind:value={lock}>{t('只读', 'Read only')}</Switch>
      <Segmented
        label={t('版本', 'Edition')}
        disabled={lock}
        options={['Lite', 'Pro'].map((value) => ({ label: value, value }))}
      />
    </Space>
  )
}

export function SegmentedMetricExample() {
  let key = '7d'
  const data: Record<string, number> = { '7d': 170, '30d': 840, '90d': 2620 }
  return (
    <Space vertical>
      <Segmented
        label={t('周期', 'Period')}
        options={Object.keys(data).map((value) => ({ value, label: value }))}
        bind:value={key}
      />
      <Statistic title={t('访问次数', 'Visits')} value={data[key]} />
    </Space>
  )
}

export function SegmentedDynamicExample() {
  let more = true
  let key = 'Pro'
  return (
    <Space vertical>
      <Switch
        value={more}
        onUpdateValue={(v) => {
          more = v
          if (!v && key === 'Pro') key = 'Lite'
        }}
      >
        {t('显示 Pro', 'Show Pro')}
      </Switch>
      <Segmented
        label={t('方案', 'Plan')}
        options={(more ? ['Free', 'Lite', 'Pro'] : ['Free', 'Lite']).map((value) => ({
          value,
          label: value,
        }))}
        bind:value={key}
      />
    </Space>
  )
}

export function StepsStatusExample() {
  let error = true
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
      <Steps
        items={[t('填写', 'Edit'), t('确认', 'Check'), t('提交', 'Send')]}
        status={error ? 'error' : 'success'}
        value={error ? 1 : 2}
        onUpdateValue={() => {}}
      />
      <Button
        disabled={!error}
        size="sm"
        onClick={() => {
          error = false
        }}
      >
        {error ? t('重试', 'Retry') : t('已完成', 'Complete')}
      </Button>
    </div>
  )
}

export function StepsDotsExample() {
  return (
    <Steps
      dots
      items={[t('填写', 'Edit'), t('确认', 'Check'), t('提交', 'Send')]}
      defaultValue={1}
      interactive
    />
  )
}

export function StepsAxisExample() {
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
      <Switch bind:value={v}>{t('垂直', 'Vertical')}</Switch>
      <Steps
        vertical={v}
        items={[t('填写', 'Edit'), t('确认', 'Check'), t('提交', 'Send')]}
        interactive
        defaultValue={1}
      />
    </div>
  )
}

export function StepsPercentExample() {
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
      <Steps
        interactive
        items={[t('填写', 'Edit'), t('确认', 'Check'), t('提交', 'Send')]}
        bind:value={i}
      />
      <Progress label={t('完成度', 'Completion')} value={i + 1} max={3} />
    </div>
  )
}

export function AnchorPanelExample() {
  const items = ['Core', 'UI', 'Motion'].map((label) => ({ id: 'bx-guide-scroll-' + label, label }))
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
      <Anchor horizontal target="bx-guide-scroll" items={items} />
      <div
        id="bx-guide-scroll"
        tabindex="0"
        style={{
          height: '108px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          borderRadius: '6px',
          border: '1px solid var(--bx-line)',
        }}
      >
        {items.map((item, i) => (
          <section
            id={item.id}
            style={{
              minHeight: '128px',
              padding: '14px',
              background: i % 2 ? 'var(--bx-low)' : 'var(--bx-surface)',
            }}
          >
            <FolderIcon /> {item.label}
          </section>
        ))}
      </div>
    </div>
  )
}

export function AnchorTrackingExample() {
  let chapter = 'Core'
  const items = ['Core', 'UI', 'Motion'].map((label) => ({ id: 'bx-guide-track-' + label, label }))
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
      <Anchor
        horizontal
        offset={24}
        target="bx-guide-track"
        items={items}
        onChange={(id) => {
          chapter = items.find((item) => item.id === id)?.label ?? ''
        }}
      />
      <output>
        {t('当前章节', 'Current section')} · {chapter}
      </output>
      <div
        id="bx-guide-track"
        tabindex="0"
        style={{
          height: '148px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          borderRadius: '6px',
          border: '1px solid var(--bx-line)',
        }}
      >
        {items.map((item, i) => (
          <section
            id={item.id}
            style={{
              minHeight: '172px',
              padding: '14px',
              background: i % 2 ? 'var(--bx-low)' : 'var(--bx-surface)',
            }}
          >
            <FolderIcon /> {item.label}
          </section>
        ))}
      </div>
    </div>
  )
}

export function AnchorToggleExample() {
  let row = true
  const items = ['Core', 'UI', 'Motion'].map((label) => ({ id: 'bx-guide-axis-' + label, label }))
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
      <Switch bind:value={row}>{t('横向', 'Horizontal')}</Switch>
      <Anchor horizontal={row} target="bx-guide-axis" items={items} />
      <div
        id="bx-guide-axis"
        tabindex="0"
        style={{
          height: '108px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          borderRadius: '6px',
          border: '1px solid var(--bx-line)',
        }}
      >
        {items.map((item, i) => (
          <section
            id={item.id}
            style={{
              minHeight: '128px',
              padding: '14px',
              background: i % 2 ? 'var(--bx-low)' : 'var(--bx-surface)',
            }}
          >
            <FolderIcon /> {item.label}
          </section>
        ))}
      </div>
    </div>
  )
}

export function AnchorDynamicExample() {
  let more = true
  const items = () =>
    (more ? ['Core', 'UI', t('附录', 'Appendix')] : ['Core', 'UI']).map((label) => ({
      id: 'bx-guide-extra-' + label,
      label,
    }))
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
      <Checkbox bind:value={more}>{t('显示附录', 'Include appendix')}</Checkbox>
      <Anchor horizontal target="bx-guide-extra" items={items()} />
      <div
        id="bx-guide-extra"
        tabindex="0"
        style={{
          height: '108px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          borderRadius: '6px',
          border: '1px solid var(--bx-line)',
        }}
      >
        {items().map((item, i) => (
          <section
            id={item.id}
            style={{
              minHeight: '128px',
              padding: '14px',
              background: i % 2 ? 'var(--bx-low)' : 'var(--bx-surface)',
            }}
          >
            <FolderIcon /> {item.label}
          </section>
        ))}
      </div>
    </div>
  )
}

export function AnchorCombinedExample() {
  const items = ['Core', 'UI', 'Motion'].map((label) => ({ id: 'bx-guide-return-' + label, label }))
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
      <Anchor horizontal target="bx-guide-return" items={items} />
      <div
        id="bx-guide-return"
        tabindex="0"
        style={{
          height: '108px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          borderRadius: '6px',
          border: '1px solid var(--bx-line)',
        }}
      >
        {items.map((item, i) => (
          <section
            id={item.id}
            style={{
              minHeight: '128px',
              padding: '14px',
              background: i % 2 ? 'var(--bx-low)' : 'var(--bx-surface)',
            }}
          >
            <FolderIcon /> {item.label}
          </section>
        ))}
      </div>
      <BackTop target="bx-guide-return" label={t('返回开头', 'Start')} smooth={false} />
    </div>
  )
}

export function BackTopThresholdExample() {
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
      <div
        id="bx-limit"
        tabindex="0"
        style={{
          height: '100px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          border: '1px solid var(--bx-line)',
          borderRadius: '6px',
        }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <div style={{ padding: '5px 10px' }}>Row {i + 1}</div>
        ))}
      </div>
      <div style={{ minHeight: '36px' }}>
        <BackTop threshold={60} target="bx-limit" label={t('返回顶部', 'Top')} />
      </div>
    </div>
  )
}

export function BackTopMotionExample() {
  let smooth = true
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
      <Switch bind:value={smooth}>{t('平滑滚动', 'Smooth')}</Switch>
      <div
        id="bx-smooth"
        tabindex="0"
        style={{
          height: '100px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          border: '1px solid var(--bx-line)',
          borderRadius: '6px',
        }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <div style={{ padding: '5px 10px' }}>Row {i + 1}</div>
        ))}
      </div>
      <BackTop target="bx-smooth" smooth={smooth} label={t('返回顶部', 'Back to top')} />
    </div>
  )
}

export function BackTopReadingExample() {
  let pct = 0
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
      <Progress value={pct} label={t('阅读进度', 'Reading progress')} />
      <div
        id="bx-pct"
        tabindex="0"
        style={{
          height: '100px',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          border: '1px solid var(--bx-line)',
          borderRadius: '6px',
        }}
        onScroll={(e: Event) => {
          const el = e.currentTarget as HTMLElement
          pct = (100 * el.scrollTop) / Math.max(1, el.scrollHeight - el.clientHeight)
        }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <div style={{ padding: '5px 10px' }}>Row {i + 1}</div>
        ))}
      </div>
      <BackTop target="bx-pct" label={t('开头', 'Start')} />
    </div>
  )
}

export function BackTopPairExample() {
  return (
    <Grid columns={2}>
      {['A', 'B'].map((n) => (
        <div>
          <div
            id={'bx-dual-' + n}
            tabindex="0"
            style={{
              height: '100px',
              overflow: 'auto',
              overscrollBehavior: 'contain',
              border: '1px solid var(--bx-line)',
              borderRadius: '6px',
            }}
          >
            {Array.from({ length: 14 }, (_, i) => (
              <div style={{ padding: '5px 10px' }}>Row {i + 1}</div>
            ))}
          </div>
          <BackTop label={n} target={'bx-dual-' + n} />
        </div>
      ))}
    </Grid>
  )
}

export function BackTopStickyExample() {
  return (
    <div
      id="bx-sticky"
      tabindex="0"
      style={{
        height: '145px',
        width: '100%',
        overflow: 'auto',
        overscrollBehavior: 'contain',
        border: '1px solid var(--bx-line)',
        borderRadius: '6px',
      }}
    >
      {Array.from({ length: 14 }, (_, i) => (
        <div style={{ padding: '5px 10px' }}>Row {i + 1}</div>
      ))}
      <div style={{ position: 'sticky', bottom: '6px', textAlign: 'right', paddingRight: '8px' }}>
        <BackTop label={t('顶部', 'Top')} target="bx-sticky" threshold={20} />
      </div>
    </div>
  )
}

export function CommandAliasExample() {
  const theme = t('主题', 'Theme')
  let v = ''
  return (
    <Space vertical>
      <Command
        label={t('查找命令', 'Find command')}
        items={[theme, 'API', 'Git']}
        keywords={{ [theme]: ['palette', '颜色', 'color'] }}
        onSelect={(x) => {
          v = x
        }}
      />
      <output>{v}</output>
    </Space>
  )
}

export function CommandHistoryExample() {
  let cmds = ['Print', 'Copy', 'Save']
  return (
    <Space vertical>
      <Command
        label={t('选择命令', 'Choose command')}
        items={cmds}
        onSelect={(x) => {
          cmds = [x, ...cmds.filter((n) => n !== x)]
        }}
      />
      <output>{cmds.join(' · ')}</output>
    </Space>
  )
}

export function CommandLimitExample() {
  let file = ''
  return (
    <Space vertical>
      <Command
        limit={3}
        label={t('打开文件', 'Open file')}
        items={Array.from({ length: 50 }, (_, i) => 'file-' + (i + 1) + '.tsx')}
        onSelect={(x) => {
          file = x
        }}
      />
      <output>{file}</output>
    </Space>
  )
}

export function CommandEmptyExample() {
  let branch = 'main'
  return (
    <Space vertical>
      <Command
        label={t('切换分支', 'Change branch')}
        placeholder={t('搜索分支', 'Search branches')}
        items={['main', 'dev', 'preview']}
        emptyText={t('分支不存在，请尝试 main', 'Branch not found. Try main')}
        onSelect={(x) => {
          branch = x
        }}
      />
      <Tag>{branch}</Tag>
    </Space>
  )
}

export function CommandThemeExample() {
  let dark = false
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
      <Command
        label={t('切换外观', 'Appearance')}
        items={['Light', 'Dark']}
        onSelect={(s) => {
          dark = s === 'Dark'
        }}
      />
      <ConfigProvider theme={dark ? 'dark' : 'light'}>
        <div
          style={{
            padding: '12px',
            textAlign: 'center',
            borderRadius: 'var(--bx-radius)',
            background: 'var(--bx-low)',
            color: 'var(--bx-text)',
          }}
        >
          {' '}
          BingoX UI
        </div>
      </ConfigProvider>
    </div>
  )
}

export function PageHeaderPathExample() {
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
      <Breadcrumb items={[{ label: 'UI', href: '#/' }, { label: 'Button' }]} />
      <PageHeader title="Button" subtitle="@bingox/ui" />
    </div>
  )
}

export function PageHeaderBadgeExample() {
  let live = false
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
      <PageHeader title="UI Kit">
        <Tag dot tone={live ? 'success' : 'neutral'}>
          {live ? t('已发布', 'Live') : t('草稿', 'Draft')}
        </Tag>
      </PageHeader>
      <Switch bind:value={live}>{t('发布', 'Publish')}</Switch>
    </div>
  )
}

export function PageHeaderSearchExample() {
  let q = ''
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
      <PageHeader title={t('项目', 'Projects')}>
        <div style={{ maxWidth: '132px' }}>
          <Input icon={SearchIcon} size="sm" clearable placeholder={t('搜索', 'Find')} bind:value={q} />
        </div>
      </PageHeader>
      <List
        compact
        items={['UI', 'Core', 'Motion']
          .filter((n) => n.toLowerCase().includes(q.toLowerCase()))
          .map((title) => ({ title }))}
      />
    </div>
  )
}

export function PageHeaderModesExample() {
  let edit = false
  let title = 'BingoX UI'
  let draft = ''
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
      <PageHeader title={title}>
        <Button
          disabled={edit && !draft.trim()}
          size="sm"
          onClick={() => {
            if (edit) title = draft
            else draft = title
            edit = !edit
          }}
        >
          {edit ? t('保存', 'Save') : t('编辑', 'Edit')}
        </Button>
      </PageHeader>
      {edit && <Input bind:value={draft} />}
    </div>
  )
}

export function PageHeaderTabsExample() {
  let v = 'Core'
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
      <PageHeader title="BingoX" subtitle={v} />
      <Tabs items={['Core', 'UI', 'Motion']} bind:value={v} panel={(x) => <Tag>{x}</Tag>} />
    </div>
  )
}
