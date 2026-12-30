import {
  Avatar,
  Button,
  ContextMenu,
  Dialog,
  FloatButton,
  HoverCard,
  Icon,
  Input,
  Menubar,
  Segmented,
  Sidebar,
  Slider,
  Space,
  Switch,
  Tag,
  Tour,
  Typography,
} from '../../ui'
import {
  BellIcon,
  CloseIcon,
  CopyIcon,
  DownIcon,
  DownloadIcon,
  EditIcon,
  EyeIcon,
  FileIcon,
  FolderIcon,
  HomeIcon,
  InfoIcon,
  MailIcon,
  MessageIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  UpIcon,
  UserIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function ContextMenuNestedExample() {
  let format = ''
  return (
    <Space vertical>
      <ContextMenu
        label={t('报表操作', 'Report actions')}
        items={[
          {
            label: t('导出', 'Export'),
            value: 'export',
            icon: DownloadIcon,
            children: [
              { label: 'CSV', value: 'csv' },
              { label: 'JSON', value: 'json' },
            ],
          },
          { label: t('打开', 'Open'), value: 'open', icon: FolderIcon },
        ]}
        onSelect={(v) => {
          format = v
        }}
      >
        <div
          style={{
            padding: '15px 18px',
            border: '1px dashed var(--bx-stroke)',
            borderRadius: 'var(--bx-radius)',
            background: 'var(--bx-low)',
          }}
        >
          <Space>
            <FileIcon size={16} />
            report.csv
          </Space>
        </div>
      </ContextMenu>
      <output>{format}</output>
    </Space>
  )
}

export function ContextMenuChecksExample() {
  let grid = true
  let names = true
  return (
    <ContextMenu
      items={[
        { label: t('显示网格', 'Grid'), value: 'grid', checked: grid },
        { label: t('图层名称', 'Layer names'), value: 'names', checked: names },
      ]}
      onSelect={(v) => {
        if (v === 'grid') grid = !grid
        else names = !names
      }}
    >
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          width: '220px',
          maxWidth: '100%',
          height: '100px',
          border: '1px solid var(--bx-line)',
          borderRadius: '8px',
          backgroundImage: grid ? 'radial-gradient(var(--bx-stroke) 1px, transparent 1px)' : 'none',
          backgroundSize: '12px 12px',
        }}
      >
        <Tag>{names ? t('图层 01', 'Layer 01') : '01'}</Tag>
      </div>
    </ContextMenu>
  )
}

export function ContextMenuRadioExample() {
  let align = 'center'
  return (
    <ContextMenu
      items={[
        { label: t('左对齐', 'Left'), value: 'left', radio: true, checked: align === 'left' },
        { label: t('居中', 'Center'), value: 'center', radio: true, checked: align === 'center' },
        { label: t('右对齐', 'Right'), value: 'right', radio: true, checked: align === 'right' },
      ]}
      onSelect={(v) => {
        align = v
      }}
    >
      <div
        style={{
          width: '220px',
          maxWidth: '100%',
          padding: '18px',
          background: 'var(--bx-low)',
          borderRadius: '8px',
          textAlign: align,
        }}
      >
        BingoX UI
      </div>
    </ContextMenu>
  )
}

export function ContextMenuRowsExample() {
  let chosen = ''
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
      {['index.ts', 'theme.css'].map((name) => (
        <ContextMenu
          items={[{ label: t('添加到收藏', 'Save to favorites'), icon: StarIcon, value: 'star' }]}
          onSelect={() => {
            chosen = name
          }}
        >
          <div
            style={{ padding: '9px 14px', border: '1px solid var(--bx-line)', borderRadius: '6px' }}
          >
            <Space>
              <Icon name={chosen === name ? 'star' : 'file'} size={16} />
              {name}
            </Space>
          </div>
        </ContextMenu>
      ))}
    </div>
  )
}

export function ContextMenuConfirmExample() {
  let show = false
  let visible = true
  return (
    <div>
      {visible ? (
        <ContextMenu
          items={[{ label: t('移除', 'Remove'), value: 'remove', danger: true, icon: CloseIcon }]}
          onSelect={() => {
            show = true
          }}
        >
          <div
            style={{
              padding: '15px 18px',
              border: '1px dashed var(--bx-stroke)',
              borderRadius: 'var(--bx-radius)',
              background: 'var(--bx-low)',
            }}
          >
            <Space>
              <FileIcon size={16} />
              report.csv
            </Space>
          </div>
        </ContextMenu>
      ) : (
        <Button
          variant="default"
          onClick={() => {
            visible = true
          }}
        >
          {t('恢复示例', 'Restore example')}
        </Button>
      )}
      <Dialog bind:open={show} title={t('移除这个文件？', 'Remove this file?')} size="sm">
        <Space>
          <Button
            variant="default"
            onClick={() => {
              show = false
            }}
          >
            {t('取消', 'Cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              visible = false
              show = false
            }}
          >
            {t('移除', 'Remove')}
          </Button>
        </Space>
      </Dialog>
    </div>
  )
}

export function ContextMenuDisabledExample() {
  let editable = true
  let ready = false
  return (
    <Space vertical>
      <Switch bind:value={editable}>{t('允许编辑', 'Allow editing')}</Switch>
      <ContextMenu
        disabled={!editable}
        items={[{ label: t('切换状态', 'Toggle status'), value: 'toggle' }]}
        onSelect={() => {
          ready = !ready
        }}
      >
        <div
          style={{
            padding: '15px 18px',
            border: '1px dashed var(--bx-stroke)',
            borderRadius: 'var(--bx-radius)',
            background: 'var(--bx-low)',
          }}
        >
          <Tag dot tone={ready ? 'success' : 'neutral'}>
            {ready ? t('就绪', 'Ready') : t('草稿', 'Draft')}
          </Tag>
        </div>
      </ContextMenu>
    </Space>
  )
}

export function MenubarLooksExample() {
  const menus = [
    {
      label: t('文件', 'File'),
      items: [{ label: t('新建', 'New'), value: 'new', icon: PlusIcon }],
    },
    {
      label: t('编辑', 'Edit'),
      items: [{ label: t('复制', 'Copy'), value: 'copy', icon: CopyIcon }],
    },
  ]
  let action = ''
  return (
    <Space vertical>
      <Menubar
        menus={menus}
        onSelect={(v) => {
          action = v
        }}
      />
      <Menubar
        variant="soft"
        menus={menus}
        onSelect={(v) => {
          action = v
        }}
      />
      <Menubar
        variant="plain"
        menus={menus}
        onSelect={(v) => {
          action = v
        }}
      />
      <output>{action}</output>
    </Space>
  )
}

export function MenubarNestedExample() {
  let file = 'index.ts'
  return (
    <Space vertical>
      <Menubar
        menus={[
          {
            label: t('文件', 'File'),
            icon: FolderIcon,
            items: [
              {
                label: t('最近打开', 'Open recent'),
                value: 'recent',
                children: ['index.ts', 'styles.css', 'App.tsx'].map((label) => ({
                  label,
                  value: label,
                  icon: FileIcon,
                })),
              },
              { label: t('新建', 'New'), value: 'untitled.ts', icon: PlusIcon },
            ],
          },
        ]}
        onSelect={(v) => {
          file = v
        }}
      />
      <code>{file}</code>
    </Space>
  )
}

export function MenubarChecksExample() {
  let sidebar = true
  let status = false
  return (
    <Space vertical>
      <Menubar
        menus={[
          {
            label: t('视图', 'View'),
            icon: EyeIcon,
            items: [
              { label: t('侧栏', 'Sidebar'), value: 'side', checked: sidebar },
              { label: t('状态栏', 'Status bar'), value: 'status', checked: status },
            ],
          },
        ]}
        onSelect={(v) => {
          if (v === 'side') sidebar = !sidebar
          else status = !status
        }}
      />
      <div
        style={{
          width: '210px',
          maxWidth: '100%',
          border: '1px solid var(--bx-line)',
          borderRadius: '6px',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', height: '55px' }}>
          {sidebar && <div style={{ width: '25%', background: 'var(--bx-primary-soft)' }} />}
          <span style={{ margin: 'auto' }}>BingoX</span>
        </div>
        {status && <div style={{ height: '12px', background: 'var(--bx-low)' }} />}
      </div>
    </Space>
  )
}

export function MenubarRadioExample() {
  let zoom = '100'
  return (
    <Space vertical>
      <Menubar
        menus={[
          {
            label: t('缩放', 'Zoom'),
            items: ['80', '100', '125', '150'].map((v) => ({
              label: v + '%',
              value: v,
              radio: true,
              checked: zoom === v,
            })),
          },
        ]}
        onSelect={(v) => {
          zoom = v
        }}
      />
      <span style={{ fontSize: zoom + '%' }}>BingoX · {zoom}%</span>
    </Space>
  )
}

export function MenubarDisabledExample() {
  let locked = true
  let value = ''
  return (
    <Space vertical>
      <Switch bind:value={locked}>{t('只读', 'Read only')}</Switch>
      <Menubar
        menus={[
          { label: t('文件', 'File'), items: [{ label: t('预览', 'Preview'), value: 'preview' }] },
          {
            label: t('编辑', 'Edit'),
            disabled: locked,
            items: [{ label: t('重命名', 'Rename'), value: 'rename' }],
          },
          { label: t('帮助', 'Help'), items: [{ label: t('快捷键', 'Shortcuts'), value: 'keys' }] },
        ]}
        onSelect={(v) => {
          value = v
        }}
      />
      <output>{value}</output>
    </Space>
  )
}

export function SidebarGroupsExample() {
  return (
    <Sidebar
      label={t('导航', 'Navigation')}
      breakpoint={0}
      collapsibleGroups
      items={[
        {
          group: t('工作区', 'Workspace'),
          label: t('项目', 'Projects'),
          icon: FolderIcon,
          value: 'projects',
        },
        {
          group: t('工作区', 'Workspace'),
          label: t('成员', 'Members'),
          icon: UserIcon,
          value: 'team',
        },
        { group: t('个人', 'Account'), label: t('通知', 'Alerts'), icon: BellIcon, value: 'alerts' },
        {
          group: t('个人', 'Account'),
          label: t('设置', 'Settings'),
          icon: SettingsIcon,
          value: 'settings',
        },
      ]}
    />
  )
}

export function SidebarMailboxExample() {
  let unread = 12
  return (
    <Sidebar
      breakpoint={0}
      defaultValue="star"
      label={t('邮件', 'Mail')}
      items={[
        { label: t('收件箱', 'Inbox'), value: 'inbox', icon: MailIcon, badge: unread || undefined },
        { label: t('星标', 'Starred'), value: 'star', icon: StarIcon, badge: 3 },
        { label: t('归档', 'Archive'), value: 'archive', icon: FolderIcon, disabled: true },
      ]}
      onSelect={(v) => {
        if (v === 'inbox') unread = 0
      }}
    />
  )
}

export function SidebarFilterExample() {
  const items = [
    { label: t('概览', 'Home'), value: 'home', icon: HomeIcon },
    { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
    { label: t('成员', 'Members'), value: 'members', icon: UserIcon },
  ]
  let query = ''
  return (
    <div style={{ width: '204px', maxWidth: '100%', display: 'grid', gap: '10px' }}>
      <Input
        icon={SearchIcon}
        size="sm"
        clearable
        placeholder={t('搜索菜单', 'Search menu')}
        bind:value={query}
      />
      <Sidebar
        variant="plain"
        breakpoint={0}
        items={items.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))}
        footer={
          items.some((item) => item.label.toLowerCase().includes(query.toLowerCase()))
            ? undefined
            : t('没有匹配项', 'No matches')
        }
      />
    </div>
  )
}

export function SidebarFooterExample() {
  const items = [
    { label: t('概览', 'Home'), value: 'home', icon: HomeIcon },
    { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
    { label: t('成员', 'Members'), value: 'members', icon: UserIcon },
  ]
  return (
    <Sidebar
      items={items}
      breakpoint={0}
      variant="soft"
      label="BingoX"
      footer={
        <Space>
          <Avatar name="Mo" size={26} />
          <strong>Mo Lin</strong>
        </Space>
      }
    />
  )
}

export function SidebarStylesExample() {
  const items = [
    { label: t('概览', 'Home'), value: 'home', icon: HomeIcon },
    { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
    { label: t('成员', 'Members'), value: 'members', icon: UserIcon },
  ]
  let look = 'outline'
  return (
    <Space vertical gap={14}>
      <Segmented
        label={t('外观', 'Style')}
        options={[
          { label: t('描边', 'Outline'), value: 'outline' },
          { label: t('浅底', 'Soft'), value: 'soft' },
          { label: t('纯文本', 'Plain'), value: 'plain' },
        ]}
        bind:value={look}
      />
      <Sidebar
        items={items}
        breakpoint={0}
        variant={look === 'plain' ? 'plain' : look === 'soft' ? 'soft' : 'outline'}
      />
    </Space>
  )
}

export function SidebarRightExample() {
  const items = [
    { label: t('概览', 'Home'), value: 'home', icon: HomeIcon },
    { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
    { label: t('成员', 'Members'), value: 'members', icon: UserIcon },
  ]
  let value = 'projects'
  return (
    <Space>
      <Sidebar items={items} side="right" breakpoint={9999} bind:value={value} />
      <Tag>{items.find((item) => item.value === value)?.label}</Tag>
    </Space>
  )
}

export function FloatButtonVariantsExample() {
  let selected = ''
  return (
    <Space vertical gap={14}>
      <Space gap={16}>
        <FloatButton
          inline
          icon={EditIcon}
          label={t('编辑', 'Edit')}
          onClick={() => {
            selected = t('编辑', 'Edit')
          }}
        />
        <FloatButton
          variant="default"
          inline
          icon={CopyIcon}
          label={t('复制', 'Copy')}
          onClick={() => {
            selected = t('复制', 'Copy')
          }}
        />
        <FloatButton
          inline
          variant="soft"
          icon={StarIcon}
          label={t('收藏', 'Save')}
          onClick={() => {
            selected = t('收藏', 'Save')
          }}
        />
      </Space>
      <output>{selected}</output>
    </Space>
  )
}

export function FloatButtonShapesExample() {
  let count = 0
  const add = () => count++
  return (
    <Space vertical gap={14}>
      <Space gap={14}>
        <FloatButton inline label={t('新增', 'Add')} onClick={add} />
        <FloatButton inline shape="square" label={t('新增', 'Add')} onClick={add} />
        <FloatButton inline description={t('新建', 'New')} label={t('新建', 'New')} onClick={add} />
      </Space>
      <output>{count}</output>
    </Space>
  )
}

export function FloatButtonBadgeExample() {
  let count = 128
  return (
    <Space gap={18}>
      <FloatButton
        inline
        variant="default"
        badge={count}
        icon={BellIcon}
        label={t('全部已读', 'Mark as read')}
        onClick={() => {
          count = 0
        }}
      />
      <Button
        size="sm"
        variant="default"
        onClick={() => {
          count += 5
        }}
      >
        {t('增加 5 条', 'Add 5')}
      </Button>
    </Space>
  )
}

export function FloatButtonControlledExample() {
  let open = false
  let action = ''
  return (
    <Space vertical gap={14}>
      <Space gap={18}>
        <Switch bind:value={open}>{t('展开', 'Open')}</Switch>
        <FloatButton
          inline
          bind:open={open}
          label={t('创建', 'Create')}
          actions={[
            { label: t('写消息', 'Message'), value: 'message', icon: MessageIcon },
            { label: t('新建文档', 'Document'), value: 'file', icon: FileIcon },
          ]}
          onSelect={(v) => {
            action = v
          }}
        />
      </Space>
      <output>{action}</output>
    </Space>
  )
}

export function FloatButtonPlacementExample() {
  const actions = [
    { label: t('写消息', 'Message'), value: 'message', icon: MessageIcon },
    { label: t('新建文档', 'Document'), value: 'file', icon: FileIcon },
  ]
  let value = ''
  return (
    <Space vertical gap={14}>
      <Space gap={18}>
        <FloatButton
          inline
          icon={UpIcon}
          actions={actions}
          label={t('向上展开', 'Open above')}
          onSelect={(v) => {
            value = v
          }}
        />
        <FloatButton
          inline
          icon={DownIcon}
          placement="bottom"
          actions={actions}
          label={t('向下展开', 'Open below')}
          onSelect={(v) => {
            value = v
          }}
        />
      </Space>
      <output>{value}</output>
    </Space>
  )
}

export function FloatButtonBackExample() {
  const refs = {} as { box: HTMLDivElement }
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        ref={(el) => {
          refs.box = el
        }}
        style={{
          overflow: 'auto',
          height: '166px',
          border: '1px solid var(--bx-line)',
          borderRadius: '8px',
        }}
      >
        {Array.from({ length: 30 }, (_, i) => (
          <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--bx-line)' }}>
            {t('记录 ', 'Record ')}
            {i + 1}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', right: '16px', bottom: '14px' }}>
        <FloatButton
          inline
          label={t('回到顶部', 'Back to top')}
          icon={UpIcon}
          onClick={() => {
            refs.box.scrollTop = 0
          }}
        />
      </div>
    </div>
  )
}

export function HoverCardAlignExample() {
  return (
    <Space gap={18}>
      <HoverCard trigger={t('起始', 'Start')} align="start" width={180}>
        {t('对齐起始边', 'Start aligned')}
      </HoverCard>
      <HoverCard trigger={t('居中', 'Center')} align="center" width={180}>
        {t('对齐中心', 'Centered content')}
      </HoverCard>
      <HoverCard trigger={t('末端', 'End')} align="end" width={180}>
        {t('对齐末端边', 'End aligned')}
      </HoverCard>
    </Space>
  )
}

export function HoverCardDocumentExample() {
  return (
    <HoverCard
      trigger={
        <Space>
          <FileIcon size={16} />
          Guidelines.pdf
        </Space>
      }
      align="center"
      offset={10}
    >
      <Space vertical>
        <strong>{t('视觉规范', 'Visual guidelines')}</strong>
        <Typography variant="muted">PDF · 2.6 MB</Typography>
        <Space>
          <Avatar name="Li" size={24} />
          Li Chen<Tag variant="outline">{t('已更新', 'Updated')}</Tag>
        </Space>
      </Space>
    </HoverCard>
  )
}

export function HoverCardControlledExample() {
  let open = false
  return (
    <Space gap={18}>
      <Switch bind:value={open}>{t('显示说明', 'Show help')}</Switch>
      <HoverCard
        trigger={<InfoIcon />}
        label={t('说明', 'Help')}
        bind:open={open}
        align="center"
      >
        <Space vertical>
          {t('你可以随时关闭这张卡片。', 'You can dismiss this card at any time.')}
          <Button
            size="sm"
            onClick={() => {
              open = false
            }}
          >
            {t('知道了', 'Got it')}
          </Button>
        </Space>
      </HoverCard>
    </Space>
  )
}

export function HoverCardDisabledExample() {
  let enabled = false
  return (
    <Space gap={18}>
      <Switch bind:value={enabled}>{t('启用预览', 'Enable preview')}</Switch>
      <HoverCard disabled={!enabled} label="Mo Lin" trigger={<Avatar name="Mo" />}>
        <Space vertical>
          <strong>Mo Lin</strong>
          <Tag>{t('产品设计', 'Product design')}</Tag>
        </Space>
      </HoverCard>
    </Space>
  )
}

export function HoverCardTeamExample() {
  const members = [
    { name: 'Amy', role: t('研究', 'Research') },
    { name: 'Leo', role: t('研发', 'Engineering') },
    { name: 'Mia', role: t('设计', 'Design') },
  ]
  return (
    <Space>
      {members.map((m) => (
        <HoverCard
          label={m.name}
          trigger={<Avatar name={m.name} size={34} />}
          width={180}
          openDelay={320}
          align="center"
        >
          <Space>
            <strong>{m.name}</strong>
            <Tag>{m.role}</Tag>
          </Space>
        </HoverCard>
      ))}
    </Space>
  )
}

export function TourPlacementExample() {
  let open = false
  return (
    <div>
      <span data-guide-position="">
        <Button
          size="sm"
          onClick={() => {
            open = true
          }}
        >
          {t('开始引导', 'Start tour')}
        </Button>
      </span>
      <Tour
        bind:open={open}
        steps={[
          { target: '[data-guide-position]', title: t('上方', 'Above'), placement: 'top' },
          { target: '[data-guide-position]', title: t('下方', 'Below'), placement: 'bottom' },
          { target: '[data-guide-position]', title: t('左侧', 'Left'), placement: 'left' },
          { target: '[data-guide-position]', title: t('右侧', 'Right'), placement: 'right' },
        ]}
      />
    </div>
  )
}

export function TourDotsExample() {
  let open = false
  let step = 0
  return (
    <div>
      <Space>
        <span data-start="">
          <Tag>{t('项目', 'Projects')}</Tag>
        </span>
        <span data-members="">
          <Tag tone="neutral">{t('成员', 'Members')}</Tag>
        </span>
        <Button
          size="sm"
          onClick={() => {
            step = 0
            open = true
          }}
        >
          {t('开始', 'Start')}
        </Button>
        <output>{step + 1} / 2</output>
      </Space>
      <Tour
        indicator="dots"
        bind:open={open}
        steps={[
          {
            target: '[data-start]',
            title: t('创建项目', 'Create a project'),
            description: t('从这里开始添加项目。', 'Add your first project here.'),
          },
          {
            target: '[data-members]',
            title: t('邀请成员', 'Invite members'),
            description: t('选择一起协作的同事。', 'Choose your collaborators.'),
          },
        ]}
        onStepChange={(v) => {
          step = v
        }}
      />
    </div>
  )
}

export function TourHighlightExample() {
  let open = false
  let gap = 10
  return (
    <div>
      <Space vertical gap={14}>
        <Slider min={0} max={20} label={t('高亮边距', 'Padding')} bind:value={gap} unit="px" />
        <span data-focus-tour="">
          <Button
            size="sm"
            onClick={() => {
              open = true
            }}
          >
            {t('开始引导', 'Start tour')}
          </Button>
        </span>
      </Space>
      <Tour
        bind:open={open}
        maskColor="rgba(16,43,89,.65)"
        gap={gap}
        steps={[{ title: t('操作区域', 'Action area'), target: '[data-focus-tour]' }]}
      />
    </div>
  )
}

export function TourSkipExample() {
  let open = false
  let result = ''
  return (
    <div>
      <Space>
        <span data-start="">
          <Tag>{t('项目', 'Projects')}</Tag>
        </span>
        <span data-members="">
          <Tag tone="neutral">{t('成员', 'Members')}</Tag>
        </span>
        <Button
          size="sm"
          onClick={() => {
            open = true
          }}
        >
          {t('开始引导', 'Start tour')}
        </Button>
        <output>{result}</output>
      </Space>
      <Tour
        bind:open={open}
        steps={[
          {
            target: '[data-start]',
            title: t('创建项目', 'Create a project'),
            description: t('从这里开始添加项目。', 'Add your first project here.'),
          },
          {
            target: '[data-members]',
            title: t('邀请成员', 'Invite members'),
            description: t('选择一起协作的同事。', 'Choose your collaborators.'),
          },
        ]}
        nextLabel={t('继续', 'Continue')}
        skipLabel={t('跳过', 'Skip')}
        finishLabel={t('开始使用', 'Get started')}
        onSkip={() => {
          result = t('已跳过', 'Skipped')
        }}
        onFinish={() => {
          result = t('已完成', 'Complete')
        }}
      />
    </div>
  )
}

export function TourResumeExample() {
  let open = false
  let saved = 0
  return (
    <div>
      <Space>
        <span data-start="">
          <Tag>{t('项目', 'Projects')}</Tag>
        </span>
        <span data-members="">
          <Tag tone="neutral">{t('成员', 'Members')}</Tag>
        </span>
        <Button
          size="sm"
          onClick={() => {
            open = true
          }}
        >
          {saved ? t('继续引导', 'Resume') : t('开始引导', 'Start tour')}
        </Button>
      </Space>
      <Tour
        bind:open={open}
        startIndex={saved}
        steps={[
          {
            target: '[data-start]',
            title: t('创建项目', 'Create a project'),
            description: t('从这里开始添加项目。', 'Add your first project here.'),
          },
          {
            target: '[data-members]',
            title: t('邀请成员', 'Invite members'),
            description: t('选择一起协作的同事。', 'Choose your collaborators.'),
          },
        ]}
        onStepChange={(i) => {
          saved = i
        }}
        onFinish={() => {
          saved = 0
        }}
      />
    </div>
  )
}

export function TourCoverExample() {
  let open = false
  return (
    <div>
      <Button
        size="sm"
        onClick={() => {
          open = true
        }}
      >
        {t('开始引导', 'Start tour')}
      </Button>
      <Tour
        bind:open={open}
        steps={[
          {
            title: t('欢迎加入团队', 'Join the team'),
            cover: (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--bx-low)',
                  padding: '20px',
                  borderRadius: '8px',
                }}
              >
                <Avatar name="AL" />
                <Avatar name="Mi" tone="success" />
                <Tag>+ 3</Tag>
              </div>
            ),
            description: t(
              '与同事一起管理项目和设计资源。',
              'Manage projects and design files together.',
            ),
          },
        ]}
      />
    </div>
  )
}
