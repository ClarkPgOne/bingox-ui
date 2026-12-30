import {
  Avatar,
  Button,
  Card,
  ConfigProvider,
  CopyButton,
  ContextMenu,
  DateRangePicker,
  DateTimePicker,
  Field,
  Flex,
  FloatButton,
  Form,
  HoverCard,
  Icon,
  Input,
  Masonry,
  Mentions,
  Menubar,
  QRCode,
  Select,
  Sidebar,
  Space,
  Switch,
  Table,
  Tag,
  Tour,
  Tree,
  TreeSelect,
  Typography,
  Upload,
  VirtualList,
} from '../../ui'
import {
  BoxIcon,
  CheckIcon,
  CloseIcon,
  CompassIcon,
  CopyIcon,
  FileIcon,
  FolderIcon,
  HomeIcon,
  MailIcon,
  MessageIcon,
  MinusIcon,
  PlusIcon,
  ResetIcon,
  SettingsIcon,
  StarIcon,
  UserIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function TreeSelectExample() {
  return (
    <TreeSelect
      nodes={[
        {
          label: t('产品中心', 'Product'),
          children: [
            { label: t('设计', 'Design'), value: 'design' },
            { label: t('研发', 'Engineering'), value: 'dev' },
          ],
        },
        { label: t('运营', 'Operations'), value: 'ops' },
      ]}
      placeholder={t('选择部门', 'Choose department')}
      clearable
      expanded
    />
  )
}
export function TreeSelectChecksExample() {
  let keys = ['design']
  return (
    <Space vertical>
      <TreeSelect
        nodes={[
          {
            label: t('产品中心', 'Product'),
            children: [
              { label: t('设计', 'Design'), value: 'design' },
              { label: t('研发', 'Engineering'), value: 'dev' },
            ],
          },
          { label: t('运营', 'Operations'), value: 'ops' },
        ]}
        multiple
        searchable
        expanded
        clearable
        bind:value={keys}
      />
      <output>{keys.join(' · ')}</output>
    </Space>
  )
}
export function TreeSelectLazyExample() {
  return (
    <TreeSelect
      nodes={[{ label: 'BingoX', lazy: true }]}
      loadChildren={async (_node, signal) => {
        await new Promise((resolve) => setTimeout(resolve, 400))
        signal.throwIfAborted()
        return [{ label: 'UI' }, { label: 'Motion' }]
      }}
    />
  )
}
export function DateRangePickerExample() {
  return <DateRangePicker defaultValue={['2026-06-08', '2026-06-15']} clearable />
}
export function DateRangePickerPresetsExample() {
  function date(offset: number) {
    const d = new Date()
    d.setDate(d.getDate() - offset)
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-')
  }
  return (
    <DateRangePicker
      presets={[
        { label: t('最近 7 天', 'Last 7 days'), value: [date(6), date(0)] },
        { label: t('最近 30 天', 'Last 30 days'), value: [date(29), date(0)] },
      ]}
      clearable
    />
  )
}
export function DateRangePickerBoundsExample() {
  let range: [] | [string, string] = []
  return (
    <Space vertical>
      <DateRangePicker min="2026-06-01" max="2026-06-30" bind:value={range} />
      <output>{range.join(' → ')}</output>
    </Space>
  )
}
export function DateTimePickerExample() {
  return <DateTimePicker defaultValue="2026-06-08T09:30" clearable />
}
export function DateTimePickerIntervalExample() {
  return (
    <DateTimePicker
      min="2026-06-01"
      max="2026-06-30"
      minuteStep={15}
      placeholder={t('预约时间', 'Book a time')}
    />
  )
}
export function DateTimePickerSecondsExample() {
  let time = '2026-06-09T12:15:30'
  return (
    <Space vertical>
      <DateTimePicker bind:value={time} seconds />
      <output>{time}</output>
    </Space>
  )
}
export function VirtualListExample() {
  return (
    <VirtualList
      label={t('订单', 'Orders')}
      count={10000}
      height={212}
      renderItem={(i) => (
        <Space>
          <FileIcon size={15} />
          {t('订单', 'Order')} #{String(i + 1).padStart(5, '0')}
        </Space>
      )}
    />
  )
}
export function VirtualListJumpExample() {
  let index = 0
  return (
    <div style={{ width: '100%', display: 'grid', gap: '12px' }}>
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          index = index ? 0 : 4999
        }}
      >
        {index ? t('回到开头', 'Back to top') : t('定位第 5000 条', 'Go to row 5000')}
      </Button>
      <VirtualList
        scrollToIndex={index}
        count={10000}
        height={150}
        rowHeight={32}
        renderItem={(i) => 'BX – ' + (i + 1)}
      />
    </div>
  )
}
export function VirtualListRangeExample() {
  let range = ''
  return (
    <div style={{ width: '100%' }}>
      <VirtualList
        count={50000}
        overscan={5}
        height={176}
        onRangeChange={(first, end) => {
          range = first + 1 + ' – ' + end
        }}
        renderItem={(i) => t('任务 ', 'Task ') + (i + 1)}
      />
      <output>
        {t('已渲染 ', 'Rendered ')}
        {range}
      </output>
    </div>
  )
}
export function MentionsExample() {
  return (
    <Mentions
      placeholder={t('输入 @ 提及成员', 'Type @ to mention')}
      options={[
        { label: 'Alice Chen', value: 'alice' },
        { label: 'Leo Wang', value: 'leo' },
        { label: 'Amy Li', value: 'amy' },
      ]}
    />
  )
}
export function MentionsTopicExample() {
  return (
    <Mentions
      prefix="#"
      placeholder={t('输入 # 关联项目', 'Type # for projects')}
      options={[
        { label: 'BingoX UI', value: 'ui' },
        { label: 'BingoX Motion', value: 'motion' },
      ]}
    />
  )
}
export function MentionsEditExample() {
  let text = t('请  查看设计稿', 'Ask  to review the design')
  return (
    <Space vertical>
      <Mentions bind:value={text} options={[{ label: 'Alex', value: 'alex' }]} />
      <output>{text}</output>
    </Space>
  )
}
export function FieldExample() {
  return (
    <Field
      label={t('项目名称', 'Project name')}
      help={t('显示在项目列表中', 'Shown in the project list')}
      required
    >
      <Input name="project" placeholder="BingoX UI" />
    </Field>
  )
}
export function FieldErrorExample() {
  let name = 'Bx'
  return (
    <Field
      label={t('用户名', 'Username')}
      error={name.length < 3 ? t('最少输入三个字符', 'Enter at least 3 characters') : ''}
    >
      <Input bind:value={name} />
    </Field>
  )
}
export function FieldChoiceExample() {
  return (
    <Field label={t('显示语言', 'Display language')}>
      <Select
        options={[
          { label: '中文', value: 'zh' },
          { label: 'English', value: 'en' },
        ]}
      />
    </Field>
  )
}
export function ContextMenuExample() {
  let selected = ''
  return (
    <Space vertical>
      <ContextMenu
        items={[
          { label: t('打开', 'Open'), value: 'open', icon: FolderIcon },
          { label: t('复制', 'Copy'), value: 'copy', icon: CopyIcon },
          {
            label: t('移除', 'Remove'),
            value: 'remove',
            icon: CloseIcon,
            separator: true,
            danger: true,
          },
        ]}
        onSelect={(v) => {
          selected = v
        }}
      >
        <span
          style={{
            display: 'block',
            padding: '18px 22px',
            border: '1px dashed var(--bx-stroke)',
            borderRadius: '8px',
          }}
        >
          {t('在这里右键或长按', 'Right-click or hold here')}
        </span>
      </ContextMenu>
      <output>{selected}</output>
    </Space>
  )
}
export function ContextMenuKeysExample() {
  let item = 'draft.tsx'
  return (
    <ContextMenu
      items={[
        { label: t('重命名', 'Rename'), value: 'App.tsx', shortcut: 'F2' },
        { label: t('粘贴', 'Paste'), value: 'paste', disabled: true },
        { label: t('恢复', 'Restore'), value: 'draft.tsx', shortcut: '↶' },
      ]}
      onSelect={(v) => {
        item = v
      }}
    >
      <Space>
        <FileIcon />
        {item}
      </Space>
    </ContextMenu>
  )
}
export function ContextMenuStateExample() {
  let saved = false
  return (
    <ContextMenu
      items={[
        { label: saved ? t('取消收藏', 'Unsave') : t('收藏', 'Save'), value: 'star', icon: StarIcon },
      ]}
      onSelect={() => {
        saved = !saved
      }}
    >
      <Tag tone={saved ? 'warning' : 'neutral'}>{saved ? '★' : '☆'} BingoX</Tag>
    </ContextMenu>
  )
}
export function MenubarExample() {
  let action = ''
  return (
    <Space vertical>
      <Menubar
        menus={[
          {
            label: t('文件', 'File'),
            items: [
              { label: t('新建', 'New'), value: 'new', icon: PlusIcon },
              { label: t('打开', 'Open'), value: 'open', icon: FolderIcon },
            ],
          },
          {
            label: t('编辑', 'Edit'),
            items: [
              { label: t('复制', 'Copy'), value: 'copy', icon: CopyIcon },
              { label: t('撤销', 'Undo'), value: 'undo', icon: ResetIcon },
            ],
          },
        ]}
        onSelect={(v) => {
          action = v
        }}
      />
      <output>{action}</output>
    </Space>
  )
}
export function MenubarGroupsExample() {
  let name = 'notes.md'
  return (
    <Space vertical>
      <Menubar
        menus={[
          {
            label: t('文档', 'Document'),
            items: [
              { label: t('恢复', 'Restore'), value: 'notes.md' },
              { label: t('打印', 'Print'), value: 'print', disabled: true },
              { label: t('移除', 'Remove'), value: '', separator: true, danger: true },
            ],
          },
        ]}
        onSelect={(v) => {
          name = v
        }}
      />
      <output>{name || t('已移除', 'Removed')}</output>
    </Space>
  )
}
export function MenubarViewExample() {
  let grid = false
  return (
    <Space vertical>
      <Menubar
        menus={[
          {
            label: t('视图', 'View'),
            items: [
              { label: t('列表', 'List'), icon: grid ? 'list' : 'check', value: 'list' },
              { label: t('网格', 'Grid'), icon: grid ? 'check' : 'grid', value: 'grid' },
            ],
          },
        ]}
        onSelect={(v) => {
          grid = v === 'grid'
        }}
      />
      <Icon name={grid ? 'grid' : 'list'} size={28} />
    </Space>
  )
}
export function SidebarExample() {
  return (
    <Sidebar
      label={t('工作区', 'Workspace')}
      items={[
        { label: t('概览', 'Overview'), value: 'home', icon: HomeIcon },
        { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
        { label: t('设置', 'Settings'), value: 'settings', icon: SettingsIcon },
      ]}
      defaultValue="projects"
    />
  )
}
export function SidebarRailExample() {
  let mini = true
  let current = 'home'
  return (
    <Space>
      <Sidebar
        items={[
          { label: t('概览', 'Overview'), value: 'home', icon: HomeIcon },
          { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
          { label: t('设置', 'Settings'), value: 'settings', icon: SettingsIcon },
        ]}
        breakpoint={0}
        bind:collapsed={mini}
        bind:value={current}
      />
      <Space vertical>
        <Button
          size="sm"
          variant="default"
          onClick={() => {
            mini = !mini
          }}
        >
          {t('切换', 'Toggle')}
        </Button>
        <output>{current}</output>
      </Space>
    </Space>
  )
}
export function SidebarMobileExample() {
  let page = 'home'
  return (
    <Space>
      <Sidebar
        items={[
          { label: t('概览', 'Overview'), value: 'home', icon: HomeIcon },
          { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
          { label: t('设置', 'Settings'), value: 'settings', icon: SettingsIcon },
        ]}
        breakpoint={9999}
        bind:value={page}
      />
      <output>{page}</output>
    </Space>
  )
}
export function HoverCardExample() {
  return (
    <HoverCard
      trigger={
        <Space>
          <Avatar name="AL" size={28} />
          Alex Lin
        </Space>
      }
      label="Alex Lin"
    >
      <Space vertical gap={4}>
        <strong>Alex Lin</strong>
        <Typography variant="muted">{t('设计系统 · 上海', 'Design systems · Shanghai')}</Typography>
        <Tag>BingoX UI</Tag>
      </Space>
    </HoverCard>
  )
}
export function HoverCardActionExample() {
  let follow = false
  return (
    <HoverCard trigger="@bingox" closeDelay={320}>
      <Space vertical>
        <strong>BingoX</strong>
        <Button
          size="sm"
          onClick={() => {
            follow = !follow
          }}
        >
          {follow ? t('已关注', 'Following') : t('关注', 'Follow')}
        </Button>
      </Space>
    </HoverCard>
  )
}
export function HoverCardDelayExample() {
  return (
    <HoverCard trigger="BingoX UI" placement="top" width={210} openDelay={500}>
      <Space>
        <BoxIcon />
        @bingox/ui
      </Space>
    </HoverCard>
  )
}
export function FloatButtonExample() {
  let count = 0
  return (
    <Space>
      <FloatButton inline label={t('添加', 'Add')} onClick={() => count++} />
      <output>{count}</output>
    </Space>
  )
}
export function FloatButtonGroupExample() {
  let action = ''
  return (
    <Space>
      <FloatButton
        inline
        label={t('新建', 'Create')}
        actions={[
          { label: t('文件', 'File'), value: 'file', icon: FileIcon },
          { label: t('文件夹', 'Folder'), value: 'folder', icon: FolderIcon },
        ]}
        onSelect={(v) => {
          action = v
        }}
      />
      <output>{action}</output>
    </Space>
  )
}
export function FloatButtonStateExample() {
  let enabled = false
  return (
    <Space>
      <FloatButton
        inline
        icon={enabled ? 'check' : 'bell'}
        label={t('切换通知', 'Toggle alerts')}
        onClick={() => {
          enabled = !enabled
        }}
      />
      <FloatButton inline disabled icon={MessageIcon} label={t('消息', 'Messages')} />
    </Space>
  )
}
export function TourExample() {
  let inviting = false
  let open = false
  return (
    <div>
      <Space>
        <span data-invite="">
          <Button
            variant="default"
            icon={UserIcon}
            onClick={() => {
              inviting = !inviting
            }}
          >
            {t('邀请', 'Invite')}
          </Button>
        </span>
        <span data-share="">
          <CopyButton
            text={location.href}
            label={t('分享', 'Share')}
            copiedLabel={t('链接已复制', 'Link copied')}
          />
        </span>
        <Button
          onClick={() => {
            open = true
          }}
        >
          {t('开始引导', 'Start tour')}
        </Button>
      </Space>
      {inviting && (
        <div style={{ marginTop: '12px' }}>
          <Input
            label={t('成员邮箱', 'Member email')}
            type="email"
            placeholder={t('输入成员邮箱', 'Enter a member email')}
            icon={MailIcon}
          />
        </div>
      )}
      <Tour
        bind:open={open}
        steps={[
          {
            target: '[data-invite]',
            title: t('邀请成员', 'Invite members'),
            description: t('在这里管理协作者。', 'Manage collaborators here.'),
          },
          {
            target: '[data-share]',
            title: t('分享项目', 'Share project'),
            description: t('复制链接发给同事。', 'Copy a link to share it.'),
          },
        ]}
      />
    </div>
  )
}
export function TourWelcomeExample() {
  let open = false
  return (
    <div>
      <span data-invite="">
        <Button
          icon={CompassIcon}
          onClick={() => {
            open = true
          }}
        >
          {t('快速导览', 'Quick tour')}
        </Button>
      </span>
      <Tour
        bind:open={open}
        steps={[
          {
            title: t('欢迎使用', 'Welcome'),
            description: t('使用右方向键继续。', 'Press Right to continue.'),
          },
          {
            target: '[data-invite]',
            title: t('邀请成员', 'Invite members'),
            description: t('在这里管理协作者。', 'Manage collaborators here.'),
          },
        ]}
      />
    </div>
  )
}
export function TourFinishExample() {
  let open = false
  let done = false
  return (
    <div>
      <Button
        onClick={() => {
          open = true
        }}
      >
        {done ? t('已完成，再看一次', 'Done · review') : t('查看提示', 'Show tip')}
      </Button>
      <Tour
        bind:open={open}
        steps={[
          {
            title: t('快捷键', 'Shortcuts'),
            description: t('按 Esc 随时退出。', 'Press Esc to exit at any time.'),
          },
        ]}
        onFinish={() => {
          done = true
        }}
      />
    </div>
  )
}
export function QRCodeExample() {
  return (
    <Space vertical>
      <QRCode value="BingoX UI" label="BingoX UI" />
      <code>BingoX UI</code>
    </Space>
  )
}
export function QRCodeLiveExample() {
  let text = 'BingoX'
  return (
    <Space vertical>
      <QRCode value={text} size={128} />
      <Input label={t('编码内容', 'Content')} bind:value={text} clearable />
    </Space>
  )
}
export function QRCodeContrastExample() {
  return (
    <QRCode
      value="@bingox/ui"
      color="#103d87"
      background="#f6faff"
      size={172}
      level="H"
      label="@bingox/ui"
    />
  )
}
export function MasonryExample() {
  return (
    <Masonry
      items={[84, 48, 64, 92, 72, 68].map((h, i) => (
        <div
          style={{
            height: h + 'px',
            display: 'grid',
            placeItems: 'center',
            borderRadius: 'var(--bx-radius)',
            color: i % 2 ? 'var(--bx-muted)' : 'var(--bx-primary)',
            background: i % 2 ? 'var(--bx-low)' : 'var(--bx-primary-soft)',
          }}
        >
          {'0' + (i + 1)}
        </div>
      ))}
      columns={3}
      minWidth={84}
    />
  )
}
export function MasonryResponsiveExample() {
  return (
    <Masonry
      minWidth={158}
      columns={3}
      items={['Button', 'TreeSelect', 'Form', 'Tour', 'QRCode', 'Table'].map((name, i) => (
        <Card title={name}>
          {i % 2 ? (
            <Tag>BingoX</Tag>
          ) : (
            <Typography variant="muted">
              {t('查看使用说明和 API', 'Browse examples and API')}
            </Typography>
          )}
        </Card>
      ))}
    />
  )
}
export function MasonrySpacingExample() {
  let tight = true
  return (
    <div style={{ width: '100%', display: 'grid', gap: '12px' }}>
      <Switch bind:value={tight}>{t('紧凑', 'Compact')}</Switch>
      <Masonry
        columns={3}
        minWidth={68}
        gap={tight ? 4 : 16}
        items={[84, 48, 64, 92, 72, 68].map((h, i) => (
          <div
            style={{
              height: h + 'px',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 'var(--bx-radius)',
              color: i % 2 ? 'var(--bx-muted)' : 'var(--bx-primary)',
              background: i % 2 ? 'var(--bx-low)' : 'var(--bx-primary-soft)',
            }}
          >
            {'0' + (i + 1)}
          </div>
        ))}
      />
    </div>
  )
}
export function ConfigProviderExample() {
  let saved = false
  let preview = false
  return (
    <ConfigProvider primary="#126a58" radius={10}>
      <Space vertical>
        <Space>
          <Button
            icon={CheckIcon}
            onClick={() => {
              saved = true
            }}
          >
            {saved ? t('已保存', 'Saved') : t('保存', 'Save')}
          </Button>
          <Button
            variant="soft"
            onClick={() => {
              preview = !preview
            }}
          >
            {preview ? t('收起', 'Hide') : t('预览', 'Preview')}
          </Button>
        </Space>
        {preview && (
          <Tag dot>{saved ? t('已保存的主题', 'Saved theme') : t('主题草稿', 'Theme draft')}</Tag>
        )}
      </Space>
    </ConfigProvider>
  )
}
export function ConfigProviderDensityExample() {
  let published = false
  let dark = false
  return (
    <Space vertical>
      <Switch bind:value={dark}>{t('局部深色', 'Local dark mode')}</Switch>
      <ConfigProvider theme={dark ? 'dark' : 'light'} compact>
        <div style={{ padding: '16px' }}>
          <Space>
            <Button
              size="md"
              onClick={() => {
                published = true
              }}
              disabled={published}
            >
              {published ? t('已发布', 'Published') : t('发布', 'Publish')}
            </Button>
            <Button
              variant="default"
              disabled={!published}
              onClick={() => {
                published = false
              }}
            >
              {t('撤销', 'Undo')}
            </Button>
          </Space>
        </div>
      </ConfigProvider>
    </Space>
  )
}
export function ConfigProviderLanguageExample() {
  let english = false
  return (
    <Space vertical>
      <Switch bind:value={english}>English</Switch>
      <ConfigProvider locale={english ? 'en' : 'zh-CN'}>
        <div style={{ width: '240px', maxWidth: '100%' }}>
          <Select searchable options={[]} />
        </div>
      </ConfigProvider>
    </Space>
  )
}
export function SelectVirtualExample() {
  const options = Array.from({ length: 10000 }, (_, i) => ({
    label: 'BX-' + String(i + 1).padStart(5, '0'),
    value: String(i + 1),
  }))
  return (
    <Select
      virtual
      searchable
      clearable
      options={options}
      label={t('选择记录', 'Select record')}
      defaultValue="5000"
    />
  )
}
export function SelectVirtualManyExample() {
  const options = Array.from({ length: 10000 }, (_, i) => ({
    label: 'BX-' + String(i + 1).padStart(5, '0'),
    value: String(i + 1),
  }))
  let keys = ['8', '9999']
  return (
    <Space vertical>
      <Select multiple virtual searchable options={options} bind:value={keys} clearable />
      <output>
        {keys.length}
        {t(' 项', ' selected')}
      </output>
    </Space>
  )
}
export function TreeCheckedExample() {
  let keys = ['App.tsx']
  return (
    <Space vertical>
      <Tree
        searchable
        multiple
        expanded
        nodes={[{ label: 'src', children: [{ label: 'App.tsx' }, { label: 'index.ts' }] }]}
        checkedKeys={keys}
        onCheckedChange={(v) => {
          keys = v
        }}
      />
      <output>{keys.join(' · ')}</output>
    </Space>
  )
}
export function TreeLoadExample() {
  return (
    <Tree
      nodes={[{ label: 'packages', lazy: true }]}
      loadChildren={async (_node, signal) => {
        await new Promise((resolve) => setTimeout(resolve, 400))
        signal.throwIfAborted()
        return [{ label: 'core' }, { label: 'ui' }]
      }}
    />
  )
}
export function TreeOrderExample() {
  let order = ['UI', 'Motion', 'Core']
  return (
    <Space vertical>
      <Tree
        draggable
        nodes={order.map((label) => ({ label }))}
        onReorder={(nodes) => {
          order = nodes.map((n) => n.label)
        }}
      />
      <output>{order.join(' → ')}</output>
    </Space>
  )
}
export function TableColumnsExample() {
  let show = true
  return (
    <div style={{ display: 'grid', gap: '12px', width: '100%' }}>
      <Switch bind:value={show}>{t('显示负责人', 'Show owner')}</Switch>
      <Table
        caption={t('迭代', 'Releases')}
        columns={[
          t('项目', 'Project'),
          t('负责人', 'Owner'),
          t('版本', 'Version'),
          t('更新日期', 'Updated'),
        ]}
        rows={[
          ['BingoX UI', 'Alex', '0.1.0', '2026-06-02'],
          ['Core', 'Chen', '1.7.0', '2026-05-29'],
        ]}
        fixedColumns={1}
        hiddenColumns={show ? [] : [1]}
        resizable
        widths={[146, 192, 168, 235]}
      />
    </div>
  )
}
export function TableVirtualExample() {
  const rows = Array.from({ length: 10000 }, (_, i) => [
    i + 1,
    'BX-' + (10000 + i),
    i % 2 ? 'UI' : 'Motion',
  ])
  return (
    <Table
      caption={t('记录', 'Records')}
      columns={['ID', t('编号', 'Code'), t('分组', 'Group')]}
      rows={rows}
      virtual
      rowHeight={38}
      height={232}
      widths={[104, 240, 260]}
      sortable={[0]}
    />
  )
}
export function TableServerExample() {
  async function request(page: number, size: number, signal: AbortSignal) {
    await new Promise((resolve) => setTimeout(resolve, 320))
    signal.throwIfAborted()
    const start = (page - 1) * size
    const total = 23
    return {
      total,
      rows: Array.from({ length: Math.min(total - start, size) }, (_, i) => [
        start + i + 1,
        'BX-' + (start + i + 1),
      ]),
    }
  }
  return (
    <div style={{ width: '100%' }}>
      <Table
        caption={t('工单', 'Tickets')}
        columns={['ID', t('工单', 'Ticket')]}
        rows={[]}
        requestPage={request}
        pageSize={4}
      />
    </div>
  )
}
export function FormLinkedExample() {
  let saved = false
  return (
    <Form
      validateOn="input"
      rules={{
        email: (v) => (v.includes('@') ? '' : t('请输入邮箱', 'Enter an email')),
        confirm: (v, data) =>
          v && v === data.get('email') ? '' : t('两次输入不一致', 'Addresses must match'),
      }}
      onSubmit={() => {
        saved = true
      }}
    >
      <Field label={t('邮箱', 'Email')}>
        <Input
          onUpdateValue={() => {
            saved = false
          }}
          name="email"
        />
      </Field>
      <Field label={t('确认邮箱', 'Confirm email')}>
        <Input
          onUpdateValue={() => {
            saved = false
          }}
          name="confirm"
        />
      </Field>
      <Button type="submit">{saved ? t('已保存', 'Saved') : t('保存', 'Save')}</Button>
    </Form>
  )
}
export function FormAsyncExample() {
  let result = ''
  return (
    <Form
      validateOn="blur"
      rules={{
        name: async (v, _data, signal) => {
          await new Promise((resolve) => setTimeout(resolve, 420))
          signal.throwIfAborted()
          return !v.trim() || v === 'admin' ? t('请输入其他名称', 'Choose a different name') : ''
        },
      }}
      onSubmit={(data) => {
        result = String(data.get('name'))
      }}
    >
      <Field label={t('账户名', 'Account')}>
        <Input
          onUpdateValue={() => {
            result = ''
          }}
          name="name"
          placeholder="admin"
        />
      </Field>
      <Button type="submit">{t('提交', 'Submit')}</Button>
      <output>{result}</output>
    </Form>
  )
}
export function FormDynamicExample() {
  let names = ['Alex']
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('member').join(' · ')
      }}
    >
      {names.map((name, i) => (
        <Flex align="center">
          <Input
            name="member"
            label={t('成员', 'Member') + ' ' + (i + 1)}
            defaultValue={name}
            required
            onUpdateValue={(v) => {
              names[i] = v
              result = ''
            }}
          />
          <Button
            icon={MinusIcon}
            label={t('删除', 'Remove')}
            variant="text"
            disabled={names.length === 1}
            onClick={() => {
              names = names.filter((_, j) => j !== i)
              result = ''
            }}
          />
        </Flex>
      ))}
      <Space>
        <Button
          variant="default"
          onClick={() => {
            names = [...names, '']
            result = ''
          }}
        >
          {t('添加成员', 'Add member')}
        </Button>
        <Button type="submit">{t('提交', 'Submit')}</Button>
      </Space>
      <output>{result}</output>
    </Form>
  )
}
export function UploadPreviewExample() {
  return (
    <Upload
      dropzone
      accept="image/*"
      multiple
      preview
      label={t('拖入或选择图片', 'Drop or select images')}
    />
  )
}
export function UploadProgressExample() {
  return (
    <Upload
      multiple
      request={async (_file, progress, signal) => {
        for (let n = 1; n <= 20; n++) {
          await new Promise((resolve) => setTimeout(resolve, 140))
          signal.throwIfAborted()
          progress(n * 5)
        }
      }}
    />
  )
}
export function UploadRetryExample() {
  const attempted = new WeakSet<File>()
  return (
    <Upload
      request={async (file, progress, signal) => {
        progress(45)
        await new Promise((resolve) => setTimeout(resolve, 500))
        signal.throwIfAborted()
        if (!attempted.has(file)) {
          attempted.add(file)
          throw new Error('Demo')
        }
        progress(100)
      }}
    />
  )
}
