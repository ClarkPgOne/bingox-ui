import {
  Anchor,
  BackTop,
  Breadcrumb,
  Button,
  ButtonGroup,
  Card,
  Command,
  Dropdown,
  Flex,
  Input,
  Menu,
  Message,
  PageHeader,
  Pagination,
  Segmented,
  Select,
  Space,
  Steps,
  Switch,
  Table,
  Tabs,
  Typography,
} from '../../ui'
import { GridIcon, ListIcon, PlusIcon } from '@bingox/ui/icons'
import { t } from '../state'

export function MenuDemo1Example() {
  return <Menu items={['Core', 'UI', 'Motion']} defaultValue="UI" label={t('项目', 'Project')} />
}

export function MenuDemo2Example() {
  let section = 'UI'
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,146px),1fr))',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
      }}
    >
      <Menu items={['Core', 'UI', 'Motion']} label={t('项目', 'Project')} bind:value={section} />
      <Card title={section}>@bingox/{section.toLowerCase()}</Card>
    </div>
  )
}

export function TabsDemo1Example() {
  return (
    <Tabs
      variant="card"
      items={[t('概览', 'Overview'), t('动态', 'Feed'), t('设置', 'Settings')]}
      label={t('工作区', 'Workspace')}
      panel={(item) => <Typography variant="heading">{item}</Typography>}
    />
  )
}

export function TabsDemo2Example() {
  return (
    <Tabs
      variant="pill"
      items={[t('概览', 'Overview'), t('动态', 'Feed'), t('设置', 'Settings')]}
      label={t('工作区', 'Workspace')}
      panel={(item) => 'BingoX · ' + item}
    />
  )
}

export function TabsDemo3Example() {
  return (
    <Tabs
      vertical
      items={[t('概览', 'Overview'), t('动态', 'Feed'), t('设置', 'Settings')]}
      label={t('工作区', 'Workspace')}
      panel={(item) => <Card title={item}>BingoX UI</Card>}
    />
  )
}

export function TabsDemo4Example() {
  let tabs = ['UI', 'Core']
  let active = 'UI'
  let n = 0
  const refs = {} as { add: HTMLSpanElement }
  function remove(item: string) {
    const index = tabs.indexOf(item)
    tabs = tabs.filter((name) => name !== item)
    if (active === item) active = tabs[index] ?? tabs.at(-1) ?? ''
    if (!tabs.length) refs.add.querySelector('button')?.focus()
  }
  function add() {
    active = 'Tab ' + ++n
    tabs = [...tabs, active]
  }
  return (
    <Space vertical gap={16}>
      <span
        ref={(el) => {
          refs.add = el
        }}
      >
        <Button size="sm" variant="soft" icon={PlusIcon} onClick={add}>
          {t('新增', 'New tab')}
        </Button>
      </span>
      <div hidden={!tabs.length} style={{ minWidth: '0', maxWidth: '100%' }}>
        <Tabs
          variant="card"
          items={tabs}
          bind:value={active}
          onRemove={remove}
          panel={(name) => name}
        />
      </div>
    </Space>
  )
}

export function TabsDemo5Example() {
  let current = 'TSX'
  return (
    <Space vertical>
      <Tabs items={['TSX', 'CSS', 'HTML']} bind:value={current} />
      <Button
        variant="outline"
        size="sm"
        onClick={() => (current = 'TSX')}
        disabled={current === 'TSX'}
      >
        {t('返回 TSX', 'Back to TSX')}
      </Button>
    </Space>
  )
}

export function PaginationManyExample() {
  return <Pagination pages={50} defaultValue={8} />
}

export function PaginationTextExample() {
  return <Pagination pages={5} defaultValue={3} variant="soft" showText />
}

export function PaginationSimpleExample() {
  return <Pagination pages={32} defaultValue={6} simple />
}

export function PaginationStylesExample() {
  let variant: 'outline' | 'soft' | 'solid' = 'solid'
  let circle = true
  return (
    <Space vertical gap={20}>
      <Space gap={14}>
        <Segmented
          label={t('选中样式', 'Active style')}
          options={[
            { value: 'outline', label: t('描边', 'Outline') },
            { value: 'soft', label: t('浅色', 'Soft') },
            { value: 'solid', label: t('实心', 'Solid') },
          ]}
          value={variant}
          onUpdateValue={(v) => (variant = v as typeof variant)}
        />
        <Switch size="sm" bind:value={circle}>
          {t('圆形', 'Circle')}
        </Switch>
      </Space>
      <Pagination
        pages={5}
        defaultValue={3}
        variant={variant}
        shape={circle ? 'circle' : 'default'}
      />
    </Space>
  )
}

export function PaginationSizesExample() {
  let page = 2
  return (
    <Space vertical gap={14}>
      <Pagination pages={5} bind:value={page} size="sm" label={t('小号', 'Small')} />
      <Pagination pages={5} bind:value={page} label={t('默认', 'Default')} />
      <Pagination pages={5} bind:value={page} size="lg" label={t('大号', 'Large')} />
    </Space>
  )
}

export function PaginationDemo1Example() {
  return <Pagination pages={30} defaultValue={3} size="sm" showQuickJumper />
}

export function PaginationDisabledExample() {
  let disabled = true
  return (
    <Space vertical gap={16}>
      <Switch size="sm" bind:value={disabled}>
        {t('禁用分页', 'Disable pagination')}
      </Switch>
      <Pagination pages={5} defaultValue={2} disabled={disabled} />
    </Space>
  )
}

export function PaginationDemo2Example() {
  let page = 1
  let size = 3
  const rows = [
    ['Button', 864],
    ['Input', 532],
    ['Select', 448],
    ['Table', 396],
    ['Dialog', 275],
    ['Tabs', 189],
    ['Card', 157],
    ['Form', 143],
    ['Menu', 110],
    ['Avatar', 97],
    ['Tag', 86],
    ['Pagination', 64],
  ]
  return (
    <div style={{ display: 'grid', gap: '16px', width: '100%' }}>
      <Table
        compact
        caption={t('组件使用统计', 'Component usage')}
        columns={[t('组件', 'Component'), t('使用次数', 'Uses')]}
        rows={rows.slice((page - 1) * size, page * size)}
      />
      <Flex wrap justify="space-between">
        <Space gap={12}>
          <Typography variant="muted">
            {(page - 1) * size + 1}–{Math.min(page * size, rows.length)} / {rows.length}
          </Typography>
          <span style={{ width: '116px' }}>
            <Select
              label={t('每页条数', 'Rows per page')}
              size="sm"
              value={String(size)}
              options={[3, 5, 10, 12].map((n) => ({
                value: String(n),
                label: n + t(' 条 / 页', ' / page'),
              }))}
              onUpdateValue={(v) => {
                size = Number(v)
                page = 1
              }}
            />
          </span>
        </Space>
        <Pagination pages={Math.ceil(rows.length / size)} bind:value={page} hideOnSinglePage />
      </Flex>
    </div>
  )
}

export function BreadcrumbDemo1Example() {
  return (
    <Breadcrumb
      label={t('文件路径', 'File path')}
      items={['src', 'site', 'docs.tsx'].map((label) => ({ label }))}
    />
  )
}

export function BreadcrumbDemo2Example() {
  let nested = false
  return (
    <Space vertical gap={14}>
      <Breadcrumb
        items={(nested ? ['BingoX', 'UI', 'Button'] : ['BingoX', 'UI']).map((label) => ({ label }))}
      />
      <Button size="sm" variant="soft" onClick={() => (nested = !nested)}>
        {nested ? t('返回', 'Back') : t('打开 Button', 'Open Button')}
      </Button>
    </Space>
  )
}

export function DropdownDemo1Example() {
  let order = 'A–Z'
  return (
    <Space vertical>
      <Dropdown label={order} items={['A–Z', 'Z–A']} onSelect={(item) => (order = item)} />
      <output>
        {['Jo', 'Li', 'An']
          .sort((a, b) => (order === 'A–Z' ? a.localeCompare(b) : b.localeCompare(a)))
          .join(' · ')}
      </output>
    </Space>
  )
}

export function DropdownDemo2Example() {
  let type = 'PNG'
  let file = ''
  return (
    <Space vertical>
      <ButtonGroup label={t('文件格式', 'File format')}>
        <Button onClick={() => (file = 'BingoX.' + type.toLowerCase())}>
          {t('生成文件名', 'Name file')}
        </Button>
        <Dropdown
          label={type}
          selected={type}
          width={140}
          align="end"
          items={['PNG', 'SVG', 'PDF']}
          onSelect={(next) => {
            type = next
            file = ''
          }}
        />
      </ButtonGroup>
      <output>{file}</output>
    </Space>
  )
}

export function SegmentedExample() {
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

export function SegmentedDemo2Example() {
  return (
    <Segmented
      block
      label={t('周期', 'Period')}
      options={[
        { label: t('每日', 'Day'), value: 'd' },
        { label: t('每周', 'Week'), value: 'w' },
        { label: t('每月', 'Month'), value: 'm' },
      ]}
    />
  )
}

export function SegmentedDemo3Example() {
  let mode = 'grid'
  return (
    <Space vertical>
      <Segmented
        label={t('布局', 'Layout')}
        options={[
          { label: t('列表', 'List'), value: 'list', icon: ListIcon },
          { label: t('网格', 'Grid'), value: 'grid', icon: GridIcon },
        ]}
        bind:value={mode}
      />
      <output>{mode}</output>
    </Space>
  )
}

export function StepsExample() {
  return (
    <Steps items={[t('填写', 'Edit'), t('确认', 'Check'), t('完成', 'Done')]} defaultValue={1} />
  )
}

export function StepsDemo2Example() {
  return <Steps interactive items={[t('填写', 'Edit'), t('确认', 'Check'), t('完成', 'Done')]} />
}

export function StepsDemo3Example() {
  let step = 0
  return (
    <Space vertical>
      <Steps
        vertical
        items={[t('填写', 'Edit'), t('确认', 'Check'), t('完成', 'Done')]}
        bind:value={step}
      />
      <Button onClick={() => (step = (step + 1) % 3)}>{t('下一步', 'Next')}</Button>
    </Space>
  )
}

export function AnchorExample() {
  return (
    <Anchor
      horizontal
      items={[
        { id: 'demo', label: t('示例', 'Demo') },
        { id: 'api', label: 'API' },
        { id: 'import', label: t('导入', 'Import') },
      ]}
    />
  )
}

export function AnchorDemo2Example() {
  return (
    <Anchor
      items={[
        { id: 'demo', label: t('示例', 'Demo') },
        { id: 'api', label: 'API' },
        { id: 'import', label: t('导入', 'Import') },
      ]}
    />
  )
}

export function AnchorDemo3Example() {
  return (
    <Anchor
      offset={12}
      items={[
        { id: 'keyboard', label: t('键盘与无障碍', 'Keyboard') },
        { id: 'import', label: t('按需引入', 'Import') },
      ]}
    />
  )
}

export function BackTopExample() {
  return <BackTop label={t('回到顶部', 'Back to top')} />
}

export function BackTopDemo2Example() {
  return <BackTop smooth={false} />
}

export function BackTopDemo3Example() {
  return (
    <div style={{ width: '100%' }}>
      <div id="example-scroller" style={{ height: '92px', overflow: 'auto' }}>
        {Array.from({ length: 15 }, (_, i) => (
          <div>Row {i + 1}</div>
        ))}
      </div>
      <BackTop target="example-scroller" label={t('返回列表顶部', 'Scroll to first row')} />
    </div>
  )
}

export function CommandExample() {
  let action = ''
  return (
    <Command
      label={action || t('查找命令', 'Find command')}
      items={[
        t('新建项目', 'New project'),
        t('切换主题', 'Change theme'),
        t('打开文档', 'Open docs'),
      ]}
      onSelect={(v) => (action = v)}
    />
  )
}

export function CommandDemo2Example() {
  return (
    <Command
      label={t('打开组件', 'Open component')}
      items={['Button', 'Select', 'Input', 'Slider']}
      onSelect={(item) => (location.hash = '#/components/' + item.toLowerCase())}
    />
  )
}

export function CommandDemo3Example() {
  let name = ''
  return (
    <Space>
      <Command
        label={t('选择成员', 'Select a member')}
        items={['Lin', 'Alex', 'Jo']}
        placeholder={t('输入姓名', 'Find a name')}
        emptyText={t('没有该成员', 'Member not found')}
        onSelect={(v) => (name = v)}
      />
      <output>{name}</output>
    </Space>
  )
}

export function PageHeaderExample() {
  return <PageHeader title={t('项目管理', 'Projects')} subtitle="BingoX UI" />
}

export function PageHeaderDemo2Example() {
  return (
    <PageHeader title={t('组件详情', 'Component details')} onBack={() => (location.hash = '#/')} />
  )
}

export function PageHeaderDemo3Example() {
  let n = 0
  return (
    <PageHeader title={t('成员', 'Members')} subtitle={String(n)}>
      <Button icon={PlusIcon} onClick={() => n++}>
        {t('添加', 'Add')}
      </Button>
    </PageHeader>
  )
}

export function StepsWizardExample() {
  let step = 0
  let project = ''
  return (
    <Space vertical gap={18}>
      <Steps
        items={[t('填写', 'Edit'), t('确认', 'Check'), t('完成', 'Done')]}
        value={step}
        onUpdateValue={(n) => (step = n)}
      />
      {step === 0 ? (
        <Input placeholder={t('项目名称', 'Project name')} maxLength={24} bind:value={project} />
      ) : step === 1 ? (
        <output>{project}</output>
      ) : (
        <Message>{t('已完成', 'Complete')}</Message>
      )}
      <Space>
        {step === 1 && (
          <Button variant="default" onClick={() => (step = 0)}>
            {t('上一步', 'Back')}
          </Button>
        )}
        <Button
          disabled={!project.trim()}
          onClick={() => {
            if (step === 2) project = ''
            step = (step + 1) % 3
          }}
        >
          {step === 0
            ? t('下一步', 'Next')
            : step === 1
              ? t('确认', 'Confirm')
              : t('重新填写', 'Start over')}
        </Button>
      </Space>
    </Space>
  )
}
